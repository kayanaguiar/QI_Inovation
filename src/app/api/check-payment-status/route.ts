import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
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
