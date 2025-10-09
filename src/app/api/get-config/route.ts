import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const configPath = path.join(process.cwd(), 'data', 'config.json');

const defaultConfig = {
  price: 2.0,
  isPromoActive: false,
};

async function getConfig() {
  try {
    const fileContent = await fs.readFile(configPath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    // Se o arquivo não existir, cria com os valores padrão
    await fs.writeFile(configPath, JSON.stringify(defaultConfig, null, 2));
    return defaultConfig;
  }
}

export async function GET() {
  try {
    const config = await getConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('Falha ao ler a configuração:', error);
    return NextResponse.json({ error: 'Erro ao ler configuração do servidor.' }, { status: 500 });
  }
}