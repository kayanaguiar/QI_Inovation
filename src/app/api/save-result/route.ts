import { NextResponse } from 'next/server';
// MUDANÇA: Importando o nosso novo conector do servidor
import { supabaseServer } from '@/lib/supabaseServerClient';

interface Payload {
  id: string;
  price: number;
  userInfo: { name: string; surname: string; email: string; phone: string; };
  scoreRaw: number;
  qiEstimated: number;
  categoryScores: Record<string, number>;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();

    if (!data.userInfo || !data.userInfo.email || !data.id) {
      return NextResponse.json({ success: false, error: 'Dados incompletos' }, { status: 400 });
    }

    const dataToInsert = {
      quiz_id: data.id,
      price: data.price,
      user_info: data.userInfo,
      qi_estimated: data.qiEstimated,
      score_raw: data.scoreRaw,
      category_scores: data.categoryScores,
    };

    // MUDANÇA: Usando o 'supabaseServer' em vez do 'supabase' normal
    const { error } = await supabaseServer
      .from('results')
      .insert([dataToInsert]);

    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, message: 'Dados salvos no Supabase com sucesso.' });

  } catch (error) {
    console.error('Erro ao salvar os dados no Supabase:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}