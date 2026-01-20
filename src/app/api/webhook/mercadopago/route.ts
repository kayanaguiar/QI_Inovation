import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { Resend } from 'resend';
import { ResultadoEmail } from '@/emails/ResultadoEmail';
import crypto from 'crypto';
import { logger } from '@/lib/logger';
import { CATEGORIES } from '@/lib/types';

export const dynamic = 'force-dynamic';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN!
});
const payment = new Payment(client);
const resend = new Resend(process.env.RESEND_API_KEY);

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

    // Buscar detalhes do pagamento no Mercado Pago
    const paymentDetails = await payment.get({ id: paymentId });

    await logger.info('WEBHOOK_PAYMENT_DETAILS', {
      paymentId,
      status: paymentDetails.status,
      statusDetail: paymentDetails.status_detail
    });

    // Verificar se o pagamento foi aprovado
    if (paymentDetails.status !== 'approved') {
      return NextResponse.json({ received: true });
    }

    // Buscar o resultado pelo payment_id
    const { data: resultData, error: fetchError } = await supabaseServer
      .from('results')
      .select('*')
      .eq('payment_id', String(paymentId))
      .single();

    if (fetchError || !resultData) {
      // Log extra para debug: buscar todos os registros recentes para ver qual payment_id está salvo
      const { data: recentResults } = await supabaseServer
        .from('results')
        .select('quiz_id, payment_id, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      await logger.error('WEBHOOK_ERROR', {
        error: 'Resultado não encontrado para o payment_id',
        paymentId,
        fetchError,
        recentPaymentIds: recentResults?.map(r => ({
          quizId: r.quiz_id,
          paymentId: r.payment_id,
          status: r.status
        }))
      });
      return NextResponse.json({ received: true });
    }

    // Verificar se já foi pago (evitar processamento duplicado)
    if (resultData.status === 'PAGO') {
      await logger.info('WEBHOOK_ALREADY_PAID', { paymentId, quizId: resultData.quiz_id });
      return NextResponse.json({ received: true });
    }

    // Atualizar status para PAGO
    const { error: updateError } = await supabaseServer
      .from('results')
      .update({ status: 'PAGO' })
      .eq('quiz_id', resultData.quiz_id);

    if (updateError) {
      await logger.error('WEBHOOK_UPDATE_ERROR', {
        error: 'Falha ao atualizar status',
        paymentId,
        quizId: resultData.quiz_id,
        updateError
      });
      return NextResponse.json({ error: 'Falha ao atualizar status' }, { status: 500 });
    }

    // Enviar email de confirmação
    const userEmail = resultData.user_info?.email;
    const userName = resultData.user_info?.name;
    const resultUrl = `https://qiinovation.com.br/resultado/${resultData.quiz_id}`;

    // Calcular área de destaque
    let highlightArea: string | undefined;
    try {
      let categoryScores = resultData.category_scores || {};
      if (typeof categoryScores === 'string') {
        categoryScores = JSON.parse(categoryScores);
      }
      let bestCategory = '';
      let bestScore = -1;
      Object.entries(categoryScores).forEach(([key, value]) => {
        const score = Number(value);
        if (score > bestScore) {
          bestScore = score;
          bestCategory = key;
        }
      });
      if (bestCategory && CATEGORIES[bestCategory as keyof typeof CATEGORIES]) {
        highlightArea = CATEGORIES[bestCategory as keyof typeof CATEGORIES];
      }
    } catch {
      // Se falhar, envia sem área de destaque
    }

    if (userEmail && userName) {
      try {
        await resend.emails.send({
          from: 'QI Inovation <resultados@qiinovation.com.br>',
          to: [userEmail],
          subject: `🧠 ${userName}, seu Resultado do Teste de QI Está Pronto!`,
          react: ResultadoEmail({
            userName: userName,
            qiScore: resultData.qi_estimated,
            resultUrl: resultUrl,
            highlightArea: highlightArea,
          }),
        });
        await logger.info('WEBHOOK_EMAIL_SENT', { paymentId, quizId: resultData.quiz_id }, { email: userEmail });
      } catch (emailError) {
        await logger.error('WEBHOOK_EMAIL_ERROR', {
          error: 'Falha ao enviar email',
          paymentId,
          quizId: resultData.quiz_id,
          emailError
        }, { email: userEmail });
      }
    }

    await logger.info('WEBHOOK_SUCCESS', {
      paymentId,
      quizId: resultData.quiz_id,
      status: 'PAGO'
    });

    return NextResponse.json({ received: true, processed: true });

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
