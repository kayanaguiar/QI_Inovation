import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { supabaseServer } from '@/lib/supabaseServerClient'; // Importamos o conector do Supabase

// Força a Vercel a sempre rodar esta função dinamicamente, evitando cache
export const dynamic = 'force-dynamic';

// Inicializa o cliente do Mercado Pago fora da função para reutilização
const client = new MercadoPagoConfig({ 
  accessToken: process.env.MERCADO_PAGO_ACCESS_TOKEN! 
});
const payment = new Payment(client);

// Função auxiliar para salvar logs no Supabase
async function saveLog(eventName: string, payload: object, email?: string) {
  try {
    await supabaseServer.from('logs').insert({
      event_name: eventName,
      payload: payload,
      related_email: email
    });
  } catch (error) {
    console.error("Falha ao salvar log no Supabase:", error);
  }
}

export async function POST(request: Request) {
  const { amount, email, name, surname } = await request.json();

  if (!amount || !email) {
    await saveLog('GENERATE_PIX_ERROR', { error: 'Dados insuficientes' }, email);
    return NextResponse.json({ error: 'Dados insuficientes' }, { status: 400 });
  }

  // Loga o início da tentativa de geração do PIX
  await saveLog('GENERATE_PIX_START', { amount, email }, email);

  try {
    const body = {
      transaction_amount: Number(amount),
      description: 'Acesso ao Resultado - Teste de QI Inovation',
      payment_method_id: 'pix',
      payer: {
        email: email,
        first_name: name || 'N/A',
        last_name: surname || 'N/A',
      },
      // Boa prática: definir uma expiração curta para o PIX (ex: 30 minutos)
      date_of_expiration: new Date(Date.now() + 30 * 60 * 1000).toISOString().replace('Z', '-03:00'),
    };

    const result = await payment.create({ body });

    if (!result.id || !result.point_of_interaction?.transaction_data) {
        throw new Error('Resposta inválida da API do Mercado Pago');
    }

    // Loga o sucesso da geração do PIX
    await saveLog('GENERATE_PIX_SUCCESS', { paymentId: result.id, amount }, email);

    return NextResponse.json({
      paymentId: result.id,
      qrCode: result.point_of_interaction.transaction_data.qr_code,
      qrCodeBase64: result.point_of_interaction.transaction_data.qr_code_base64,
    });

  } catch (error: unknown) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro detalhado ao gerar pagamento PIX:', error);
    
    // Loga o erro no Supabase antes de retornar a falha
    await saveLog('GENERATE_PIX_ERROR', { error: errorDetails, amount }, email);

    return NextResponse.json({ error: 'Falha ao gerar cobrança PIX' }, { status: 500 });
  }
}