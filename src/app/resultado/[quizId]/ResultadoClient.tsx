"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Brain, Share2, RotateCcw, Trophy, Target, Lightbulb, ArrowLeft, AlertTriangle, BookOpen, List, X, Copy, MessageCircle  } from 'lucide-react';
import Link from 'next/link';

import { GaugeResult } from '@/components/GaugeResult';
import RadarChart from '@/components/RadarChart';
import { CATEGORIES, Question } from '@/lib/types';
import { getPercentile, QUIZ_QUESTIONS } from '@/lib/quiz-data';
import { QuestionReview } from '@/components/QuestionReview';

interface FullQuizResults {
  id: string;
  scoreRaw: number;
  qiEstimated: number;
  percentile: number;
  categoryScores: Record<string, number>;
  finishedAt: string;
  questionIds: string[];
  answers: (number | null)[];
  userInfo: { name: string; email: string; };
}

// Declaração global do fbq para TypeScript
declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export default function ResultadoClient() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const quizId = params.quizId as string;

  const [results, setResults] = useState<FullQuizResults | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [isNavigating, setIsNavigating] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [storyImageFile, setStoryImageFile] = useState<File | null>(null);
  const [isLoadingStoryImage, setIsLoadingStoryImage] = useState(false);

  // Ref para evitar chamadas duplicadas (React Strict Mode)
  const isFetchingRef = useRef(false);
  const purchaseTrackedRef = useRef(false);

  // Dispara evento de Purchase no Facebook Pixel quando vem de uma compra
  useEffect(() => {
    const isCompra = searchParams.get('compra') === 'true';

    if (isCompra && !purchaseTrackedRef.current && typeof window.fbq === 'function') {
      purchaseTrackedRef.current = true;
      window.fbq('track', 'Purchase', {
        currency: 'BRL',
        value: 0, // Valor será preenchido se necessário
      });
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchResult = async () => {
      // Evitar chamadas duplicadas
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      setStatus('loading');
      if (!quizId) {
        setStatus('error');
        setErrorMessage('ID do resultado não encontrado na URL.');
        isFetchingRef.current = false;
        return;
      }
      try {
        const response = await fetch('/api/get-single-result', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizId }),
          cache: 'no-store',
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Não foi possível carregar o resultado.');
        }
        const percentile = getPercentile(data.result.scoreRaw);
        setResults({ ...data.result, percentile });
        setStatus('success');
      } catch (error: unknown) {
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Ocorreu um erro desconhecido');
        }
        setStatus('error');
      } finally {
        isFetchingRef.current = false;
      }
    };
    fetchResult();
  }, [quizId]);

  const questionsInOrder = results?.questionIds.map(id =>
    QUIZ_QUESTIONS.find(q => q.id === id)
  ).filter((q): q is Question => q !== undefined);

  const getPersonalizedInsight = (qiScore: number, categoryScores: Record<string, number>) => {
    let bestCategory = '';
    let bestScore = -1;
    Object.entries(categoryScores).forEach(([cat, score]) => {
      if (score > bestScore) {
        bestScore = score;
        bestCategory = cat;
      }
    });
    const categoryName = CATEGORIES[bestCategory as keyof typeof CATEGORIES] || 'uma das áreas';
    if (qiScore >= 130) return `Excelente! Você demonstrou habilidades cognitivas muito superiores, especialmente em ${categoryName}. Continue desafiando-se com problemas complexos.`;
    if (qiScore >= 115) return `Muito bem! Você se destacou em ${categoryName} e mostrou habilidades acima da média. Considere explorar áreas que combinem lógica e criatividade.`;
    if (qiScore >= 85) return `Bom trabalho! Seu ponto forte foi ${categoryName}. Com prática regular, você pode desenvolver ainda mais suas habilidades cognitivas.`;
    return `Você mostrou potencial, especialmente em ${categoryName}. Pratique exercícios mentais regularmente para fortalecer suas habilidades.`;
  };

  const getTrainingTip = (categoryScores: Record<string, number>) => {
    let weakestCategory = '';
    let weakestScore = 101;
    Object.entries(categoryScores).forEach(([cat, score]) => {
      if (score < weakestScore) {
        weakestScore = score;
        weakestCategory = cat;
      }
    });
    const tips: Record<string, string> = { logic: 'jogos de xadrez e quebra-cabeças lógicos', visual: 'jogos de padrões e Tetris', numbers: 'sudoku e cálculos mentais', vocabulary: 'leitura diversificada e palavras cruzadas', analogies: 'exercícios de comparação e metáforas', memory: 'jogos de memória e técnicas de mnemônica', attention: 'meditação e exercícios de foco' };
    const categoryName = CATEGORIES[weakestCategory as keyof typeof CATEGORIES] || 'uma área específica';
    return `Para fortalecer ${categoryName}, pratique ${tips[weakestCategory] || 'exercícios mentais'}.`;
  };

  const handleShare = () => {
    setShowShareMenu(true);
    // Pré-carrega a imagem do Story em background
    if (!storyImageFile && results) {
      setIsLoadingStoryImage(true);
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const storyImageUrl = `${baseUrl}/api/og-image-story?qi=${results.qiEstimated}&percentile=${results.percentile}&name=${encodeURIComponent(results.userInfo.name)}`;

      fetch(storyImageUrl)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], `meu-qi-${results.qiEstimated}-story.png`, { type: 'image/png' });
          setStoryImageFile(file);
        })
        .catch(() => {})
        .finally(() => setIsLoadingStoryImage(false));
    }
  };

  const getShareData = () => {
    if (!results) return { url: '', title: '', text: '', imageUrl: '' };
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const shareUrl = `${baseUrl}/resultado/${quizId}`;
    const shareTitle = `Meu QI é ${results.qiEstimated}!`;
    const shareText = `Fiz o teste no QI Inovation e estou no top ${results.percentile}% da população! Faça o seu também:`;
    const imageUrl = `${baseUrl}/api/og-image?qi=${results.qiEstimated}&percentile=${results.percentile}&name=${encodeURIComponent(results.userInfo.name)}`;
    return { url: shareUrl, title: shareTitle, text: shareText, imageUrl };
  };

  const shareToWhatsApp = () => {
    const { url, title, text } = getShareData();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${text} ${url}`)}`;
    window.open(whatsappUrl, '_blank');
    setShowShareMenu(false);
  };

  const shareToTwitter = () => {
    const { url, title, text } = getShareData();
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${title} ${text}`)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
    setShowShareMenu(false);
  };

  const copyLink = async () => {
    const { url, title, text } = getShareData();
    try {
      await navigator.clipboard.writeText(`${title} ${text} ${url}`);
      alert('Link copiado!');
    } catch {
      prompt('Copie o link:', url);
    }
    setShowShareMenu(false);
  };

  const shareToInstagram = async () => {
    if (!results) return;

    try {
      let file = storyImageFile;

      // Se a imagem ainda não foi carregada, aguarda
      if (!file) {
        setIsLoadingStoryImage(true);
        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const storyImageUrl = `${baseUrl}/api/og-image-story?qi=${results.qiEstimated}&percentile=${results.percentile}&name=${encodeURIComponent(results.userInfo.name)}`;
        const response = await fetch(storyImageUrl);
        const blob = await response.blob();
        file = new File([blob], `meu-qi-${results.qiEstimated}-story.png`, { type: 'image/png' });
        setStoryImageFile(file);
        setIsLoadingStoryImage(false);
      }

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
        });
      } else {
        // Fallback: baixa a imagem
        const url = window.URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meu-qi-${results.qiEstimated}-story.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setIsLoadingStoryImage(false);
      if ((err as Error).name !== 'AbortError') {
        alert('Erro ao compartilhar. Tente novamente.');
      }
    }
    setShowShareMenu(false);
  };

  const handleRetake = () => router.push('/quiz');
  const handleGoToMyResults = async () => {
    if (!results?.userInfo.email) return;

    setIsNavigating(true);
    try {
      const response = await fetch('/api/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: results.userInfo.email, returnLink: true  }),
      });
      const data = await response.json();

      if (response.ok && data.success && data.magicLink) {
        router.push(data.magicLink);
      } else {
        throw new Error('Falha ao gerar link de acesso.');
      }
    } catch (error) {
      console.error(error);
      router.push('/meus-resultados');
    } finally {
      setIsNavigating(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0F1222]">
        {/* Header skeleton */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl animate-pulse"></div>
                <div className="w-24 h-6 bg-white/10 rounded animate-pulse"></div>
              </div>
              <div className="w-16 h-6 bg-white/10 rounded animate-pulse"></div>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Título skeleton */}
          <div className="text-center mb-16">
            <div className="w-16 h-16 bg-white/10 rounded-full mx-auto mb-6 animate-pulse"></div>
            <div className="w-64 h-10 bg-white/10 rounded mx-auto mb-6 animate-pulse"></div>
            <div className="w-96 h-6 bg-white/10 rounded mx-auto animate-pulse"></div>
          </div>

          {/* Gauge e Radar skeleton */}
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex items-center justify-center">
              <div className="w-64 h-64 bg-white/10 rounded-full animate-pulse"></div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 flex items-center justify-center">
              <div className="w-64 h-64 bg-white/10 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Cards skeleton */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-white/10 rounded animate-pulse"></div>
                <div className="w-32 h-6 bg-white/10 rounded animate-pulse"></div>
              </div>
              <div className="space-y-2">
                <div className="w-full h-4 bg-white/10 rounded animate-pulse"></div>
                <div className="w-3/4 h-4 bg-white/10 rounded animate-pulse"></div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-white/10 rounded animate-pulse"></div>
                <div className="w-32 h-6 bg-white/10 rounded animate-pulse"></div>
              </div>
              <div className="space-y-2">
                <div className="w-full h-4 bg-white/10 rounded animate-pulse"></div>
                <div className="w-3/4 h-4 bg-white/10 rounded animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Botões skeleton */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="w-48 h-14 bg-white/10 rounded-2xl animate-pulse"></div>
            <div className="w-40 h-14 bg-white/10 rounded-2xl animate-pulse"></div>
            <div className="w-36 h-14 bg-white/10 rounded-2xl animate-pulse"></div>
          </div>
        </main>
      </div>
    );
  }

  if (status === 'error' || !results) {
    return (
      <div className="min-h-screen bg-[#0F1222] flex items-center justify-center text-center px-4">
        <div>
          <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-4">Ocorreu um Erro</h1>
          <p className="text-red-400/90 mb-8 max-w-md">{errorMessage || 'Não foi possível encontrar ou acessar este resultado.'}</p>
          <Link href="/" className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-6 py-3 rounded-2xl font-semibold">
            Voltar para o Início
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1222]">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl"><Brain className="w-6 h-6 text-white" /></div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>QI Inovation</span>
            </Link>
            <Link href="/" className="flex items-center gap-2 text-[#AAB2C8] hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Início</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6"><Trophy className="w-16 h-16 text-[#00D1B2]" /></div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>Seus Resultados</h1>
          <p className="text-xl text-[#AAB2C8] max-w-2xl mx-auto leading-relaxed">Parabéns por completar o teste! Aqui estão seus resultados detalhados.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div><GaugeResult qiScore={results.qiEstimated} percentile={results.percentile} /></div>
          <div><RadarChart categoryScores={results.categoryScores} /></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6"><Target className="w-8 h-8 text-[#6C5CE7]" /><h3 className="text-2xl font-bold text-white">Seus Destaques</h3></div>
            <p className="text-[#AAB2C8] leading-relaxed">{getPersonalizedInsight(results.qiEstimated, results.categoryScores)}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6"><Lightbulb className="w-8 h-8 text-[#00D1B2]" /><h3 className="text-2xl font-bold text-white">Dica de Treino</h3></div>
            <p className="text-[#AAB2C8] leading-relaxed">{getTrainingTip(results.categoryScores)}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16">
          <button onClick={handleShare} className="flex items-center gap-3 bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white px-8 py-4 rounded-2xl font-semibold hover:scale-105 transition-all duration-300 shadow-2xl">
            <Share2 className="w-5 h-5" />Compartilhar Resultado
          </button>
         <button
            onClick={handleGoToMyResults}
            disabled={isNavigating}
            className="flex items-center gap-3 bg-white/10 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait"
          >
            {isNavigating ? (
              <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
            ) : (
              <List className="w-5 h-5" />
            )}
            Meus Resultados
          </button>
          <button onClick={handleRetake} className="flex items-center gap-3 bg-white/10 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white/20 transition-all duration-300">
            <RotateCcw className="w-5 h-5" />Refazer Teste
          </button>
        </div>

        <section className="mt-20 pt-16 border-t border-white/10">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="w-10 h-10 text-[#6C5CE7]" />
              <h2 className="text-3xl sm:text-4xl font-bold text-white">Revisão Detalhada</h2>
            </div>
          </div>
          <div className="max-w-4xl mx-auto space-y-6">
            {questionsInOrder && results.answers && questionsInOrder.map((question, index) => (
              <QuestionReview
                key={question.id}
                question={question}
                userAnswerIndex={results.answers[index]}
                questionNumber={index + 1}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-black/20 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-6 md:mb-0"><div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl"><Brain className="w-6 h-6 text-white" /></div><span className="text-xl font-bold text-white">QI Inovation</span></div>
            <div className="flex flex-wrap items-center gap-6 text-sm text-[#AAB2C8]"><Link href="/termos" className="hover:text-[#00D1B2] transition-colors">Termos de Uso</Link><Link href="/privacidade" className="hover:text-[#00D1B2] transition-colors">Privacidade</Link><Link href="/contato" className="hover:text-[#00D1B2] transition-colors">Contato</Link></div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/10 text-center"><p className="text-sm text-[#AAB2C8] leading-relaxed"><strong>Teste recreativo:</strong> Este é um teste recreativo inspirado em avaliações cognitivas. Não substitui testes psicológicos padronizados. Para avaliação clínica, procure um profissional habilitado.</p></div>
        </div>
      </footer>

      {/* Modal de Compartilhamento */}
      {showShareMenu && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1C1F3A] border border-white/10 rounded-3xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Compartilhar
              </h3>
              <button onClick={() => setShowShareMenu(false)} className="text-[#AAB2C8] hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={shareToWhatsApp}
                className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors"
              >
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-white">WhatsApp</span>
              </button>

              <button
                onClick={shareToTwitter}
                className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors"
              >
                <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">𝕏</span>
                </div>
                <span className="text-sm text-white">Twitter / X</span>
              </button>

              <button
                onClick={shareToInstagram}
                disabled={isLoadingStoryImage}
                className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors disabled:opacity-50"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-full flex items-center justify-center">
                  {isLoadingStoryImage ? (
                    <div className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  )}
                </div>
                <span className="text-sm text-white">
                  {isLoadingStoryImage ? 'Carregando...' : 'Instagram'}
                </span>
              </button>

              <button
                onClick={copyLink}
                className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors"
              >
                <div className="w-12 h-12 bg-[#6C5CE7] rounded-full flex items-center justify-center">
                  <Copy className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm text-white">Copiar Link</span>
              </button>
            </div>

            <p className="text-xs text-[#AAB2C8] text-center mt-4">
              No Instagram, escolha &quot;Stories&quot; para compartilhar
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
