import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import jwt from 'jsonwebtoken';

interface Payload {
  token: string;
}

// Define a interface para o payload decodificado do token
interface TokenPayload {
  email: string;
  iat: number;
  exp: number;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();
    const { token } = data;

    if (!token) {
      return NextResponse.json({ success: false, error: 'Token não fornecido' }, { status: 400 });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('A chave secreta JWT não está configurada.');
    }

    // Valida o token. Se for inválido ou expirado, vai gerar um erro.
    const decoded = jwt.verify(token, jwtSecret) as TokenPayload;
    const userEmail = decoded.email;

    // Se o token for válido, busca os resultados no CSV
    const filePath = path.join(process.cwd(), 'data', 'results.csv');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const rows = fileContent.split('\n');

    const headerRow = rows.shift(); // Pega e remove o cabeçalho
    if (!headerRow) {
      return NextResponse.json({ success: true, results: [] });
    }
    const header = headerRow.split(',');

    const results = rows
      // Converte cada linha do CSV em um objeto
      .map(row => {
        if (row.trim() === '') return null;
        const values = row.split(',');
        return header.reduce((obj, col, index) => {
          obj[col.trim()] = values[index] ? values[index].trim() : '';
          return obj;
        }, {} as Record<string, string>);
      })
      // Filtra para pegar apenas os resultados do e-mail correto e que foram PAGOS
      .filter(result => result && result.Email === userEmail && result.Status === 'PAGO');

    return NextResponse.json({ success: true, results });

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ success: false, error: 'Token de acesso inválido ou expirado.' }, { status: 401 });
    }
    console.error('Erro ao buscar resultados:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}