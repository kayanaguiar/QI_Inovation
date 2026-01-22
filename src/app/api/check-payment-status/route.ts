import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { logger } from '@/lib/logger';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';

export const dynamic = 'force-dynamic';

// Rate limit: 20 requisições por minuto por IP (polling frequente mas limitado)
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 20,
};

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`check-payment:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    await logger.warn('CHECK_PAYMENT_RATE_LIMITED', { ip: clientIP });
    return NextResponse.json(
      { paid: false, error: 'Muitas requisições. Aguarde um momento.' },
      { status: 429 }
    );
  }

  try {
    const { quizId } = await request.json();

    if (!quizId) {
      return NextResponse.json({ paid: false });
    }

    const { data, error } = await supabaseServer
      .from('results')
      .select('status')
      .eq('quiz_id', quizId)
      .single();

    if (error || !data) {
      return NextResponse.json({ paid: false });
    }

    const isPaid = data.status === 'PAGO';
    if (isPaid) {
      await logger.info('CHECK_PAYMENT_STATUS_PAID', { quizId });
    }

    return NextResponse.json({ paid: isPaid });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    await logger.error('CHECK_PAYMENT_STATUS_ERROR', { error: errorDetails });
    return NextResponse.json({ paid: false });
  }
}
