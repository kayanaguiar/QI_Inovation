import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import jwt from 'jsonwebtoken';
import { CATEGORIES } from '@/lib/types';

export async function GET() {
  // 1. Verificação de segurança
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Sessão inválida ou expirada' }, { status: 401 });
  }

  // 2. Busca os dados no Supabase
  try {
    const categoryKeys = Object.keys(CATEGORIES);
    const selectString = `
      quiz_id, created_at, price, user_info, qi_estimated, score_raw, status,
      ${categoryKeys.map(key => `category_scores->>${key} as ${key}`).join(', ')}
    `;

    const { data: results, error } = await supabaseServer
      .from('results')
      .select(selectString)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    if (!results) {
        return NextResponse.json({ success: true, data: [] });
    }

    // 3. Formata os dados de forma segura
    const formattedData = results.map((row: any) => {
      // CORREÇÃO: Usando um tipo mais específico em vez de 'any'
      const newRow: Record<string, string | number> = {};

      newRow.ID_do_Quiz = row.quiz_id || '';
      newRow.Data = new Date(row.created_at).toLocaleString('pt-BR');
      newRow.Preco = Number(row.price || 0);
      newRow.Nome = row.user_info?.name || '';
      newRow.Sobrenome = row.user_info?.surname || '';
      newRow.Email = row.user_info?.email || '';
      newRow.Telefone = row.user_info?.phone || '';
      newRow.QI_Estimado = Number(row.qi_estimated || 0);
      newRow.Pontos_Acertos = Number(row.score_raw || 0);
      newRow.Status = row.status || 'PENDENTE';

      categoryKeys.forEach(key => {
        newRow[key] = Number(row[key] || 0);
      });

      return newRow;
    });
    
    return NextResponse.json({ success: true, data: formattedData });

  } catch (error) {
    console.error('Erro ao buscar dados para o admin:', error);
    return NextResponse.json({ success: false, error: 'Erro ao ler dados do banco.' }, { status: 500 });
  }
}