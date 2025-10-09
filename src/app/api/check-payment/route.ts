import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';

export async function POST(request: Request) {
  const { paymentId } = await request.json();

  if (!paymentId) {
    return NextResponse.json({ error: 'ID do pagamento não fornecido' }, { status: 400 });
  }

  const client = new MercadoPagoConfig({ 
    accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN! 
  });
  const payment = new Payment(client);

  try {
    const paymentDetails = await payment.get({ id: paymentId });

    return NextResponse.json({
      status: paymentDetails.status,
    });

  } catch (error) {
    console.error('Erro ao verificar status do pagamento:', error);
    return NextResponse.json({ error: 'Falha ao verificar pagamento' }, { status: 500 });
  }
}