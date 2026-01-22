import { NextResponse } from 'next/server';
import { generateQuizSessionToken } from '@/lib/quiz-session';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';

// Rate limit: 10 requisições por minuto por IP
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 10,
};

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`start-quiz:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('START_QUIZ_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { success: false, error: 'Muitas requisições. Aguarde um momento.' },
      { status: 429 }
    );
  }

  try {
    const { quizId } = await request.json();

    if (!quizId || typeof quizId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'ID do quiz é obrigatório.' },
        { status: 400 }
      );
    }

    // Gera o token de sessão
    const sessionToken = generateQuizSessionToken(quizId, clientIP);

    await logger.info('QUIZ_SESSION_STARTED', { quizId, ip: clientIP });

    return NextResponse.json({
      success: true,
      sessionToken,
    });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    await logger.error('START_QUIZ_ERROR', { error: errorDetails });
    return NextResponse.json(
      { success: false, error: 'Erro ao iniciar sessão do quiz.' },
      { status: 500 }
    );
  }
}
