import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';

export async function POST(request: Request) {
  const { amount, email, name, surname } = await request.json();

  if (!amount || !email) {
    return NextResponse.json({ error: 'Dados insuficientes' }, { status: 400 });
  }

  const client = new MercadoPagoConfig({ 
    accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN! 
  });
  const payment = new Payment(client);

  try {
    const body = {
      transaction_amount: Number(amount),
      description: 'Acesso ao Resultado - Teste de QI Inovation',
      payment_method_id: 'pix',
      payer: {
        email: email,
        first_name: name,
        last_name: surname,
      },
      notification_url: 'https://seusite.com/api/webhook-mercadopago', // Opcional, para o futuro
    };

    const result = await payment.create({ body });

    if (!result.id || !result.point_of_interaction?.transaction_data) {
        throw new Error('Resposta inválida da API do Mercado Pago');
    }

    return NextResponse.json({
      paymentId: result.id,
      qrCode: result.point_of_interaction.transaction_data.qr_code,
      qrCodeBase64: result.point_of_interaction.transaction_data.qr_code_base64,
    });

  } catch (error) {
    console.error('Erro ao gerar pagamento PIX:', error);
    return NextResponse.json({ error: 'Falha ao gerar cobrança PIX' }, { status: 500 });
  }
}