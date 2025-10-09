import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import jwt from 'jsonwebtoken';

interface Payload {
  quizId: string;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();
    const { quizId } = data;

    if (!quizId) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não fornecido' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'data', 'results.csv');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const rows = fileContent.split('\n');

    const headerRow = rows.shift();
    if (!headerRow) {
      return NextResponse.json({ success: false, error: 'Arquivo de resultados vazio ou corrompido.' }, { status: 500 });
    }
    const header = headerRow.split(',').map(h => h.trim());
    const idIndex = header.findIndex(h => h.trim() === 'ID_do_Quiz');
    const statusIndex = header.findIndex(h => h.trim() === 'Status');

    if (idIndex === -1 || statusIndex === -1) {
      throw new Error('Cabeçalho do CSV inválido.');
    }

    let foundResult: Record<string, string> | null = null;

    for (const row of rows) {
      if (row.trim() === '') continue;
      const columns = row.split(',');
      if (columns[idIndex] && columns[idIndex].trim() === quizId) {
        if (columns[statusIndex] && columns[statusIndex].trim() === 'PAGO') {
          foundResult = header.reduce((obj, col, index) => {
            obj[col.trim()] = columns[index] ? columns[index].trim() : '';
            return obj;
          }, {} as Record<string, string>);
        } else {
          return NextResponse.json({ success: false, error: 'Este resultado ainda não foi pago.' }, { status: 402 });
        }
        break;
      }
    }

    if (foundResult) {
      const categoryScores: Record<string, number> = {};
      
      // --- A CORREÇÃO ESTÁ AQUI ---
      // Adicionamos 'Preco' à lista de colunas que NÃO são categorias do quiz,
      // para que a API saiba como ler o arquivo corretamente.
      const nonCategoryColumns = ['ID_do_Quiz', 'Data', 'Preco', 'Nome', 'Sobrenome', 'Email', 'Telefone', 'QI_Estimado', 'Pontos_Acertos', 'Status'];

      Object.keys(foundResult).forEach(key => {
        if (!nonCategoryColumns.includes(key)) {
          // Garante que a chave existe antes de tentar converter para número
          if (foundResult && typeof foundResult[key] !== 'undefined') {
            categoryScores[key] = Number(foundResult[key]);
          }
        }
      });

      const finalResult = {
        id: foundResult.ID_do_Quiz,
        scoreRaw: Number(foundResult.Pontos_Acertos),
        qiEstimated: Number(foundResult.QI_Estimado),
        categoryScores,
        finishedAt: foundResult.Data,
        userInfo: {
          name: foundResult.Nome,
          surname: foundResult.Sobrenome,
          email: foundResult.Email
        },
        price: Number(foundResult.Preco) // Também passamos o preço para o frontend
      };

      return NextResponse.json({ success: true, result: finalResult });
    } else {
      return NextResponse.json({ success: false, error: 'Resultado não encontrado.' }, { status: 404 });
    }

  } catch (error) {
    console.error('Erro ao buscar resultado individual:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}