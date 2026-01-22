import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';
import { validateQuizSessionToken } from '@/lib/quiz-session';

// Força a Vercel a sempre rodar esta função dinamicamente, evitando cache
export const dynamic = 'force-dynamic';

// Inicializa o cliente do Mercado Pago fora da função para reutilização
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN!
});
const payment = new Payment(client);

// Rate limit: 3 requisições por minuto por IP (mais restritivo pois gera cobrança)
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 3,
};

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`generate-pix:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('GENERATE_PIX_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { error: 'Muitas tentativas. Aguarde um momento antes de tentar novamente.' },
      { status: 429 }
    );
  }

  const { amount, email, name, surname, quizId, sessionToken } = await request.json();

  if (!amount || !email || !quizId) {
    await logger.error('GENERATE_PIX_ERROR', { error: 'Dados insuficientes' }, { email });
    return NextResponse.json({ error: 'Dados insuficientes' }, { status: 400 });
  }

  // Validação do token de sessão
  if (!sessionToken) {
    await logger.warn('GENERATE_PIX_NO_SESSION_TOKEN', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Sessão inválida. Reinicie o quiz.' }, { status: 401 });
  }

  const sessionValidation = validateQuizSessionToken(sessionToken, quizId, clientIP);
  if (!sessionValidation.valid) {
    await logger.warn('GENERATE_PIX_INVALID_SESSION', { quizId, ip: clientIP, error: sessionValidation.error });
    return NextResponse.json({ error: sessionValidation.error }, { status: 401 });
  }

  // Verificar se o quiz existe no banco e está pendente (previne geração de PIX sem quiz real)
  const { data: quizData, error: quizError } = await supabaseServer
    .from('results')
    .select('status')
    .eq('quiz_id', quizId)
    .single();

  if (quizError || !quizData) {
    await logger.warn('GENERATE_PIX_QUIZ_NOT_FOUND', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Quiz não encontrado. Complete o formulário primeiro.' }, { status: 404 });
  }

  if (quizData.status === 'PAGO') {
    await logger.warn('GENERATE_PIX_ALREADY_PAID', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Este quiz já foi pago.' }, { status: 400 });
  }

  // Loga o início da tentativa de geração do PIX
  await logger.info('GENERATE_PIX_START', { amount, email, quizId }, { email });

  try {
    const body = {
      transaction_amount: Number(amount),
      description: 'Acesso ao Resultado - Teste de QI Inovation',
      payment_method_id: 'pix',
      payer: {
        // Usar e-mail genérico para evitar que o Mercado Pago envie e-mails ao usuário
        email: 'pagamento@qiinovation.com.br',
        first_name: name || 'N/A',
        last_name: surname || 'N/A',
      },
      // Boa prática: definir uma expiração curta para o PIX (ex: 30 minutos)
      date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString().replace('Z', '-03:00'),
    };

    const result = await payment.create({ body });

    if (!result.id || !result.point_of_interaction?.transaction_data) {
        throw new Error('Resposta inválida da API do Mercado Pago');
    }

    // Salva o paymentId no registro do resultado para o webhook poder identificar
    const { error: updateError, data: updateData } = await supabaseServer
      .from('results')
      .update({ payment_id: String(result.id) })
      .eq('quiz_id', quizId)
      .select('quiz_id, payment_id');

    if (updateError) {
      await logger.error('GENERATE_PIX_PAYMENT_ID_ERROR', {
        paymentId: result.id,
        quizId,
        error: updateError
      }, { email });
    } else {
      await logger.info('GENERATE_PIX_PAYMENT_ID_SAVED', {
        paymentId: result.id,
        quizId,
        updatedRows: updateData?.length || 0
      }, { email });
    }

    // Loga o sucesso da geração do PIX
    await logger.info('GENERATE_PIX_SUCCESS', { paymentId: result.id, quizId, amount }, { email });

    return NextResponse.json({
      paymentId: result.id,
      qrCode: result.point_of_interaction.transaction_data.qr_code,
      qrCodeBase64: result.point_of_interaction.transaction_data.qr_code_base64,
    });

  } catch (error: unknown) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro detalhado ao gerar pagamento PIX:', error);

    // Loga o erro no Supabase antes de retornar a falha
    await logger.error('GENERATE_PIX_ERROR', { error: errorDetails, amount }, { email });

    return NextResponse.json({ error: 'Falha ao gerar cobrança PIX' }, { status: 500 });
  }
}