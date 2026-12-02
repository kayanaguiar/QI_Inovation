import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendResultEmail } from '@/lib/payments';
import { logger } from '@/lib/logger';
import { isValidAdminToken, ADMIN_COOKIE } from '@/lib/auth';

interface Payload {
  quizId: string;
}


export async function POST(request: Request) {
  // 1. Verificação de autenticação do admin
  try {
    const cookieStore = await cookies();
    if (!isValidAdminToken(cookieStore.get(ADMIN_COOKIE)?.value)) throw new Error('Não autorizado');
  } catch {
    await logger.warn('UPDATE_STATUS_UNAUTHORIZED', { error: 'Tentativa de acesso não autorizado' });
    return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
  }

  // 2. Processa a requisição
  try {
    const data: Payload = await request.json();
    const { quizId } = data;

    if (!quizId) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não fornecido' }, { status: 400 });
    }

    // 1. Atualiza o status para 'PAGO' no banco de dados
    const [updatedData] = await db()`
      UPDATE results SET status = 'PAGO'
      WHERE quiz_id = ${String(quizId)}
      RETURNING *
    `;

    if (!updatedData) {
      throw new Error('Resultado não encontrado para este quiz.');
    }

    // 2. Envia o e-mail com o link do resultado
    const userEmail = updatedData.user_info?.email;
    try {
      await sendResultEmail(updatedData);
    } catch (emailError) {
      const emailErrorDetails = emailError instanceof Error ? emailError.message : String(emailError);
      await logger.error('UPDATE_STATUS_EMAIL_ERROR', { quizId, error: emailErrorDetails }, { email: userEmail });
      return NextResponse.json(
        { success: false, error: `Status atualizado para PAGO, mas o e-mail falhou: ${emailErrorDetails}` },
        { status: 502 }
      );
    }

    await logger.info('UPDATE_STATUS_SUCCESS', {
      quizId,
      status: 'PAGO',
      emailSent: true
    }, { email: userEmail });

    return NextResponse.json({ success: true, message: 'Status atualizado e e-mail enviado.' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro geral na API update-status:', error);
    await logger.error('UPDATE_STATUS_ERROR', { error: errorDetails });
    if (error instanceof Error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}