import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET não configurado nas variáveis de ambiente.');
}

interface QuizSessionPayload {
  quizId: string;
  startedAt: number;
  ip: string;
}

// Gera um token de sessão para o quiz (válido por 2 horas)
export function generateQuizSessionToken(quizId: string, ip: string): string {
  const payload: QuizSessionPayload = {
    quizId,
    startedAt: Date.now(),
    ip,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
}

// Valida o token de sessão do quiz
export function validateQuizSessionToken(
  token: string,
  expectedQuizId: string,
  clientIP: string
): { valid: boolean; error?: string } {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as QuizSessionPayload;

    // Verifica se o quizId corresponde
    if (decoded.quizId !== expectedQuizId) {
      return { valid: false, error: 'Token inválido para este quiz.' };
    }

    // Verifica se o IP corresponde (proteção contra roubo de token)
    if (decoded.ip !== clientIP) {
      return { valid: false, error: 'Sessão inválida. Reinicie o quiz.' };
    }

    return { valid: true };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return { valid: false, error: 'Sessão expirada. Reinicie o quiz.' };
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return { valid: false, error: 'Token inválido.' };
    }
    return { valid: false, error: 'Erro ao validar sessão.' };
  }
}
