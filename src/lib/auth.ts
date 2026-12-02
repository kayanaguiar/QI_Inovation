import jwt from 'jsonwebtoken';

// Todos os tokens são assinados com JWT_SECRET, então cada um carrega uma
// finalidade (audience). Um token de quiz ou de acesso a resultados nunca
// é aceito como sessão de admin, e vice-versa.
export const TOKEN_AUDIENCE = {
  admin: 'qi:admin',
  quizSession: 'qi:quiz-session',
  resultsAccess: 'qi:results-access',
} as const;

type Audience = (typeof TOKEN_AUDIENCE)[keyof typeof TOKEN_AUDIENCE];

// Lido sob demanda para o `next build` não exigir JWT_SECRET
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET não configurado nas variáveis de ambiente.');
  }
  return secret;
}

export function signToken(
  payload: object,
  audience: Audience,
  expiresIn: jwt.SignOptions['expiresIn']
): string {
  return jwt.sign(payload, getJwtSecret(), { audience, expiresIn, algorithm: 'HS256' });
}

// Lança erro (jwt.JsonWebTokenError / TokenExpiredError) se inválido
export function verifyToken<T>(token: string, audience: Audience): T {
  return jwt.verify(token, getJwtSecret(), { audience, algorithms: ['HS256'] }) as T;
}

// --- Admin ---

export const ADMIN_COOKIE = 'admin_session';

export function signAdminToken(): string {
  return signToken({ user: 'admin' }, TOKEN_AUDIENCE.admin, '8h');
}

export function isValidAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const payload = verifyToken<{ user?: string }>(token, TOKEN_AUDIENCE.admin);
    return payload.user === 'admin';
  } catch {
    return false;
  }
}
