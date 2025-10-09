"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ArrowRight, SkipForward, LogOut, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

import { ProgressBar } from '@/components/ProgressBar';
import { TimerBadge } from '@/components/TimerBadge';
import { QuestionCard } from '@/components/QuestionCard';
import { getShuffledQuestions, calculateQI, getPercentile, getCategoryScores } from '@/lib/quiz-data';
import { Question, QuizState, CATEGORIES } from '@/lib/types';

const BLOCK_TIME = 5 * 60; // 5 minutos por bloco
const QUESTIONS_PER_BLOCK = 5;

export default function QuizPage() {
  const router = useRouter();
  
  // --- MUDANÇA 1: Inicializa as perguntas como um array vazio ---
  const [questions, setQuestions] = useState<Question[]>([]);
  
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestion: 0,
    answers: new Array(35).fill(null),
    timeRemaining: BLOCK_TIME,
    currentCategory: 'logic', // Define um valor padrão
    skipsUsed: {},
    startTime: new Date()
  });
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // --- MUDANÇA 2: Embaralha as perguntas apenas no lado do cliente ---
  useEffect(() => {
    const shuffledQuestions = getShuffledQuestions();
    setQuestions(shuffledQuestions);
    // Atualiza a categoria inicial com base na primeira pergunta real
    setQuizState(prev => ({
      ...prev,
      currentCategory: shuffledQuestions[0]?.category || 'logic'
    }));
  }, []); // O array vazio [] garante que isso rode apenas uma vez, no cliente.
  
  // O resto do código continua como estava, mas agora depende de 'questions' estar preenchido
  const currentQuestion = questions[quizState.currentQuestion];
  const currentBlock = Math.floor(quizState.currentQuestion / QUESTIONS_PER_BLOCK);
  const isLastQuestion = quizState.currentQuestion === (questions.length > 0 ? questions.length - 1 : 0);
  const canSkip = currentQuestion && (quizState.skipsUsed[currentQuestion.category] || 0) < 1;

  // --- INÍCIO DAS FUNÇÕES (ORDEM CORRIGIDA) ---
  
  const handleFinishQuiz = useCallback(() => {
    const correctAnswers = quizState.answers.reduce((count, answer, index) => {
      return questions[index] && answer === questions[index].correctIndex ? count + 1 : count;
    }, 0);
    
    const qiScore = calculateQI(correctAnswers);
    const percentile = getPercentile(correctAnswers);
    const categoryScores = getCategoryScores(quizState.answers, questions);
    
    const results = {
      id: Date.now().toString(),
      scoreRaw: correctAnswers,
      qiEstimated: qiScore,
      percentile,
      categoryScores,
      finishedAt: new Date()
    };
    
    localStorage.setItem('quizResults', JSON.stringify(results));
    router.push('/pagar');
  }, [quizState.answers, questions, router]);

  const handleNextQuestion = useCallback(() => {
    if (isLastQuestion) {
      handleFinishQuiz();
    } else {
      setQuizState(prev => ({
        ...prev,
        currentQuestion: prev.currentQuestion + 1
      }));
    }
  }, [isLastQuestion, handleFinishQuiz]);
  
  const handleAnswerSelect = (answerIndex: number) => {
    setQuizState(prev => ({
      ...prev,
      answers: prev.answers.map((answer, index) => 
        index === prev.currentQuestion ? answerIndex : answer
      )
    }));
  };
  
  const handleSkip = () => {
    if (!canSkip) return;
    setQuizState(prev => ({
      ...prev,
      skipsUsed: {
        ...prev.skipsUsed,
        [prev.currentCategory]: (prev.skipsUsed[prev.currentCategory] || 0) + 1
      }
    }));
    handleNextQuestion();
  };
  
  const handleExit = () => {
    router.push('/');
  };

  // --- FIM DAS FUNÇÕES ---

  // Timer effect
  useEffect(() => {
    if (quizState.timeRemaining <= 0) {
      handleNextQuestion();
      return;
    }
    const timer = setInterval(() => {
      setQuizState(prev => ({ ...prev, timeRemaining: prev.timeRemaining - 1 }));
    }, 1000);
    return () => clearInterval(timer);
  }, [quizState.timeRemaining, handleNextQuestion]);
  
  // Reset timer when changing blocks
  useEffect(() => {
    const newCategory = questions[quizState.currentQuestion]?.category;
    if (newCategory && newCategory !== quizState.currentCategory) {
      setQuizState(prev => ({ ...prev, currentCategory: newCategory, timeRemaining: BLOCK_TIME }));
    }
  }, [quizState.currentQuestion, questions, quizState.currentCategory]);
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const key = parseInt(e.key);
      if (key >= 1 && key <= 5 && currentQuestion) {
        handleAnswerSelect(key - 1);
      }
      if (e.key === 'Enter' && quizState.answers[quizState.currentQuestion] !== null) {
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentQuestion, quizState.answers, quizState.currentQuestion, handleNextQuestion]);
  
  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-[#0F1222] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-2 border-[#6C5CE7] border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-[#AAB2C8]">Carregando perguntas...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-[#0F1222]">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                QI Inovation
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <TimerBadge timeRemaining={quizState.timeRemaining} />
              <button
                onClick={() => setShowExitConfirm(true)}
                className="flex items-center gap-2 text-[#AAB2C8] hover:text-red-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar 
              current={quizState.currentQuestion + 1} 
              total={questions.length} 
            />
          </div>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <QuestionCard
          question={currentQuestion}
          questionNumber={quizState.currentQuestion + 1}
          selectedAnswer={quizState.answers[quizState.currentQuestion]}
          onAnswerSelect={handleAnswerSelect}
          timeRemaining={quizState.timeRemaining}
        />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
          <button
            onClick={handleSkip}
            disabled={!canSkip}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
              canSkip
                ? 'bg-white/10 text-[#AAB2C8] hover:bg-white/20 hover:text-white'
                : 'bg-white/5 text-[#AAB2C8]/50 cursor-not-allowed'
            }`}
          >
            <SkipForward className="w-4 h-4" />
            {canSkip ? 'Pular (1x por bloco)' : 'Pulo usado'}
          </button>
          <button
            onClick={handleNextQuestion}
            disabled={quizState.answers[quizState.currentQuestion] === null}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all duration-300 ${
              quizState.answers[quizState.currentQuestion] !== null
                ? 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white hover:scale-105 shadow-2xl hover:shadow-[#6C5CE7]/25'
                : 'bg-white/10 text-[#AAB2C8] cursor-not-allowed'
            }`}
          >
            {isLastQuestion ? 'Finalizar' : 'Próxima'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-8 text-center">
          <p className="text-sm text-[#AAB2C8]">
            Bloco {currentBlock + 1} de 7 • {CATEGORIES[currentQuestion.category]}
          </p>
        </div>
      </main>
      
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0F1222] border border-white/10 rounded-3xl p-8 max-w-md w-full">
            <div className="text-center">
              <AlertTriangle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Tem certeza?
              </h3>
              <p className="text-[#AAB2C8] mb-8">
                Seu progresso será perdido se você sair agora.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 bg-white/10 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-white/20 transition-colors"
                >
                  Continuar
                </button>
                <button
                  onClick={handleExit}
                  className="flex-1 bg-red-500 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-red-600 transition-colors"
                >
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}