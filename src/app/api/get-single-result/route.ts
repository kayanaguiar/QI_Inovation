import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';

interface Payload {
  quizId: string;
}

// Rate limit: 10 requisições por minuto por IP
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000, // 1 minuto
  maxRequests: 10,
};

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`get-single-result:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('GET_SINGLE_RESULT_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { success: false, error: 'Muitas requisições. Tente novamente em alguns segundos.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  try {
    const data: Payload = await request.json();
    const { quizId } = data;

    if (!quizId) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não fornecido' }, { status: 400 });
    }

    const [resultData] = await db()`SELECT * FROM results WHERE quiz_id = ${String(quizId)}`;

    if (!resultData) {
      await logger.warn('GET_SINGLE_RESULT_NOT_FOUND', { quizId });
      return NextResponse.json({ success: false, error: 'Resultado não encontrado.' }, { status: 404 });
    }

    if (resultData.status !== 'PAGO') {
      await logger.info('GET_SINGLE_RESULT_NOT_PAID', { quizId });
      return NextResponse.json({ success: false, error: 'Este resultado ainda não foi pago.' }, { status: 402 });
    }

    // --- A CORREÇÃO ESTÁ AQUI ---
    // Garante que 'category_scores' seja um objeto, fazendo o parse se for uma string.
    let categoryScoresObject = resultData.category_scores;
    if (typeof categoryScoresObject === 'string') {
      try {
        categoryScoresObject = JSON.parse(categoryScoresObject);
      } catch (e) {
        console.error("Falha ao fazer parse do category_scores:", e);
        categoryScoresObject = {}; // Usa um objeto vazio em caso de erro
      }
    }
    
    // Formata a resposta para o frontend
    const finalResult = {
      id: resultData.quiz_id,
      scoreRaw: resultData.score_raw,
      qiEstimated: resultData.qi_estimated,
      categoryScores: categoryScoresObject, // Usa o objeto corrigido
      finishedAt: resultData.created_at,
      // O link do resultado é público (compartilhável): só o primeiro nome sai daqui,
      // nunca e-mail, telefone ou sobrenome
      userInfo: { name: resultData.user_info?.name ?? '' },
      questionIds: resultData.question_ids,
      answers: resultData.answers,
    };

    await logger.info('GET_SINGLE_RESULT_SUCCESS', { quizId });
    return NextResponse.json({ success: true, result: finalResult });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro geral na API get-single-result:', error);
    await logger.error('GET_SINGLE_RESULT_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}