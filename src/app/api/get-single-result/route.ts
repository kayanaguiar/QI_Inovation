import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';

interface Payload {
  quizId: string;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();
    const { quizId } = data;

    if (!quizId) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não fornecido' }, { status: 400 });
    }

    // --- MUDANÇA AQUI: Adicionando 'question_ids' e 'answers' ao select ---
    const { data: resultData, error } = await supabaseServer
      .from('results')
      .select('*, question_ids, answers') // Pede as novas colunas
      .eq('quiz_id', quizId)
      .single();

    if (error) {
      console.error('Erro do Supabase:', error);
      return NextResponse.json({ success: false, error: 'Resultado não encontrado.' }, { status: 404 });
    }

    if (resultData.status !== 'PAGO') {
      return NextResponse.json({ success: false, error: 'Este resultado ainda não foi pago.' }, { status: 402 });
    }

    // Formata a resposta para o frontend
    const finalResult = {
      id: resultData.quiz_id,
      scoreRaw: resultData.score_raw,
      qiEstimated: resultData.qi_estimated,
      categoryScores: resultData.category_scores,
      finishedAt: resultData.created_at,
      userInfo: resultData.user_info,
      price: resultData.price,
      questionIds: resultData.question_ids, // Envia para o frontend
      answers: resultData.answers,           // Envia para o frontend
    };

    return NextResponse.json({ success: true, result: finalResult });

  } catch (error) {
    console.error('Erro geral na API get-single-result:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}