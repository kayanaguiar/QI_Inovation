export interface Question {
  id: string;
  category: 'logic' | 'visual' | 'numbers' | 'vocabulary' | 'analogies' | 'memory' | 'attention';
  prompt: string;
  prePrompt?: string;
  options: string[];
  correctIndex: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface QuizAttempt {
  id: string;
  anonId: string;
  startedAt: Date;
  finishedAt?: Date;
  answers: number[];
  scoreRaw: number;
  qiEstimated: number;
  percentile: number;
  paid: boolean;
  categoryScores: Record<string, number>;
}

export interface Payment {
  id: string;
  attemptId: string;
  provider: string;
  amountCents: number;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  pixQr?: string;
  pixCopiaECola?: string;
  expiresAt: Date;
}

export interface QuizState {
  currentQuestion: number;
  answers: (number | null)[];
  timeRemaining: number;
  currentCategory: string;
  skipsUsed: Record<string, number>;
  startTime: Date;
}

export const CATEGORIES = {
  logic: 'Raciocínio Lógico',
  visual: 'Padrões Visuais', 
  numbers: 'Sequências Numéricas',
  vocabulary: 'Vocabulário',
  analogies: 'Analogias',
  memory: 'Memória Curta',
  attention: 'Atenção/Cálculo'
} as const;

export const PERCENTILE_TABLE: Record<number, number> = {
  35: 99, 34: 97, 33: 95, 32: 92, 31: 89, 30: 85,
  29: 81, 28: 77, 27: 73, 26: 69, 25: 65, 24: 61,
  23: 57, 22: 53, 21: 50, 20: 46, 19: 42, 18: 38,
  17: 35, 16: 31, 15: 27, 14: 23, 13: 19, 12: 16,
  11: 12, 10: 9, 9: 7, 8: 5, 7: 3, 6: 2, 5: 1,
  4: 1, 3: 1, 2: 1, 1: 1, 0: 1
};