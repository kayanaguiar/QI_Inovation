import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { Resend } from 'resend';
import { AcessoResultadosEmail } from '@/emails/AcessoResultadosEmail';
import { supabaseServer } from '@/lib/supabaseServerClient'; // Importa o conector do Supabase

const resend = new Resend(process.env.RESEND_API_KEY);

interface Payload {
  email: string;
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, error: 'E-mail não fornecido' }, { status: 400 });
    }

    // --- MUDANÇA PRINCIPAL AQUI ---
    // 1. Verifica se existem resultados pagos para o e-mail fornecido
    const { data: results, error: dbError } = await supabaseServer
      .from('results')
      .select('quiz_id') // Pede qualquer coluna, só para saber se existe
      .eq('user_info->>email', email)
      .eq('status', 'PAGO')
      .limit(1); // Só precisamos saber se existe pelo menos 1

    if (dbError) {
      throw dbError; // Joga o erro para o catch principal
    }

    // 2. Se houver resultados (o array não estiver vazio), envia o e-mail
    if (results && results.length > 0) {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) throw new Error('A chave secreta JWT não está configurada.');

      const token = jwt.sign({ email }, jwtSecret, { expiresIn: '15m' });
      const accessUrl = new URL('/resultados-da-conta', request.url);
      accessUrl.searchParams.set('token', token);

      await resend.emails.send({
        from: 'QI Inovation <acesso@qiinovation.com.br>', // SUBSTITUA PELO SEU DOMÍNIO
        to: [email],
        subject: 'Seu Link de Acesso aos Resultados - QI Inovation',
        react: <AcessoResultadosEmail accessUrl={accessUrl.toString()} />,
      });
    }
    // Se não houver resultados, a função simplesmente termina aqui, sem enviar e-mail.

    // 3. Retorna uma mensagem de sucesso genérica em ambos os casos
    return NextResponse.json({ 
      success: true, 
      message: 'Solicitação processada.',
    });

  } catch (error: unknown) {
    console.error('Erro ao gerar link de acesso:', error);
    if (error instanceof Error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}