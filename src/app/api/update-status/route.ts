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

    // Procura na tabela 'results' e atualiza a linha que corresponde ao 'quiz_id'
    const { error } = await supabaseServer
      .from('results')
      .update({ status: 'PAGO' }) // Define o novo valor da coluna 'status'
      .eq('quiz_id', quizId);    // Onde a coluna 'quiz_id' for igual ao ID recebido

    if (error) {
      // Se o Supabase retornar um erro, nós o registramos e informamos
      console.error('Erro ao atualizar status no Supabase:', error);
      throw new Error('Falha ao atualizar o status do pagamento no banco de dados.');
    }

    // TODO: LÓGICA DE ENVIO DE E-MAIL (A SER IMPLEMENTADA NO FUTURO)
    // ========================================================================
    // Quando você tiver o domínio e a conta no Resend, o código entrará aqui.
    // Ele usará a variável 'userEmail' e os dados do quiz para enviar o relatório.
    // Exemplo:
    //
    // import { Resend } from 'resend';
    // const resend = new Resend(process.env.RESEND_API_KEY);
    //
    // await resend.emails.send({
    //   from: 'Resultados <nao-responda@seu-dominio.com>',
    //   to: userEmail,
    //   subject: 'Seu resultado do Teste de QI!',
    //   html: '<h1>Seu QI é: ...</h1>' // Aqui construiremos um e-mail bonito
    // });
    // ========================================================================

    return NextResponse.json({ success: true, message: 'Status atualizado para PAGO.' });

  } catch (error) {
    console.error('Erro geral na API update-status:', error);
    if (error instanceof Error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}