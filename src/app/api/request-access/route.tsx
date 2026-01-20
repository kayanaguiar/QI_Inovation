import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { Resend } from 'resend';
import { AcessoResultadosEmail } from '@/emails/AcessoResultadosEmail';
import { supabaseServer } from '@/lib/supabaseServerClient';
import { logger } from '@/lib/logger';

const resend = new Resend(process.env.RESEND_API_KEY);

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
        await logger.info('REQUEST_ACCESS_LINK_GENERATED', { returnLink: true }, { email });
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
        await logger.info('REQUEST_ACCESS_EMAIL_SENT', {}, { email });
      }
    } else {
      await logger.info('REQUEST_ACCESS_NO_RESULTS', {}, { email });
    }

    return NextResponse.json({
      success: true,
      message: 'Solicitação processada.',
    });

  } catch (error: unknown) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao gerar link de acesso:', error);
    await logger.error('REQUEST_ACCESS_ERROR', { error: errorDetails });
    if (error instanceof Error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}