import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';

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

    return NextResponse.json({ paid: data.status === 'PAGO' });

  } catch {
    return NextResponse.json({ paid: false });
  }
}
