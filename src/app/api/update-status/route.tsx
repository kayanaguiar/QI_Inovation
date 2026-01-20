import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { Resend } from 'resend';
import { ResultadoEmail } from '@/emails/ResultadoEmail';
import { logger } from '@/lib/logger';
import jwt from 'jsonwebtoken';
import { CATEGORIES } from '@/lib/types';

interface Payload {
  quizId: string;
}

// Inicializa o Resend com a chave de API do seu .env
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  // 1. Verificação de autenticação do admin
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch {
    await logger.warn('UPDATE_STATUS_UNAUTHORIZED', { error: 'Tentativa de acesso não autorizado' });
    return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
  }

  // 2. Processa a requisição
  try {
    const data: Payload = await request.json();
    const { quizId } = data;

    if (!quizId) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não fornecido' }, { status: 400 });
    }

    // 1. Atualiza o status para 'PAGO' no banco de dados
    const { data: updatedData, error: updateError } = await supabaseServer
      .from('results')
      .update({ status: 'PAGO' })
      .eq('quiz_id', quizId)
      .select() // .select() faz com que o Supabase retorne os dados da linha atualizada
      .single();

    if (updateError) {
      console.error('Erro ao atualizar status no Supabase:', updateError);
      throw new Error('Falha ao atualizar o status do pagamento.');
    }

    if (!updatedData) {
      throw new Error('Não foi possível encontrar os dados atualizados após o update.');
    }

    // 2. Com os dados atualizados em mãos, preparamos e enviamos o e-mail
    const resultData = updatedData;
    const userEmail = resultData.user_info.email;
    const userName = resultData.user_info.name;
    const resultUrl = `https://qiinovation.com.br/resultado/${resultData.quiz_id}`;

    // Calcular área de destaque
    let highlightArea: string | undefined;
    try {
      let categoryScores = resultData.category_scores || {};
      if (typeof categoryScores === 'string') {
        categoryScores = JSON.parse(categoryScores);
      }
      let bestCategory = '';
      let bestScore = -1;
      Object.entries(categoryScores).forEach(([key, value]) => {
        const score = Number(value);
        if (score > bestScore) {
          bestScore = score;
          bestCategory = key;
        }
      });
      if (bestCategory && CATEGORIES[bestCategory as keyof typeof CATEGORIES]) {
        highlightArea = CATEGORIES[bestCategory as keyof typeof CATEGORIES];
      }
    } catch {
      // Se falhar, envia sem área de destaque
    }

    // Envia o e-mail
    await resend.emails.send({
      from: 'QI Inovation <resultados@qiinovation.com.br>',
      to: [userEmail],
      subject: `🧠 ${userName}, seu Resultado do Teste de QI Está Pronto!`,
      react: <ResultadoEmail
                userName={userName}
                qiScore={resultData.qi_estimated}
                resultUrl={resultUrl}
                highlightArea={highlightArea}
             />,
    });

    await logger.info('UPDATE_STATUS_SUCCESS', {
      quizId,
      status: 'PAGO',
      emailSent: true
    }, { email: userEmail });

    return NextResponse.json({ success: true, message: 'Status atualizado e e-mail enviado.' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro geral na API update-status:', error);
    await logger.error('UPDATE_STATUS_ERROR', { error: errorDetails });
    if (error instanceof Error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}