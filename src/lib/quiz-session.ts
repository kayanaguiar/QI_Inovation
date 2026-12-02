import jwt from 'jsonwebtoken';
import { signToken, verifyToken, TOKEN_AUDIENCE } from './auth';

interface QuizSessionPayload {
  quizId: string;
  startedAt: number;
}

// Gera um token de sessão para o quiz (válido por 2 horas).
// Não é preso ao IP: no celular a pessoa troca de Wi-Fi para 4G no meio do teste.
export function generateQuizSessionToken(quizId: string): string {
  const payload: QuizSessionPayload = {
    quizId,
    startedAt: Date.now(),
  };

  return signToken(payload, TOKEN_AUDIENCE.quizSession, '2h');
}

// Valida o token de sessão do quiz
export function validateQuizSessionToken(
  token: string,
  expectedQuizId: string
): { valid: boolean; error?: string } {
  try {
    const decoded = verifyToken<QuizSessionPayload>(token, TOKEN_AUDIENCE.quizSession);

    // Verifica se o quizId corresponde
    if (decoded.quizId !== expectedQuizId) {
      return { valid: false, error: 'Token inválido para este quiz.' };
    }

    return { valid: true };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return { valid: false, error: 'Sessão expirada. Reinicie o quiz.' };
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return { valid: false, error: 'Sessão inválida. Reinicie o quiz.' };
    }
    return { valid: false, error: 'Erro ao validar sessão.' };
  }
}
