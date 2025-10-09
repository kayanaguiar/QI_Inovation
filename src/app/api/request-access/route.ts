import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

interface Payload {
  email: string;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();
    const { email } = data;

    if (!email) {
      return NextResponse.json({ success: false, error: 'E-mail não fornecido' }, { status: 400 });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('A chave secreta JWT não está configurada no .env.local');
    }

    // Cria um token seguro que expira em 15 minutos
    const token = jwt.sign({ email }, jwtSecret, { expiresIn: '15m' });

    // Monta a URL do link mágico
    // request.url pega a URL base do seu site (http://localhost:3000 ou seu domínio)
    const accessUrl = new URL('/resultados-da-conta', request.url);
    accessUrl.searchParams.set('token', token);

    // ========================================================================
    // ATENÇÃO: SIMULAÇÃO DO ENVIO DE E-MAIL
    // ========================================================================
    // Como pausamos a configuração do Resend, em vez de enviar o e-mail,
    // vamos retornar o link diretamente na resposta da API.
    // Isso é perfeito para podermos testar o fluxo completo.
    // No futuro, o código de envio de e-mail (Resend) entraria aqui,
    // e a resposta abaixo não conteria o 'magicLink'.
    // ========================================================================
    
    console.log(`Link Mágico Gerado (para testes): ${accessUrl.toString()}`);

    return NextResponse.json({ 
      success: true, 
      message: 'Link de acesso gerado.',
      magicLink: accessUrl.toString() // Retornado apenas para fins de desenvolvimento
    });

  } catch (error) {
    console.error('Erro ao gerar link de acesso:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}