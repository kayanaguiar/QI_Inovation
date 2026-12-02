import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';
import { verifyToken, TOKEN_AUDIENCE } from '@/lib/auth';
import { logger } from '@/lib/logger';

interface Payload {
  token: string;
}

interface TokenPayload {
  email: string;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();
    const { token } = data;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Token não fornecido' }, { status: 400 });
    }

    // 1. Valida o token para descobrir o e-mail do usuário
    const decoded = verifyToken<TokenPayload>(token, TOKEN_AUDIENCE.resultsAccess);
    const userEmail = decoded.email;
    if (typeof userEmail !== 'string' || !userEmail) {
      throw new jwt.JsonWebTokenError('Token sem e-mail');
    }

    // 2. Busca todos os resultados pagos para aquele e-mail, mais recentes primeiro
    const results = await db()`
      SELECT quiz_id, created_at, qi_estimated
      FROM results
      WHERE user_info ->> 'email' = ${userEmail} AND status = 'PAGO'
      ORDER BY created_at DESC
    `;

    // 3. Renomeia as colunas para o formato que o frontend espera (ex: 'created_at' para 'Data')
    const formattedResults = results.map(r => ({
        ID_do_Quiz: r.quiz_id,
        Data: r.created_at,
        QI_Estimado: r.qi_estimated
    }));

    await logger.info('GET_MY_RESULTS_SUCCESS', { resultCount: results.length }, { email: userEmail });
    return NextResponse.json({ success: true, results: formattedResults });

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      await logger.warn('GET_MY_RESULTS_INVALID_TOKEN', { error: 'Token inválido ou expirado' });
      return NextResponse.json({ success: false, error: 'Token de acesso inválido ou expirado.' }, { status: 401 });
    }
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao buscar resultados da conta:', error);
    await logger.error('GET_MY_RESULTS_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}