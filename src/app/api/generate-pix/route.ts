import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentPrice, getMercadoPagoPayment, pixExpirationDate } from '@/lib/payments';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';
import { validateQuizSessionToken } from '@/lib/quiz-session';

// Força esta rota a rodar sempre dinamicamente, evitando cache
export const dynamic = 'force-dynamic';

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

  // O valor NÃO vem do navegador: é o preço gravado no resultado (ver save-result)
  const { email, name, surname, quizId, sessionToken } = await request.json();

  if (!email || !quizId) {
    await logger.error('GENERATE_PIX_ERROR', { error: 'Dados insuficientes' }, { email });
    return NextResponse.json({ error: 'Dados insuficientes' }, { status: 400 });
  }

  // Validação do token de sessão
  if (!sessionToken) {
    await logger.warn('GENERATE_PIX_NO_SESSION_TOKEN', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Sessão inválida. Reinicie o quiz.' }, { status: 401 });
  }

  const sessionValidation = validateQuizSessionToken(sessionToken, quizId);
  if (!sessionValidation.valid) {
    await logger.warn('GENERATE_PIX_INVALID_SESSION', { quizId, ip: clientIP, error: sessionValidation.error });
    return NextResponse.json({ error: sessionValidation.error }, { status: 401 });
  }

  // Verificar se o quiz existe no banco e está pendente (previne geração de PIX sem quiz real)
  const [quizData] = await db()`SELECT status, price FROM results WHERE quiz_id = ${String(quizId)}`;

  if (!quizData) {
    await logger.warn('GENERATE_PIX_QUIZ_NOT_FOUND', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Quiz não encontrado. Complete o formulário primeiro.' }, { status: 404 });
  }

  if (quizData.status === 'PAGO') {
    await logger.warn('GENERATE_PIX_ALREADY_PAID', { quizId, ip: clientIP });
    return NextResponse.json({ error: 'Este quiz já foi pago.' }, { status: 400 });
  }

  try {
    const storedPrice = Number(quizData.price);
    const amount = Number.isFinite(storedPrice) && storedPrice > 0 ? storedPrice : await getCurrentPrice();

    // Loga o início da tentativa de geração do PIX
    await logger.info('GENERATE_PIX_START', { amount, email, quizId }, { email });

    const body = {
      transaction_amount: amount,
      description: 'Acesso ao Resultado - Teste de QI Inovation',
      payment_method_id: 'pix',
      payer: {
        // Usar e-mail genérico para evitar que o Mercado Pago envie e-mails ao usuário
        email: 'pagamento@qiinovation.com.br',
        first_name: name || 'N/A',
        last_name: surname || 'N/A',
      },
      // Liga o pagamento ao quiz: o webhook acha o resultado mesmo se a pessoa
      // pagar um QR Code anterior
      external_reference: String(quizId),
      // Expira em 30 minutos, igual ao contador da tela
      date_of_expiration: pixExpirationDate(30),
    };

    const result = await getMercadoPagoPayment().create({ body });

    if (!result.id || !result.point_of_interaction?.transaction_data) {
        throw new Error('Resposta inválida da API do Mercado Pago');
    }

    // Salva o paymentId no registro do resultado para o webhook poder identificar
    try {
      const updateData = await db()`
        UPDATE results SET payment_id = ${String(result.id)}
        WHERE quiz_id = ${String(quizId)}
        RETURNING quiz_id, payment_id
      `;
      await logger.info('GENERATE_PIX_PAYMENT_ID_SAVED', {
        paymentId: result.id,
        quizId,
        updatedRows: updateData.length
      }, { email });
    } catch (updateError) {
      await logger.error('GENERATE_PIX_PAYMENT_ID_ERROR', {
        paymentId: result.id,
        quizId,
        error: updateError instanceof Error ? updateError.message : String(updateError)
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
    // Erros do SDK do Mercado Pago chegam como objeto simples, não como Error
    const errorDetails = error instanceof Error ? error.message : JSON.stringify(error);
    console.error('Erro detalhado ao gerar pagamento PIX:', error);

    // Loga o erro antes de retornar a falha
    await logger.error('GENERATE_PIX_ERROR', { error: errorDetails, quizId }, { email });

    return NextResponse.json({ error: 'Falha ao gerar cobrança PIX' }, { status: 500 });
  }
}