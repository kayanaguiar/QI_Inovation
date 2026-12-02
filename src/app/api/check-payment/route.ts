import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { logger } from '@/lib/logger';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { confirmApprovedPayment, getMercadoPagoPayment } from '@/lib/payments';

export const dynamic = 'force-dynamic';

// A tela de pagamento consulta a cada 5 s (12/min); folga para abas duplicadas
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 30,
};

// Consultado pela tela do PIX. Se o Mercado Pago já aprovou, confirma o pagamento
// aqui mesmo (sem esperar o webhook), para a pessoa nunca cair num resultado
// "ainda não pago". O webhook continua como garantia se a tela for fechada.
export async function POST(request: Request) {
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`check-payment:${clientIP}`, RATE_LIMIT_OPTIONS);
  if (!rateLimitResult.allowed) {
    return NextResponse.json({ error: 'Muitas requisições. Aguarde um momento.' }, { status: 429 });
  }

  try {
    const { paymentId, quizId } = await request.json();

    if (!paymentId || !quizId) {
      return NextResponse.json({ error: 'Pagamento ou quiz não informado' }, { status: 400 });
    }

    const paymentDetails = await getMercadoPagoPayment().get({ id: String(paymentId) });

    // Só responde sobre pagamentos deste quiz
    const belongsToQuiz =
      paymentDetails.external_reference === String(quizId) ||
      (await db()`
        SELECT 1 FROM results WHERE quiz_id = ${String(quizId)} AND payment_id = ${String(paymentId)}
      `).length > 0;

    if (!belongsToQuiz) {
      await logger.warn('CHECK_PAYMENT_QUIZ_MISMATCH', { paymentId, quizId, ip: clientIP });
      return NextResponse.json({ error: 'Pagamento não encontrado' }, { status: 404 });
    }

    if (paymentDetails.status !== 'approved') {
      return NextResponse.json({ status: paymentDetails.status });
    }

    const result = await confirmApprovedPayment(paymentDetails, 'polling');
    const confirmed = result.outcome === 'paid' || result.outcome === 'already_paid';

    // "approved" só quando o resultado já está liberado no banco
    return NextResponse.json({ status: confirmed ? 'approved' : 'in_review' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao verificar status do pagamento:', error);
    await logger.error('CHECK_PAYMENT_ERROR', { error: errorDetails, ip: clientIP });
    return NextResponse.json({ error: 'Falha ao verificar pagamento' }, { status: 500 });
  }
}
