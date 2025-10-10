import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';

// Atualizando a interface para incluir os novos campos
interface Payload {
  id: string;
  price: number;
  userInfo: { name: string; surname: string; email: string; phone: string; };
  scoreRaw: number;
  qiEstimated: number;
  categoryScores: Record<string, number>;
  questionIds: string[]; // Novo campo
  answers: (number | null)[]; // Novo campo
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();

    if (!data.userInfo || !data.userInfo.email || !data.id) {
      return NextResponse.json({ success: false, error: 'Dados incompletos' }, { status: 400 });
    }

    // Preparando o objeto para o Supabase, incluindo os novos campos
    const dataToInsert = {
      quiz_id: data.id,
      price: data.price,
      user_info: data.userInfo,
      qi_estimated: data.qiEstimated,
      score_raw: data.scoreRaw,
      category_scores: data.categoryScores,
      question_ids: data.questionIds, // Novo campo
      answers: data.answers,         // Novo campo
    };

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