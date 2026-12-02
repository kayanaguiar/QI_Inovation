import { Metadata } from 'next';
import ResultadoClient from './ResultadoClient';
import { db } from '@/lib/db';
import { getBaseUrl } from '@/lib/site';
import { getPercentile } from '@/lib/quiz-data';

interface PageProps {
  params: Promise<{ quizId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { quizId } = await params;
  const BASE_URL = getBaseUrl();

  try {
    // Lê direto do banco (antes chamava a própria API pela internet e caía no rate limit)
    const [row] = await db()`
      SELECT qi_estimated, score_raw, user_info ->> 'name' AS name
      FROM results WHERE quiz_id = ${quizId} AND status = 'PAGO'
    `;

    if (!row) {
      throw new Error('Resultado não encontrado');
    }

    const qiEstimated = row.qi_estimated;
    const percentile = getPercentile(row.score_raw);
    const name = row.name || 'Participante';

    const ogImageUrl = `${BASE_URL}/api/og-image?qi=${qiEstimated}&percentile=${percentile}&name=${encodeURIComponent(name)}`;

    return {
      title: `Meu QI é ${qiEstimated}! | QI Inovation`,
      description: `Fiz o teste no QI Inovation e me saí melhor que ${percentile}% das pessoas!`,
      openGraph: {
        title: `Meu QI é ${qiEstimated}!`,
        description: `Fiz o teste no QI Inovation e me saí melhor que ${percentile}% das pessoas!`,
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
        description: `Fiz o teste no QI Inovation e me saí melhor que ${percentile}% das pessoas!`,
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
