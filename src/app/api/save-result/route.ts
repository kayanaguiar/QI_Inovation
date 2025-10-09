import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

interface Payload {
  id: string;
  price: number; // Inclui a propriedade de preço
  userInfo: {
    name: string;
    surname: string;
    email: string;
    phone: string;
  };
  scoreRaw: number;
  qiEstimated: number;
  percentile: number;
  categoryScores: Record<string, number>;
  finishedAt: string;
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json();

    if (!data.userInfo || !data.userInfo.email || !data.id) {
      return NextResponse.json({ success: false, error: 'Dados incompletos' }, { status: 400 });
    }

    const { id, userInfo, qiEstimated, scoreRaw, finishedAt, categoryScores, price } = data;

    // Lógica correta para formatar a data no fuso horário local
    const date = new Date(finishedAt);
    const pad = (num: number) => String(num).padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    const finishedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    // Ordem correta das colunas na linha do CSV
    const csvRow = [
      id,
      finishedDate,
      price,
      userInfo.name,
      userInfo.surname,
      userInfo.email,
      userInfo.phone,
      qiEstimated,
      scoreRaw,
      ...Object.values(categoryScores),
      'PAGAMENTO_PENDENTE'
    ].join(',') + '\n';

    // Ordem correta das colunas no cabeçalho
    const csvHeader = 'ID_do_Quiz,Data,Preco,Nome,Sobrenome,Email,Telefone,QI_Estimado,Pontos_Acertos,' + Object.keys(categoryScores).join(',') + ',Status\n';

    const filePath = path.join(process.cwd(), 'data', 'results.csv');
    const dirPath = path.join(process.cwd(), 'data');

    try {
      await fs.access(dirPath);
    } catch {
      await fs.mkdir(dirPath, { recursive: true });
    }
    
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, csvHeader);
    }

    await fs.appendFile(filePath, csvRow);

    return NextResponse.json({ success: true, message: 'Dados salvos com status pendente.' });

  } catch (error) {
    console.error('Erro ao salvar os dados:', error);
    return NextResponse.json({ success: false, error: 'Erro interno do servidor.' }, { status: 500 });
  }
}