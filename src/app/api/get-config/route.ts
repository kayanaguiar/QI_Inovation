import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

// --- A CORREÇÃO ESTÁ AQUI ---
// Esta linha força a API a ser sempre dinâmica e nunca usar cache.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('config')
      .select('price, is_promo_active')
      .eq('id', 1)
      .single();

    if (error) {
      throw error;
    }

    // Renomeia 'is_promo_active' para 'isPromoActive' para o frontend
    const config = {
      price: data.price,
      isPromoActive: data.is_promo_active
    };

    return NextResponse.json(config);
  } catch (error) {
    console.error('Falha ao ler a configuração do Supabase:', error);
    // Retorna uma configuração padrão em caso de erro
    const defaultConfig = { price: 2.0, isPromoActive: false };
    return NextResponse.json(defaultConfig);
  }
}