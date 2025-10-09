"use client";

import { Question } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  selectedAnswer: number | null;
  onAnswerSelect: (answerIndex: number) => void;
  timeRemaining: number;
}

export function QuestionCard({ 
  question, 
  questionNumber, 
  selectedAnswer, 
  onAnswerSelect,
  timeRemaining 
}: QuestionCardProps) {
  
  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6 sm:p-8">
      {/* Category Badge */}
      <div className="flex items-center justify-between mb-6">
        <div className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] px-4 py-2 rounded-full">
          <span className="text-sm font-medium text-white">
            {CATEGORIES[question.category]}
          </span>
        </div>
        <div className="text-sm text-[#AAB2C8]">
          Dificuldade: {'★'.repeat(question.difficulty)}{'☆'.repeat(5 - question.difficulty)}
        </div>
      </div>
      
      {/* Question */}
      <div className="mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 leading-relaxed" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {question.prompt}
        </h2>
      </div>
      
      {/* Options */}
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
      
      {/* Keyboard Hint */}
      <div className="mt-6 text-center">
        <p className="text-sm text-[#AAB2C8]">
          💡 Dica: Use as teclas 1-5 para selecionar rapidamente
        </p>
      </div>
    </div>
  );
}