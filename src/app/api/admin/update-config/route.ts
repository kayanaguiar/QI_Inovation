import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import jwt from 'jsonwebtoken';

const configPath = path.join(process.cwd(), 'data', 'config.json');

export async function POST(request: Request) {
  // 1. Verifica se o usuário é admin
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session');
    if (!token) throw new Error('Não autorizado');
    jwt.verify(token.value, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Acesso não autorizado' }, { status: 401 });
  }

  // 2. Se for admin, atualiza o arquivo de configuração
  try {
    const { price, isPromoActive } = await request.json();

    // Validação básica dos dados recebidos
    if (typeof price !== 'number' || typeof isPromoActive !== 'boolean') {
        return NextResponse.json({ success: false, error: 'Dados inválidos.' }, { status: 400 });
    }

    const newConfig = {
      price: price,
      isPromoActive: isPromoActive,
    };
    
    // Escreve a nova configuração no arquivo, substituindo a antiga
    await fs.writeFile(configPath, JSON.stringify(newConfig, null, 2));

    return NextResponse.json({ success: true, message: 'Configurações salvas com sucesso.' });

  } catch (error) {
    console.error('Falha ao salvar a configuração:', error);
    return NextResponse.json({ success: false, error: 'Erro ao salvar configuração no servidor.' }, { status: 500 });
  }
}