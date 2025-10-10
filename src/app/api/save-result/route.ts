import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient'; // Importa nosso novo conector

// A interface Payload continua a mesma
interface Payload {
  id: string; // Este será nosso 'quiz_id'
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

    // Prepara o objeto para ser inserido no banco de dados,
    // alinhando os nomes das propriedades com as colunas que criamos
    const dataToInsert = {
      quiz_id: data.id,
      price: data.price,
      user_info: data.userInfo, // Salva o objeto JSON diretamente
      qi_estimated: data.qiEstimated,
      score_raw: data.scoreRaw,
      category_scores: data.categoryScores, // Salva o objeto JSON diretamente
      // A coluna 'status' já terá o valor padrão 'PAGAMENTO_PENDENTE'
    };

    // Insere os dados na tabela 'results' do Supabase
    const { error } = await supabase
      .from('results')
      .insert([dataToInsert]);

    // Se houver um erro na inserção, o Supabase nos informará
    if (error) {
      throw error;
    }

    return NextResponse.json({ success: true, message: 'Dados salvos no Supabase com sucesso.' });

  } catch (error) {
    console.error('Erro ao salvar os dados no Supabase:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}