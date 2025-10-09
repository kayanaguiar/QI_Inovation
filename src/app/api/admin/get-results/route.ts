import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import jwt from 'jsonwebtoken';

export async function GET() {
  // 1. Verifica se o usuário está autenticado como admin
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');

    if (!token) {
      return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
    }
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Sessão inválida ou expirada' }, { status: 401 });
  }

  // 2. Se autenticado, lê e processa o arquivo CSV
  try {
    const filePath = path.join(process.cwd(), 'data', 'results.csv');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const rows = fileContent.split('\n');

    const headerRow = rows.shift();
    if (!headerRow) {
      return NextResponse.json({ success: true, data: [] });
    }
    
    const header = headerRow.split(',').map(h => h.trim());
    
    const data = rows
      .filter(row => row.trim() !== '') // Ignora linhas em branco
      .map(row => {
        const values = row.split(',');
        return header.reduce((obj, col, index) => {
          obj[col] = values[index] ? values[index].trim() : '';
          return obj;
        }, {} as Record<string, string>);
      });

    return NextResponse.json({ success: true, data });

  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return NextResponse.json({ success: true, data: [] }); // Retorna array vazio se o arquivo não existir
    }
    console.error('Erro ao ler dados do admin:', error);
    return NextResponse.json({ success: false, error: 'Erro ao ler arquivo de dados.' }, { status: 500 });
  }
}