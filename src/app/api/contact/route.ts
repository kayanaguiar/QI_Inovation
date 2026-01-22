import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { checkRateLimit, getClientIP } from '@/lib/rate-limiter';

const resend = new Resend(process.env.RESEND_API_KEY);

// Rate limit: 3 requisições por minuto por IP (previne spam)
const RATE_LIMIT_OPTIONS = {
  windowMs: 60 * 1000,
  maxRequests: 3,
};
const toEmail = 'contato@qiinovation.com.br'; 
const fromEmail = 'contato@qiinovation.com.br'; 

// Validação de email
function isValidEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
}

// Sanitização de HTML para evitar injeção
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function POST(request: Request) {
  // Verificar rate limit
  const clientIP = getClientIP(request);
  const rateLimitResult = checkRateLimit(`contact:${clientIP}`, RATE_LIMIT_OPTIONS);

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { success: false, error: 'Muitas requisições. Aguarde um momento antes de enviar outra mensagem.' },
      { status: 429 }
    );
  }

  try {
    const { name, email, message } = await request.json();

    if (!name || name.trim().length < 2) {
      return NextResponse.json({ success: false, error: 'Por favor, informe seu nome.' }, { status: 400 });
    }

    if (!email) {
      return NextResponse.json({ success: false, error: 'Por favor, informe seu e-mail.' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ success: false, error: 'E-mail inválido. Exemplo: nome@email.com' }, { status: 400 });
    }

    if (!message || message.trim().length < 10) {
      return NextResponse.json({ success: false, error: 'A mensagem precisa ter pelo menos 10 caracteres.' }, { status: 400 });
    }
    
    // Envia o e-mail para você
    await resend.emails.send({
      from: `Formulário QI Inovation <${fromEmail}>`,
      to: [toEmail],
      subject: `Formulário de Contato de ${name}`,
      replyTo: email, // Faz com que o botão "Responder" vá para o e-mail do cliente
      html: `
        <p>Você recebeu uma nova mensagem do formulário de contato do site.</p>
        <p><strong>Nome:</strong> ${escapeHtml(name)}</p>
        <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
        <hr>
        <p><strong>Mensagem:</strong></p>
        <p>${escapeHtml(message)}</p>
      `,
    });

    return NextResponse.json({ success: true, message: 'E-mail enviado com sucesso.' });

  } catch (error) {
    console.error('Erro ao enviar e-mail de contato:', error);
    return NextResponse.json({ success: false, error: 'Não foi possível enviar sua mensagem. Tente novamente em alguns minutos.' }, { status: 500 });
  }
}