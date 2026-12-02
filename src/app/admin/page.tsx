import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import crypto from 'crypto';
import { isValidAdminToken, signAdminToken, ADMIN_COOKIE } from '@/lib/auth';
import { LogIn, Power } from 'lucide-react';
import Dashboard from './Dashboard';
import { checkRateLimit } from '@/lib/rate-limiter';

// Compara senhas em tempo constante (via hash, para não vazar o tamanho)
function passwordMatches(input: unknown, expected: string | undefined): boolean {
  if (typeof input !== 'string' || !expected) return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

async function loginAction(formData: FormData) {
  'use server';
  const { logger } = await import('@/lib/logger');

  // Obter IP do cliente para rate limiting
  const headersList = await headers();
  const forwarded = headersList.get('x-forwarded-for');
  const realIP = headersList.get('x-real-ip');
  const clientIP = forwarded?.split(',')[0].trim() || realIP || 'unknown';

  // Rate limit: 5 tentativas por minuto (proteção contra força bruta)
  const rateLimitResult = checkRateLimit(`admin-login:${clientIP}`, {
    windowMs: 60 * 1000,
    maxRequests: 5,
  });

  if (!rateLimitResult.allowed) {
    await logger.warn('ADMIN_LOGIN_RATE_LIMITED', { ip: clientIP });
    redirect('/admin?error=' + encodeURIComponent('Muitas tentativas. Aguarde 1 minuto.'));
  }

  const password = formData.get('password');

  if (passwordMatches(password, process.env.ADMIN_PASSWORD)) {
    const sessionToken = signAdminToken();

    (await cookies()).set(ADMIN_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 8,
      path: '/',
    });

    await logger.info('ADMIN_LOGIN_SUCCESS', { ip: clientIP });
    redirect('/admin');
  } else {
    await logger.warn('ADMIN_LOGIN_FAILED', { ip: clientIP, error: 'Senha incorreta' });
    redirect('/admin?error=' + encodeURIComponent('Senha incorreta'));
  }
}

async function logoutAction() {
    'use server';
    const { logger } = await import('@/lib/logger');

    await logger.info('ADMIN_LOGOUT', {});
    (await cookies()).delete(ADMIN_COOKIE);
    redirect('/admin');
}

// O componente da página principal do admin
export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const cookieStore = await cookies();
  const params = await searchParams;
  const isLoggedIn = isValidAdminToken(cookieStore.get(ADMIN_COOKIE)?.value);

  // 3. LÓGICA DE EXIBIÇÃO SIMPLIFICADA
  if (isLoggedIn) {
    // Se estiver logado, renderiza o cabeçalho e o painel (Dashboard)
    return (
      <div className="min-h-screen bg-[#0F1222] text-white p-4 sm:p-8">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-white">Painel de Administrador</h1>
            <form action={logoutAction}>
                <button type="submit" className="flex items-center gap-2 text-sm bg-red-500/20 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/30">
                    <Power size={16} /> Sair
                </button>
            </form>
        </div>
        <Dashboard />
      </div>
    );
  }

  // Se não estiver logado, renderiza o formulário de login
  return <LoginForm action={loginAction} error={params.error} />;
}


// O componente do formulário de login
function LoginForm({ action, error }: { action: (formData: FormData) => void; error?: string }) {
    return (
        <div className="min-h-screen bg-[#0F1222] flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <form action={action} className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
                    <div className="text-center">
                        <LogIn className="mx-auto w-10 h-10 text-[#00D1B2] mb-4"/>
                        <h2 className="text-2xl font-bold text-white">Acesso Restrito</h2>
                        <p className="text-[#AAB2C8] text-sm">Painel de Administrador</p>
                    </div>
                    {error && (
                        <div className="bg-red-500/20 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm text-center">
                            {error}
                        </div>
                    )}
                    <div>
                        <label htmlFor="password" className="sr-only">Senha</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-[#AAB2C8]/50 focus:outline-none focus:border-[#6C5CE7] transition-colors"
                            placeholder="Senha"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-3 px-8 py-3 rounded-2xl font-semibold transition-all duration-300 text-white bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] hover:scale-105"
                    >
                        Entrar
                    </button>
                </form>
            </div>
        </div>
    );
}