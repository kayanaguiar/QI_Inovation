import { NextResponse } from 'next/server';
import { AcessoResultadosEmail } from '@/emails/AcessoResultadosEmail';
import { sendEmail } from '@/lib/email';
import { db } from '@/lib/db';
import { logger } from '@/lib/logger';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { signToken, TOKEN_AUDIENCE } from '@/lib/auth';
import { getBaseUrl } from '@/lib/site';

// Rate limit: 5 requisições por minuto por IP (previne enumeração de emails)
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

// O link de acesso só é entregue por e-mail: quem pede não recebe o link na resposta,
// senão bastaria saber o e-mail de alguém para ver os resultados dessa pessoa.
// A resposta é sempre a mesma, exista ou não resultado para o e-mail.
export async function POST(request: Request) {
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`request-access:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('REQUEST_ACCESS_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { success: false, error: 'Muitas requisições. Aguarde um momento.' },
      { status: 429 }
    );
  }

  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: false, error: 'E-mail não fornecido' }, { status: 400 });
    }

    const results = await db()`
      SELECT quiz_id FROM results
      WHERE user_info ->> 'email' = ${email} AND status = 'PAGO'
      LIMIT 1
    `;

    if (results.length > 0) {
      const token = signToken({ email }, TOKEN_AUDIENCE.resultsAccess, '15m');
      const accessUrl = new URL('/resultados-da-conta', getBaseUrl());
      accessUrl.searchParams.set('token', token);

      await sendEmail({
        from: 'QI Inovation <acesso@qiinovation.com.br>',
        to: [email],
        subject: 'Seu Link de Acesso aos Resultados - QI Inovation',
        react: <AcessoResultadosEmail accessUrl={accessUrl.toString()} />,
      });
      await logger.info('REQUEST_ACCESS_EMAIL_SENT', {}, { email });
    } else {
      await logger.info('REQUEST_ACCESS_NO_RESULTS', {}, { email });
    }

    return NextResponse.json({
      success: true,
      message: 'Solicitação processada.',
    });

  } catch (error: unknown) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao gerar link de acesso:', error);
    await logger.error('REQUEST_ACCESS_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Não foi possível enviar o link. Tente novamente.' }, { status: 500 });
  }
}
