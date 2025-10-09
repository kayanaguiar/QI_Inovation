import { cookies } from 'next/headers';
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

    const headerRow = rows[0];
    const header = headerRow.split(',').map(h => h.trim());
    const idIndex = header.findIndex(h => h.trim() === 'ID_do_Quiz');
    const statusIndex = header.findIndex(h => h.trim() === 'Status');
    const emailIndex = header.findIndex(h => h.trim() === 'Email');

    if (idIndex === -1 || statusIndex === -1 || emailIndex === -1) {
      throw new Error('Cabeçalho do CSV inválido ou não encontrado.');
    }

    let userFound = false;
    let userEmail = '';
    
    // CORREÇÃO: 'let' trocado para 'const', pois a variável não é reatribuída.
    const updatedRows = rows.map(row => {
      if (row.trim() === '') return row;
      const columns = row.split(',');
      if (columns[idIndex] && columns[idIndex].trim() === quizId) {
        columns[statusIndex] = 'PAGO';
        userFound = true;
        userEmail = columns[emailIndex].trim();
        return columns.join(',');
      }
      return row;
    });

    if (!userFound) {
      return NextResponse.json({ success: false, error: 'ID do Quiz não encontrado no registro.' }, { status: 404 });
    }

    const updatedContent = updatedRows.join('\n');
    await fs.writeFile(filePath, updatedContent);
    
     // ========================================================================
    // TODO: LÓGICA DE ENVIO DE E-MAIL (A SER IMPLEMENTADA NO FUTURO)
    // ========================================================================
    // Quando você tiver o domínio e a conta no Resend, o código entrará aqui.
    // Ele usará a variável 'userEmail' e os dados do quiz para enviar o relatório.
    // Exemplo:
    //
    // import { Resend } from 'resend';
    // const resend = new Resend(process.env.RESEND_API_KEY);
    //
    // await resend.emails.send({
    //   from: 'Resultados <nao-responda@seu-dominio.com>',
    //   to: userEmail,
    //   subject: 'Seu resultado do Teste de QI!',
    //   html: '<h1>Seu QI é: ...</h1>' // Aqui construiremos um e-mail bonito
    // });
    // ========================================================================
    
    return NextResponse.json({ success: true, message: 'Status atualizado para PAGO.' });

  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
       return NextResponse.json({ success: false, error: 'Arquivo de registros não encontrado.' }, { status: 404 });
    }
    
    console.error('Erro ao atualizar status:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}