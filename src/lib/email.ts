import { Resend } from 'resend';

// Cliente do Resend criado sob demanda para o `next build` não exigir RESEND_API_KEY
let client: Resend | undefined;

export function getResend(): Resend {
  if (!client) {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      throw new Error('RESEND_API_KEY não configurada nas variáveis de ambiente.');
    }
    client = new Resend(key);
  }
  return client;
}

type SendParams = Parameters<Resend['emails']['send']>[0];

// O Resend não lança exceção quando recusa o envio: devolve { error }.
// Este helper transforma esse caso em exceção, para ninguém registrar
// "e-mail enviado" quando não foi.
export async function sendEmail(params: SendParams): Promise<string | undefined> {
  const { data, error } = await getResend().emails.send(params);
  if (error) {
    throw new Error(`Resend recusou o envio: ${error.name ?? ''} ${error.message ?? ''}`.trim());
  }
  return data?.id;
}
