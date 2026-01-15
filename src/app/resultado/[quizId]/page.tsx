import { Metadata } from 'next';
import ResultadoClient from './ResultadoClient';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://qiinovation.com.br';

interface PageProps {
  params: Promise<{ quizId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { quizId } = await params;

  try {
    // Busca os dados do resultado
    const response = await fetch(`${BASE_URL}/api/get-single-result`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quizId }),
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Resultado não encontrado');
    }

    const data = await response.json();

    if (!data.success || !data.result) {
      throw new Error('Resultado inválido');
    }

    const { qiEstimated, percentile, userInfo } = data.result;
    const name = userInfo?.name || 'Participante';

    const ogImageUrl = `${BASE_URL}/api/og-image?qi=${qiEstimated}&percentile=${percentile}&name=${encodeURIComponent(name)}`;

    return {
      title: `Meu QI é ${qiEstimated}! | QI Inovation`,
      description: `Fiz o teste no QI Inovation e estou no top ${percentile}% da população!`,
      openGraph: {
        title: `Meu QI é ${qiEstimated}!`,
        description: `Fiz o teste no QI Inovation e estou no top ${percentile}% da população!`,
        url: `${BASE_URL}/resultado/${quizId}`,
        siteName: 'QI Inovation',
        images: [
          {
            url: ogImageUrl,
            width: 1200,
            height: 630,
            alt: `Resultado do teste de QI: ${qiEstimated}`,
          },
        ],
        locale: 'pt_BR',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `Meu QI é ${qiEstimated}!`,
        description: `Fiz o teste no QI Inovation e estou no top ${percentile}% da população!`,
        images: [ogImageUrl],
      },
    };
  } catch {
    // Fallback para metadados genéricos se houver erro
    return {
      title: 'Resultado do Teste | QI Inovation',
      description: 'Veja seu resultado do teste de QI no QI Inovation.',
      openGraph: {
        title: 'Resultado do Teste | QI Inovation',
        description: 'Veja seu resultado do teste de QI no QI Inovation.',
        siteName: 'QI Inovation',
      },
    };
  }
}

export default function ResultadoPage() {
  return <ResultadoClient />;
}
