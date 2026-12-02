"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ArrowRight, SkipForward, LogOut, AlertTriangle } from 'lucide-react';

import { ProgressBar } from '@/components/ProgressBar';
import { TimerBadge } from '@/components/TimerBadge';
import { QuestionCard } from '@/components/QuestionCard';
import { getShuffledQuestions, calculateQI, getPercentile, getCategoryScores } from '@/lib/quiz-data';
import { Question, QuizState, CATEGORIES } from '@/lib/types';

const BLOCK_TIME = 5 * 60; // 5 minutos por bloco
const QUESTIONS_PER_BLOCK = 5;
const QUIZ_STATE_KEY = 'quizProgress';
const QUIZ_QUESTIONS_KEY = 'quizQuestions';
const QUIZ_SESSION_KEY = 'quizSession';

export default function QuizPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestion: 0,
    answers: new Array(35).fill(null),
    timeRemaining: BLOCK_TIME,
    currentCategory: 'logic',
    skipsUsed: {},
    startTime: new Date()
  });
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  // Erro ao abrir a sessão no servidor: sem sessão o resultado não pode ser salvo
  const [startError, setStartError] = useState('');
  const [quizId, setQuizId] = useState<string>('');

  // Carregar estado salvo ou criar novo quiz
  useEffect(() => {
    const initializeQuiz = async () => {
      const savedQuestions = localStorage.getItem(QUIZ_QUESTIONS_KEY);
      const savedState = localStorage.getItem(QUIZ_STATE_KEY);
      const savedSession = localStorage.getItem(QUIZ_SESSION_KEY);

      if (savedQuestions && savedState && savedSession) {
        // Restaurar quiz em andamento
        const parsedQuestions = JSON.parse(savedQuestions);
        const parsedState = JSON.parse(savedState);
        const parsedSession = JSON.parse(savedSession);
        setQuestions(parsedQuestions);
        setQuizId(parsedSession.quizId);
        setQuizState({
          ...parsedState,
          startTime: new Date(parsedState.startTime)
        });
      } else {
        // Iniciar novo quiz
        const shuffledQuestions = getShuffledQuestions();
        const newQuizId = crypto.randomUUID();

        // Obter token de sessão do servidor
        try {
          const response = await fetch('/api/start-quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quizId: newQuizId }),
          });
          const data = await response.json().catch(() => ({}));

          if (!response.ok || !data.sessionToken) {
            throw new Error(data.error || 'Não foi possível iniciar o teste.');
          }

          localStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify({
            quizId: newQuizId,
            sessionToken: data.sessionToken,
          }));
        } catch (error) {
          // Não começa o teste sem sessão: o erro apareceria só no fim, depois das 35 questões
          console.error('Erro ao iniciar sessão do quiz:', error);
          setStartError(error instanceof Error ? error.message : 'Não foi possível iniciar o teste.');
          return;
        }

        setQuizId(newQuizId);
        setQuestions(shuffledQuestions);
        if (shuffledQuestions.length > 0) {
          setQuizState(prev => ({ ...prev, currentCategory: shuffledQuestions[0].category }));
        }
        // Salvar questões no localStorage
        localStorage.setItem(QUIZ_QUESTIONS_KEY, JSON.stringify(shuffledQuestions));
      }
    };

    initializeQuiz();
  }, []);

  // Salvar estado a cada mudança
  useEffect(() => {
    if (questions.length > 0) {
      localStorage.setItem(QUIZ_STATE_KEY, JSON.stringify(quizState));
    }
  }, [quizState, questions.length]);
  
  const currentQuestion = questions[quizState.currentQuestion];
  const currentBlock = currentQuestion ? Math.floor(quizState.currentQuestion / QUESTIONS_PER_BLOCK) : 0;
  const isLastQuestion = questions.length > 0 && quizState.currentQuestion === questions.length - 1;
  const canSkip = currentQuestion && (quizState.skipsUsed[currentQuestion.category] || 0) < 1;

  const handleFinishQuiz = useCallback(() => {
    if (questions.length === 0 || !quizId) return;
    let correctAnswers = 0;
    let weightedScore = 0;

    for (let i = 0; i < quizState.answers.length; i++) {
      const answer = quizState.answers[i];
      const question = questions[i];
      if (question && answer !== null && answer === question.correctIndex) {
        correctAnswers++; // Continua contando o número de acertos
        weightedScore += question.difficulty; // Soma a dificuldade da pergunta à pontuação
      }
    }

    const qiScore = calculateQI(weightedScore);
    const percentile = getPercentile(correctAnswers);
    const categoryScores = getCategoryScores(quizState.answers, questions);

    // Recupera o sessionToken salvo
    const savedSession = localStorage.getItem(QUIZ_SESSION_KEY);
    const sessionToken = savedSession ? JSON.parse(savedSession).sessionToken : null;

    const results = {
      id: quizId, // Usa o ID gerado no início do quiz
      scoreRaw: weightedScore, // Agora salvamos a pontuação ponderada aqui
      correctAnswersCount: correctAnswers,
      qiEstimated: qiScore,
      percentile,
      categoryScores,
      finishedAt: new Date(),
      paid: false,
      price: Number(process.env.NEXT_PUBLIC_APP_PRICE) || 2,
      questionIds: questions.map(q => q.id),
      answers: quizState.answers,
      sessionToken, // Inclui o token de sessão
    };

    localStorage.setItem('quizResults', JSON.stringify(results));
    // Limpar progresso salvo ao finalizar (mas manter a sessão para o pagamento)
    localStorage.removeItem(QUIZ_STATE_KEY);
    localStorage.removeItem(QUIZ_QUESTIONS_KEY);
    router.push('/pagar');
  }, [quizState.answers, questions, router, quizId]);

  const handleNextQuestion = useCallback(() => {
    if (isLastQuestion) {
      handleFinishQuiz();
    } else {
      setQuizState(prev => ({ ...prev, currentQuestion: prev.currentQuestion + 1 }));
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
    if (!canSkip || !currentQuestion) return;
    setQuizState(prev => {
        const newAnswers = [...prev.answers];
        newAnswers[prev.currentQuestion] = null;

        return {
            ...prev,
            answers: newAnswers,
            skipsUsed: {
                ...prev.skipsUsed,
                [currentQuestion.category]: (prev.skipsUsed[currentQuestion.category] || 0) + 1
            }
        };
    });
    
    handleNextQuestion();
  };
  
  const handleExit = () => {
    // Limpar progresso ao sair voluntariamente
    localStorage.removeItem(QUIZ_STATE_KEY);
    localStorage.removeItem(QUIZ_QUESTIONS_KEY);
    localStorage.removeItem(QUIZ_SESSION_KEY);
    router.push('/');
  };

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
  
  useEffect(() => {
    if (!currentQuestion) return;
    const newCategory = currentQuestion.category;
    if (newCategory !== quizState.currentCategory) {
      setQuizState(prev => ({ ...prev, currentCategory: newCategory, timeRemaining: BLOCK_TIME }));
    }
  }, [quizState.currentQuestion, currentQuestion, quizState.currentCategory]);
  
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
  
  if (startError) {
    return (
      <div className="min-h-screen bg-[#0F1222] flex items-center justify-center p-4">
        <div className="max-w-sm text-center bg-white/5 border border-white/10 rounded-3xl p-8">
          <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Não conseguimos iniciar o teste</h2>
          <p className="text-[#AAB2C8] mb-6">{startError} Verifique sua conexão e tente novamente.</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-6 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2]"
            >
              Tentar novamente
            </button>
            <button onClick={() => router.push('/')} className="text-[#AAB2C8] text-sm hover:text-white">
              Voltar ao início
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0 || !currentQuestion) {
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
            <button onClick={() => setShowExitConfirm(true)} className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] p-2 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white" style={{ fontFamily: 'Poppins, sans-serif' }}>
                QI Inovation
              </span>
            </button>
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
          selectedAnswer={quizState.answers[quizState.currentQuestion]}
          onAnswerSelect={handleAnswerSelect}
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