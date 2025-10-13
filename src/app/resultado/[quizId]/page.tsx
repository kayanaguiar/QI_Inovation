"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Brain, Share2, RotateCcw, Mail, Trophy, Target, Lightbulb, ArrowLeft, AlertTriangle, BookOpen, List  } from 'lucide-react';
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

export default function ResultadoPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.quizId as string;

  const [results, setResults] = useState<FullQuizResults | null>(null);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    const fetchResult = async () => {
      setStatus('loading');
      if (!quizId) {
        setStatus('error');
        setErrorMessage('ID do resultado não encontrado na URL.');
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
      } catch (error: unknown) { // CORREÇÃO: 'any' trocado para 'unknown'
        if (error instanceof Error) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Ocorreu um erro desconhecido');
        }
        setStatus('error');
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
  
  const handleShare = async () => { /* ... sua lógica de compartilhamento ... */ };
  const handleRetake = () => router.push('/quiz');
  const handleGoToMyResults = async () => {
    if (!results?.userInfo.email) return;

    setIsNavigating(true);
    try {
      // Reutiliza a API de 'request-access' para gerar um token
      const response = await fetch('/api/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: results.userInfo.email, returnLink: true  }),
      });
      const data = await response.json();

      if (response.ok && data.success && data.magicLink) {
        // Redireciona o usuário para o link mágico gerado
        router.push(data.magicLink);
      } else {
        throw new Error('Falha ao gerar link de acesso.');
      }
    } catch (error) {
      console.error(error);
      // Se falhar, redireciona para a página de login manual como fallback
      router.push('/meus-resultados');
    } finally {
      setIsNavigating(false);
    }
  };
  
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0F1222] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-2 border-[#6C5CE7] border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-[#AAB2C8]">Carregando seu resultado...</p>
        </div>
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
    </div>
  );
}