import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServerClient';
import jwt from 'jsonwebtoken';
import { CATEGORIES } from '@/lib/types';

export async function GET() {
  // 1. Verificação de segurança (sem alterações)
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Sessão inválida ou expirada' }, { status: 401 });
  }

  // 2. Busca os dados no Supabase de forma simples
  try {
    // --- MUDANÇA PRINCIPAL AQUI: Simplificamos a consulta ---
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

    // 3. Formata os dados de forma segura, "desempacotando" os objetos
    const formattedData = results.map(row => {
      // Começa com os dados fáceis
      const newRow = {
        ID_do_Quiz: row.quiz_id,
        Data: new Date(row.created_at).toLocaleString('pt-BR'),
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
      const categoryScores = row.category_scores || {};
      Object.keys(CATEGORIES).forEach(key => {
        (newRow as any)[key] = categoryScores[key] || 0;
      });

      return newRow;
    });
    
    return NextResponse.json({ success: true, data: formattedData });

  } catch (error) {
    console.error('Erro ao buscar dados para o admin:', error);
    return NextResponse.json({ success: false, error: 'Erro ao ler dados do banco.' }, { status: 500 });
  }
}