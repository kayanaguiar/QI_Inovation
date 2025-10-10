"use client";

import { CheckCircle, XCircle } from 'lucide-react';
import { Question, CATEGORIES } from '@/lib/types';

interface Props {
  question: Question;
  userAnswerIndex: number | null;
  questionNumber: number;
}

export function QuestionReview({ question, userAnswerIndex, questionNumber }: Props) {
  const isCorrect = userAnswerIndex === question.correctIndex;
  const userAnswer = userAnswerIndex !== null ? question.options[userAnswerIndex] : "Não respondida";

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h3 className="text-lg font-semibold text-white">
          <span className="text-[#AAB2C8]">#{questionNumber}</span> {question.prompt}
        </h3>
        {isCorrect ? (
          <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0" />
        ) : (
          <XCircle className="w-6 h-6 text-red-400 flex-shrink-0" />
        )}
      </div>

      <div className="space-y-3 text-sm">
        <p className="text-[#AAB2C8]">
          Sua resposta: <span className={`font-semibold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>{userAnswer}</span>
        </p>
        {!isCorrect && (
          <p className="text-[#AAB2C8]">
            Resposta correta: <span className="font-semibold text-green-400">{question.options[question.correctIndex]}</span>
          </p>
        )}
      </div>
    </div>
  );
}