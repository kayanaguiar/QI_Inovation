import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { Resend } from 'resend';
import { AcessoResultadosEmail } from '@/emails/AcessoResultadosEmail';
import { supabaseServer } from '@/lib/supabaseServerClient';

const resend = new Resend(process.env.RESEND_API_KEY);

interface Payload {
  email: string;
  // Novo sinalizador opcional
  returnLink?: boolean; 
}

export async function POST(request: Request) {
  try {
    const { email, returnLink = false } = await request.json();

    if (!email) {
      return NextResponse.json({ success: false, error: 'E-mail não fornecido' }, { status: 400 });
    }

    const { data: results, error: dbError } = await supabaseServer
      .from('results')
      .select('quiz_id')
      .eq('user_info->>email', email)
      .eq('status', 'PAGO')
      .limit(1);

    if (dbError) throw dbError;

    if (results && results.length > 0) {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) throw new Error('A chave secreta JWT não está configurada.');

      const token = jwt.sign({ email }, jwtSecret, { expiresIn: '15m' });
      const accessUrl = new URL('/resultados-da-conta', request.url);
      accessUrl.searchParams.set('token', token);

      // --- MUDANÇA PRINCIPAL AQUI ---
      if (returnLink) {
        // Se o sinalizador for 'true', apenas retorna o link
        return NextResponse.json({ 
          success: true, 
          message: 'Link de acesso gerado.',
          magicLink: accessUrl.toString(),
        });
      } else {
        // Senão, envia o e-mail (comportamento padrão)
        await resend.emails.send({
          from: 'QI Inovation <acesso@qiinovation.com.br>',
          to: [email],
          subject: 'Seu Link de Acesso aos Resultados - QI Inovation',
          react: <AcessoResultadosEmail accessUrl={accessUrl.toString()} />,
        });
      }
    }
    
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