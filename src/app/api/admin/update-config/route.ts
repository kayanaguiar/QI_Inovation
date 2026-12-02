import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isValidAdminToken, ADMIN_COOKIE } from '@/lib/auth';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  // 1. Verificação de segurança (sem alterações)
  try {
    const cookieStore = await cookies();
    if (!isValidAdminToken(cookieStore.get(ADMIN_COOKIE)?.value)) throw new Error('Não autorizado');
  } catch {
    await logger.warn('ADMIN_UPDATE_CONFIG_UNAUTHORIZED', { error: 'Acesso não autorizado' });
    return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
  }

  // 2. Atualiza a configuração no banco
  try {
    const { price, isPromoActive } = await request.json();

    if (typeof price !== 'number' || typeof isPromoActive !== 'boolean') {
        return NextResponse.json({ success: false, error: 'Dados inválidos.' }, { status: 400 });
    }

    // Preço zero ou negativo impediria gerar o PIX; centavos com no máximo 2 casas
    // (com tolerância: em ponto flutuante, 4.90 * 100 = 490.00000000000006)
    const cents = price * 100;
    if (!Number.isFinite(price) || price < 0.01 || price > 10000 || Math.abs(cents - Math.round(cents)) > 1e-6) {
        return NextResponse.json(
          { success: false, error: 'Preço inválido. Use um valor entre R$ 0,01 e R$ 10.000,00, com até 2 casas decimais.' },
          { status: 400 }
        );
    }

    // Atualiza (ou cria) a única linha (id = 1) da tabela 'config'
    await db()`
      INSERT INTO config (id, price, is_promo_active)
      VALUES (1, ${price}, ${isPromoActive})
      ON CONFLICT (id) DO UPDATE
        SET price = EXCLUDED.price, is_promo_active = EXCLUDED.is_promo_active
    `;

    await logger.info('ADMIN_UPDATE_CONFIG_SUCCESS', { price, isPromoActive });
    return NextResponse.json({ success: true, message: 'Configurações salvas com sucesso.' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Falha ao salvar a configuração no banco:', error);
    await logger.error('ADMIN_UPDATE_CONFIG_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Erro ao salvar configuração no servidor.' }, { status: 500 });
  }
}