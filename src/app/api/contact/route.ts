import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const toEmail = 'contato@qiinovation.com.br'; 
const fromEmail = 'contato@qiinovation.com.br'; 

export async function POST(request: Request) {
  try {
    const { name, email, message } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json({ success: false, error: 'Dados incompletos' }, { status: 400 });
    }
    
    // Envia o e-mail para você
    await resend.emails.send({
      from: `Formulário QI Inovation <${fromEmail}>`,
      to: [toEmail],
      subject: `Formulário de Contato de ${name}`,
      replyTo: email, // Faz com que o botão "Responder" vá para o e-mail do cliente
      html: `
        <p>Você recebeu uma nova mensagem do formulário de contato do site.</p>
        <p><strong>Nome:</strong> ${name}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <hr>
        <p><strong>Mensagem:</strong></p>
        <p>${message}</p>
      `,
    });

    return NextResponse.json({ success: true, message: 'E-mail enviado com sucesso.' });

  } catch (error) {
    console.error('Erro ao enviar e-mail de contato:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}