import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient'; // Usamos o cliente de SERVIDOR, com poder de escrita
import jwt from 'jsonwebtoken';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  // 1. Verificação de segurança (sem alterações)
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch {
    await logger.warn('ADMIN_UPDATE_CONFIG_UNAUTHORIZED', { error: 'Acesso não autorizado' });
    return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
  }

  // 2. Atualiza a configuração no Supabase
  try {
    const { price, isPromoActive } = await request.json();

    if (typeof price !== 'number' || typeof isPromoActive !== 'boolean') {
        return NextResponse.json({ success: false, error: 'Dados inválidos.' }, { status: 400 });
    }

    // Prepara os dados com os nomes corretos das colunas do banco
    const dataToUpdate = {
      price: price,
      is_promo_active: isPromoActive,
    };
    
    // Atualiza a única linha (onde id = 1) na tabela 'config'
    const { error } = await supabaseServer
        .from('config')
        .update(dataToUpdate)
        .eq('id', 1);

    if (error) {
        throw error;
    }

    await logger.info('ADMIN_UPDATE_CONFIG_SUCCESS', { price, isPromoActive });
    return NextResponse.json({ success: true, message: 'Configurações salvas com sucesso.' });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Falha ao salvar a configuração no Supabase:', error);
    await logger.error('ADMIN_UPDATE_CONFIG_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Erro ao salvar configuração no servidor.' }, { status: 500 });
  }
}