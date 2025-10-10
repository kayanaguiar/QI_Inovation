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

    // Busca na tabela 'results' pela linha que tem o 'quiz_id' correspondente
    const { data: resultData, error } = await supabaseServer
      .from('results')
      .select()
      .eq('quiz_id', quizId)
      .single(); // .single() garante que estamos pegando apenas um resultado

    if (error) {
      // Se o Supabase retornar um erro (ex: resultado não encontrado), nós o repassamos
      console.error('Erro do Supabase:', error);
      return NextResponse.json({ success: false, error: 'Resultado não encontrado.' }, { status: 404 });
    }

    // Verifica se o resultado encontrado está de fato pago
    if (resultData.status !== 'PAGO') {
      return NextResponse.json({ success: false, error: 'Este resultado ainda não foi pago.' }, { status: 402 });
    }

    // Formata a resposta para corresponder ao que o frontend espera
    const finalResult = {
      id: resultData.quiz_id,
      scoreRaw: resultData.score_raw,
      qiEstimated: resultData.qi_estimated,
      categoryScores: resultData.category_scores,
      finishedAt: resultData.created_at,
      userInfo: resultData.user_info,
      price: resultData.price,
    };

    return NextResponse.json({ success: true, result: finalResult });

  } catch (error) {
    console.error('Erro geral na API get-single-result:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}