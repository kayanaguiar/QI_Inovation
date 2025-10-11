"use client";

import { useState, useEffect } from 'react';
import { Question, CATEGORIES } from '@/lib/types';
import { Timer } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  selectedAnswer: number | null;
  onAnswerSelect: (answerIndex: number) => void;
  // A prop 'timeRemaining' foi removida daqui, pois não é mais necessária.
}

const MEMORY_DURATION = 7; // 5 segundos para memorizar

export function QuestionCard({ 
  question, 
  questionNumber, 
  selectedAnswer, 
  onAnswerSelect,
}: QuestionCardProps) {
  
  const isMemoryQuestion = question.category === 'memory';
  const [phase, setPhase] = useState<'memorization' | 'question'>(isMemoryQuestion ? 'memorization' : 'question');
  const [countdown, setCountdown] = useState(MEMORY_DURATION);

  useEffect(() => {
    // Reseta o estado para cada nova pergunta
    setPhase(isMemoryQuestion ? 'memorization' : 'question');
    setCountdown(MEMORY_DURATION);

    if (isMemoryQuestion) {
      const memorizationTimer = setTimeout(() => {
        setPhase('question');
      }, MEMORY_DURATION * 1000);
      
      const countdownInterval = setInterval(() => {
        setCountdown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);

      // Limpa os timers se o componente for desmontado (usuário avançar)
      return () => {
        clearTimeout(memorizationTimer);
        clearInterval(countdownInterval);
      };
    }
  }, [question.id, isMemoryQuestion]); // Roda sempre que a pergunta muda

  // Renderização especial para a FASE DE MEMORIZAÇÃO
  if (isMemoryQuestion && phase === 'memorization') {
    return (
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8 text-center">
        <div className="flex items-center justify-center gap-2 text-yellow-400 mb-6">
          <Timer className="w-5 h-5" />
          <span className="font-semibold">Memorize em {countdown}s...</span>
        </div>
        <div className="min-h-[160px] flex items-center justify-center">
          <p className="text-3xl sm:text-4xl font-bold text-white tracking-widest" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {question.prePrompt}
          </p>
        </div>
      </div>
    );
  }

  // Renderização normal (fase de PERGUNTA para 'memory' ou para todas as outras categorias)
  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] px-4 py-2 rounded-full">
          <span className="text-sm font-medium text-white">{CATEGORIES[question.category]}</span>
        </div>
        <div className="text-sm text-[#AAB2C8]">
          Dificuldade: {'★'.repeat(question.difficulty)}{'☆'.repeat(5 - question.difficulty)}
        </div>
      </div>
      
      <div className="mb-8 min-h-[84px] flex items-center">
        <h2 className="text-xl sm:text-2xl font-semibold leading-relaxed" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {question.prompt}
        </h2>
      </div>
      
      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => onAnswerSelect(index)}
            className={`w-full p-4 text-left rounded-2xl border-2 transition-all duration-300 hover:scale-[1.02] ${
              selectedAnswer === index
                ? 'bg-gradient-to-r from-[#6C5CE7]/20 to-[#00D1B2]/20 border-[#6C5CE7] text-white'
                : 'bg-white/5 border-white/10 text-[#AAB2C8] hover:bg-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                selectedAnswer === index
                  ? 'bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] text-white'
                  : 'bg-white/10 text-[#AAB2C8]'
              }`}>
                {index + 1}
              </div>
              <span className="flex-1 font-medium">{option}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}