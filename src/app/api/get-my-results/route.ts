import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import jwt from 'jsonwebtoken';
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

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('A chave secreta JWT não está configurada.');
    }

    // 1. Valida o token para descobrir o e-mail do usuário
    const decoded = jwt.verify(token, jwtSecret) as TokenPayload;
    const userEmail = decoded.email;

    // 2. Busca no Supabase todos os resultados pagos para aquele e-mail
    const { data: results, error } = await supabaseServer
      .from('results')
      // Seleciona apenas as colunas necessárias para a lista
      .select('quiz_id, created_at, qi_estimated')
      // Filtra pelo e-mail (usando a sintaxe '->>' para acessar um campo dentro de um JSON)
      .eq('user_info->>email', userEmail)
      // Garante que estamos pegando apenas os resultados já pagos
      .eq('status', 'PAGO')
      // Ordena pelos mais recentes primeiro
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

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