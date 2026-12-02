import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';
import { validateQuizSessionToken } from '@/lib/quiz-session';
import { getCurrentPrice } from '@/lib/payments';

// Atualizando a interface para incluir os novos campos
interface Payload {
  id: string;
  price: number;
  userInfo: { name: string; surname: string; email: string; phone: string; };
  scoreRaw: number;
  qiEstimated: number;
  categoryScores: Record<string, number>;
  questionIds: string[]; // Novo campo
  answers: (number | null)[]; // Novo campo
  sessionToken: string; // Token de sessão do quiz
}

// Validação de email
function isValidEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

// Validação de telefone brasileiro (10-11 dígitos)
function isValidPhone(phone: string | undefined | null): boolean {
  if (!phone) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

// Validação de nome (2-100 caracteres, sem números)
function isValidName(name: string | undefined | null): boolean {
  if (!name) return false;
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= 100 && !/\d/.test(trimmed);
}

// Rate limit: 5 requisições por minuto por IP
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`save-result:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('SAVE_RESULT_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { success: false, error: 'Muitas requisições. Aguarde um momento.' },
      { status: 429 }
    );
  }

  try {
    const data: Payload = await request.json();

    // Validação básica de campos obrigatórios
    if (!data.userInfo || !data.userInfo.email || !data.id) {
      return NextResponse.json({ success: false, error: 'Preencha todos os campos obrigatórios.' }, { status: 400 });
    }

    // Validação do token de sessão
    if (!data.sessionToken) {
      await logger.warn('SAVE_RESULT_NO_SESSION_TOKEN', { quizId: data.id, ip: clientIP });
      return NextResponse.json({ success: false, error: 'Sessão inválida. Reinicie o quiz.' }, { status: 401 });
    }

    const sessionValidation = validateQuizSessionToken(data.sessionToken, data.id);
    if (!sessionValidation.valid) {
      await logger.warn('SAVE_RESULT_INVALID_SESSION', { quizId: data.id, ip: clientIP, error: sessionValidation.error });
      return NextResponse.json({ success: false, error: sessionValidation.error }, { status: 401 });
    }

    // Validação de email
    if (!isValidEmail(data.userInfo.email)) {
      return NextResponse.json({ success: false, error: 'E-mail inválido. Exemplo: nome@email.com' }, { status: 400 });
    }

    // Validação de telefone
    if (!isValidPhone(data.userInfo.phone)) {
      return NextResponse.json({ success: false, error: 'Telefone inválido. Use 10 ou 11 dígitos.' }, { status: 400 });
    }

    // Validação de nome
    if (!isValidName(data.userInfo.name)) {
      return NextResponse.json({ success: false, error: 'Nome inválido. Use entre 2 e 100 caracteres.' }, { status: 400 });
    }

    // Validação de sobrenome
    if (!isValidName(data.userInfo.surname)) {
      return NextResponse.json({ success: false, error: 'Sobrenome inválido. Use entre 2 e 100 caracteres.' }, { status: 400 });
    }

    // Preço vigente lido do banco; o valor enviado pelo navegador é ignorado
    const price = await getCurrentPrice();

    const sql = db();
    await sql`
      INSERT INTO results
        (quiz_id, price, user_info, qi_estimated, score_raw, category_scores, question_ids, answers)
      VALUES (
        ${data.id},
        ${price},
        ${sql.json(data.userInfo)},
        ${data.qiEstimated ?? null},
        ${data.scoreRaw ?? null},
        ${sql.json(data.categoryScores ?? {})},
        ${data.questionIds ?? null}::text[],
        ${data.answers ?? null}::integer[]
      )
    `;

    await logger.info('SAVE_RESULT_SUCCESS', {
      quizId: data.id,
      qiEstimated: data.qiEstimated
    }, { email: data.userInfo.email });

    return NextResponse.json({ success: true, message: 'Dados salvos com sucesso.' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao salvar os dados no banco:', error);
    await logger.error('SAVE_RESULT_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Não foi possível salvar seus dados. Tente novamente.' }, { status: 500 });
  }
}