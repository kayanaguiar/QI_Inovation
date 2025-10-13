import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

// --- A CORREÇÃO ESTÁ AQUI ---
// Esta linha força a API a ser sempre dinâmica, desativando o cache da Vercel.
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Busca a única linha (onde id = 1) da nossa tabela 'config'
    const { data, error } = await supabase
      .from('config')
      .select('price, is_promo_active')
      .eq('id', 1)
      .single(); // .single() garante que pegamos apenas um objeto, não um array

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
    // Retorna uma configuração padrão em caso de erro para não quebrar o site
    const defaultConfig = { price: 2.0, isPromoActive: false };
    return NextResponse.json(defaultConfig);
  }
}