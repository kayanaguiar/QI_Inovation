import { MercadoPagoConfig, Payment } from 'mercadopago';
import type { PaymentResponse } from 'mercadopago/dist/clients/payment/commonTypes';
import type postgres from 'postgres';
import { db } from './db';
import { logger } from './logger';
import { sendEmail } from './email';
import { getBaseUrl } from './site';
import { CATEGORIES } from './types';
import { ResultadoEmail } from '@/emails/ResultadoEmail';

// --- Mercado Pago ---

let mpPayment: Payment | undefined;

export function getMercadoPagoPayment(): Payment {
  if (!mpPayment) {
    const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!accessToken) {
      throw new Error('MERCADO_PAGO_ACCESS_TOKEN não configurado nas variáveis de ambiente.');
    }
    mpPayment = new Payment(new MercadoPagoConfig({ accessToken }));
  }
  return mpPayment;
}

// --- Preço ---

// Preço vigente, sempre lido do banco (nunca do navegador)
export async function getCurrentPrice(): Promise<number> {
  const [row] = await db()`SELECT price FROM config WHERE id = 1`;
  const price = Number(row?.price);
  if (!row || !Number.isFinite(price) || price <= 0) {
    throw new Error('Preço não configurado (tabela config, id = 1).');
  }
  return price;
}

// Data de expiração no formato que o Mercado Pago aceita (horário de Brasília, -03:00).
// toISOString() devolve UTC; deslocamos 3h antes de trocar o "Z" pelo offset.
export function pixExpirationDate(minutesFromNow: number): string {
  const BRT_OFFSET_MS = 3 * 60 * 60 * 1000;
  const expiresAt = Date.now() + minutesFromNow * 60 * 1000;
  return new Date(expiresAt - BRT_OFFSET_MS).toISOString().replace('Z', '-03:00');
}

// --- E-mail do resultado ---

type ResultRow = postgres.Row;

function getHighlightArea(categoryScores: unknown): string | undefined {
  try {
    let scores = categoryScores || {};
    if (typeof scores === 'string') scores = JSON.parse(scores);
    let bestCategory = '';
    let bestScore = -1;
    Object.entries(scores as Record<string, unknown>).forEach(([key, value]) => {
      const score = Number(value);
      if (score > bestScore) {
        bestScore = score;
        bestCategory = key;
      }
    });
    return CATEGORIES[bestCategory as keyof typeof CATEGORIES];
  } catch {
    return undefined;
  }
}

// Envia o e-mail com o link do resultado. Lança erro se o Resend recusar.
export async function sendResultEmail(row: ResultRow): Promise<void> {
  const userEmail = row.user_info?.email;
  const userName = row.user_info?.name;
  if (!userEmail || !userName) {
    throw new Error('Resultado sem nome ou e-mail para envio.');
  }

  await sendEmail({
    from: 'QI Inovation <resultados@qiinovation.com.br>',
    to: [userEmail],
    subject: `🧠 ${userName}, seu Resultado do Teste de QI Está Pronto!`,
    react: (
      <ResultadoEmail
        userName={userName}
        qiScore={row.qi_estimated}
        resultUrl={`${getBaseUrl()}/resultado/${row.quiz_id}`}
        highlightArea={getHighlightArea(row.category_scores)}
      />
    ),
  });
}

// --- Confirmação de pagamento ---

export type ConfirmOutcome =
  | { outcome: 'paid'; quizId: string }
  | { outcome: 'already_paid'; quizId: string }
  | { outcome: 'not_approved' }
  | { outcome: 'not_found' }
  | { outcome: 'amount_mismatch'; quizId: string };

// Confirma um pagamento já consultado no Mercado Pago. Usado pelo webhook e
// pela checagem da tela de pagamento, o que vier primeiro. Idempotente: só um
// dos dois marca como PAGO e envia o e-mail.
export async function confirmApprovedPayment(
  payment: PaymentResponse,
  source: 'webhook' | 'polling'
): Promise<ConfirmOutcome> {
  if (payment.status !== 'approved' || !payment.id) {
    return { outcome: 'not_approved' };
  }

  const sql = db();
  const paymentId = String(payment.id);

  // Novos PIX levam o quizId em external_reference; os antigos só têm o payment_id salvo.
  // Buscar pelo external_reference também acha o resultado quando a pessoa paga um
  // QR Code anterior (o payment_id salvo é sempre o do último PIX gerado).
  const [row] = payment.external_reference
    ? await sql`SELECT * FROM results WHERE quiz_id = ${payment.external_reference} LIMIT 1`
    : await sql`SELECT * FROM results WHERE payment_id = ${paymentId} LIMIT 1`;

  if (!row) {
    await logger.error('PAYMENT_RESULT_NOT_FOUND', {
      source,
      paymentId,
      externalReference: payment.external_reference ?? null,
    });
    return { outcome: 'not_found' };
  }

  // O valor pago precisa cobrir o preço gravado quando o resultado foi salvo
  const expected = Number(row.price);
  const paid = Number(payment.transaction_amount);
  const currencyOk = !payment.currency_id || payment.currency_id === 'BRL';
  if (!Number.isFinite(expected) || !Number.isFinite(paid) || paid + 0.001 < expected || !currencyOk) {
    await logger.critical('PAYMENT_AMOUNT_MISMATCH', {
      source,
      paymentId,
      quizId: row.quiz_id,
      expected,
      paid,
      currency: payment.currency_id ?? null,
    }, { email: row.user_info?.email });
    return { outcome: 'amount_mismatch', quizId: row.quiz_id };
  }

  // Só marca se ainda não estava pago: evita e-mail duplicado quando o webhook
  // e a checagem da tela chegam ao mesmo tempo
  const [updated] = await sql`
    UPDATE results SET status = 'PAGO', payment_id = ${paymentId}
    WHERE quiz_id = ${row.quiz_id} AND status <> 'PAGO'
    RETURNING *
  `;

  if (!updated) {
    await logger.info('PAYMENT_ALREADY_PAID', { source, paymentId, quizId: row.quiz_id });
    return { outcome: 'already_paid', quizId: row.quiz_id };
  }

  await logger.info('PAYMENT_CONFIRMED', { source, paymentId, quizId: row.quiz_id, paid }, { email: updated.user_info?.email });

  try {
    await sendResultEmail(updated);
    await logger.info('PAYMENT_EMAIL_SENT', { source, paymentId, quizId: row.quiz_id }, { email: updated.user_info?.email });
  } catch (emailError) {
    // O pagamento continua confirmado; o resultado aparece na tela e em "meus resultados"
    await logger.error('PAYMENT_EMAIL_ERROR', {
      source,
      paymentId,
      quizId: row.quiz_id,
      error: emailError instanceof Error ? emailError.message : String(emailError),
    }, { email: updated.user_info?.email });
  }

  return { outcome: 'paid', quizId: row.quiz_id };
}
