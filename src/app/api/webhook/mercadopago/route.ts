import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { logger } from '@/lib/logger';
import { confirmApprovedPayment, getMercadoPagoPayment } from '@/lib/payments';

export const dynamic = 'force-dynamic';

function validateWebhookSignature(
  xSignature: string | null,
  xRequestId: string | null,
  dataId: string
): boolean {
  const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;

  if (!secret || !xSignature || !xRequestId) {
    return false;
  }

  try {
    // Extrair ts e v1 do header x-signature
    // Formato: "ts=timestamp,v1=hash"
    const parts = xSignature.split(',');
    let ts: string | null = null;
    let hash: string | null = null;

    for (const part of parts) {
      const [key, value] = part.split('=');
      if (key === 'ts') ts = value;
      if (key === 'v1') hash = value;
    }

    if (!ts || !hash) {
      return false;
    }

    // Construir o template para validação
    // Formato: "id:[data.id];request-id:[x-request-id];ts:[ts];"
    const template = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

    // Gerar HMAC-SHA256
    const generatedHash = crypto
      .createHmac('sha256', secret)
      .update(template)
      .digest('hex');

    // Comparação segura contra timing attacks
    const hashBuffer = Buffer.from(hash);
    const generatedBuffer = Buffer.from(generatedHash);

    // Se tamanhos diferentes, retorna false (mas faz comparação para evitar timing attack)
    if (hashBuffer.length !== generatedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(hashBuffer, generatedBuffer);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    // Capturar headers antes de ler o body
    const xSignature = request.headers.get('x-signature');
    const xRequestId = request.headers.get('x-request-id');

    const body = await request.json();

    await logger.info('WEBHOOK_RECEIVED', { body, hasSignature: !!xSignature });

    // Validar assinatura do webhook
    const dataId = body.data?.id ? String(body.data.id) : '';
    if (!validateWebhookSignature(xSignature, xRequestId, dataId)) {
      await logger.warn('WEBHOOK_INVALID_SIGNATURE', {
        xSignature: xSignature ? 'presente' : 'ausente',
        xRequestId: xRequestId ? 'presente' : 'ausente',
        dataId
      });
      return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
    }

    // Mercado Pago envia notificações de diferentes tipos
    // Queremos apenas as de pagamento
    if (body.type !== 'payment') {
      return NextResponse.json({ received: true });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      await logger.error('WEBHOOK_ERROR', { error: 'Payment ID não encontrado no webhook', body });
      return NextResponse.json({ received: true });
    }

    // Buscar detalhes do pagamento no Mercado Pago (não confiar no corpo do webhook)
    const paymentDetails = await getMercadoPagoPayment().get({ id: paymentId });

    await logger.info('WEBHOOK_PAYMENT_DETAILS', {
      paymentId,
      status: paymentDetails.status,
      statusDetail: paymentDetails.status_detail
    });

    if (paymentDetails.status !== 'approved') {
      return NextResponse.json({ received: true });
    }

    // Confere valor, marca como PAGO e envia o e-mail (idempotente)
    const result = await confirmApprovedPayment(paymentDetails, 'webhook');

    return NextResponse.json({ received: true, outcome: result.outcome });

  } catch (error) {
    console.error('Erro no webhook do Mercado Pago:', error);
    let errorMessage = 'Erro desconhecido';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'object' && error !== null) {
      errorMessage = JSON.stringify(error);
    } else {
      errorMessage = String(error);
    }
    await logger.critical('WEBHOOK_FATAL_ERROR', { error: errorMessage });
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

// GET para verificação do Mercado Pago (health check)
export async function GET() {
  return NextResponse.json({ status: 'ok' });
}
