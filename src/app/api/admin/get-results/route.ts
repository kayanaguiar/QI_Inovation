import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import jwt from 'jsonwebtoken';
import { CATEGORIES } from '@/lib/types';
import { logger } from '@/lib/logger';

export async function GET() {
  // 1. Verificação de segurança (sem alterações)
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch {
    await logger.warn('ADMIN_GET_RESULTS_UNAUTHORIZED', { error: 'Sessão inválida ou expirada' });
    return NextResponse.json({ success: false, error: 'Sessão inválida ou expirada' }, { status: 401 });
  }

  // 2. Busca os dados no Supabase
  try {
    // A consulta foi simplificada para ser mais confiável
    const { data: results, error } = await supabaseServer
      .from('results')
      .select('*') // Pega todas as colunas como elas são
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    if (!results) {
        return NextResponse.json({ success: true, data: [] });
    }

    // --- A CORREÇÃO ESTÁ AQUI ---
    // 3. Formata os dados de forma segura, garantindo a extração das categorias

    const formattedData = results.map(row => {
      // Começa com os dados fáceis
      const newRow = {
        ID_do_Quiz: row.quiz_id,
        Data: new Date(row.created_at).toLocaleString('pt-BR'),
        Data_ISO: row.created_at, // Data em formato ISO para cálculos
        Preco: row.price,
        Nome: row.user_info?.name || '',
        Sobrenome: row.user_info?.surname || '',
        Email: row.user_info?.email || '',
        Telefone: row.user_info?.phone || '',
        QI_Estimado: row.qi_estimated,
        Pontos_Acertos: row.score_raw,
        Status: row.status,
      };

      // Pega as pontuações de dentro do objeto 'category_scores' e as adiciona
      // Faz parse se vier como string do banco
      let categoryScores = row.category_scores || {};
      if (typeof categoryScores === 'string') {
        try {
          categoryScores = JSON.parse(categoryScores);
        } catch {
          categoryScores = {};
        }
      }
      // Formata com nomes em português e adiciona "%"
      const categoryData: Record<string, string> = {};
      Object.entries(CATEGORIES).forEach(([key, label]) => {
        const value = categoryScores[key] ?? 0;
        categoryData[`${label} (%)`] = `${value}%`;
      });

      // Junta os dados base com os dados das categorias
      return {
        ...newRow,
        ...categoryData
      };
    });

    await logger.info('ADMIN_GET_RESULTS_SUCCESS', { resultCount: results.length });
    return NextResponse.json({ success: true, data: formattedData });

  } catch (error) {
    const errorDetails = error instanceof Error ? error.message : String(error);
    console.error('Erro ao buscar dados para o admin:', error);
    await logger.error('ADMIN_GET_RESULTS_ERROR', { error: errorDetails });
    return NextResponse.json({ success: false, error: 'Erro ao ler dados do banco.' }, { status: 500 });
  }
}