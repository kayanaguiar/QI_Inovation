import { Question } from './types';

export const QUIZ_QUESTIONS: Question[] = [
  // Raciocínio Lógico (5 perguntas)
  {
    id: 'logic_1',
    category: 'logic',
    prompt: 'Se todos os A são B, e alguns B são C, então:',
    options: [
      'Todos os A são C',
      'Alguns A podem ser C',
      'Nenhum A é C',
      'Todos os C são A',
      'Impossível determinar'
    ],
    correctIndex: 1,
    difficulty: 3
  },
  {
    id: 'logic_2',
    category: 'logic',
    prompt: 'Em uma sequência lógica: P, Q, R, S, T. Se P > Q, Q > R, R > S, qual é verdadeiro?',
    options: [
      'T > P',
      'S > T',
      'P > S',
      'R > T',
      'Q = S'
    ],
    correctIndex: 2,
    difficulty: 2
  },
  {
    id: 'logic_3',
    category: 'logic',
    prompt: 'Se "Nem todos os gatos são pretos" é verdadeiro, então:',
    options: [
      'Todos os gatos são pretos',
      'Nenhum gato é preto',
      'Pelo menos um gato não é preto',
      'A maioria dos gatos é preta',
      'Metade dos gatos é preta'
    ],
    correctIndex: 2,
    difficulty: 3
  },
  {
    id: 'logic_4',
    category: 'logic',
    prompt: 'Ana é mais alta que Bruno. Carlos é mais baixo que Bruno. Quem é o mais alto?',
    options: [
      'Ana',
      'Bruno',
      'Carlos',
      'Ana e Bruno têm a mesma altura',
      'Impossível determinar'
    ],
    correctIndex: 0,
    difficulty: 1
  },
  {
    id: 'logic_5',
    category: 'logic',
    prompt: 'Se A implica B, e B implica C, então A implica:',
    options: [
      'Não-C',
      'C',
      'Não-A',
      'B ou C',
      'Nenhuma das anteriores'
    ],
    correctIndex: 1,
    difficulty: 4
  },

  // Padrões Visuais (5 perguntas)
  {
    id: 'visual_1',
    category: 'visual',
    prompt: 'Complete a sequência: ○ ● ○○ ●● ○○○ ?',
    options: [
      '●●●',
      '○●○',
      '●○●',
      '○○○○',
      '●●●●'
    ],
    correctIndex: 0,
    difficulty: 2
  },
  {
    id: 'visual_2',
    category: 'visual',
    prompt: 'Qual figura não pertence ao grupo: △ ▲ ◇ ◆ ○',
    options: [
      '△',
      '▲',
      '◇',
      '◆',
      '○'
    ],
    correctIndex: 4,
    difficulty: 2
  },
  {
    id: 'visual_3',
    category: 'visual',
    prompt: 'Quantos quadrados há em um tabuleiro de xadrez 8x8 (contando todos os tamanhos)?',
    options: [
      '64',
      '100',
      '204',
      '128',
      '256'
    ],
    correctIndex: 2,
    difficulty: 3
  },
  {
    id: 'visual_4',
    category: 'visual',
    prompt: 'Complete: ↑ → ↓ ← ↑ ?',
    options: [
      '↑',
      '→',
      '↓',
      '←',
      '↕'
    ],
    correctIndex: 1,
    difficulty: 1
  },
  {
    id: 'visual_5',
    category: 'visual',
    prompt: 'Qual forma geométrica não pertence ao grupo?',
    options: [
      'Círculo',
      'Quadrado',
      'Triângulo',
      'Cubo',
      'Hexágono'
    ],
    correctIndex: 3,
    difficulty: 4
  },

  // Sequências Numéricas (5 perguntas)
  {
    id: 'numbers_1',
    category: 'numbers',
    prompt: 'Complete a sequência: 2, 4, 8, 16, ?',
    options: [
      '24',
      '32',
      '30',
      '20',
      '28'
    ],
    correctIndex: 1,
    difficulty: 1
  },
  {
    id: 'numbers_2',
    category: 'numbers',
    prompt: 'Qual é o próximo número: 1, 1, 2, 3, 5, 8, ?',
    options: [
      '11',
      '13',
      '15',
      '12',
      '10'
    ],
    correctIndex: 1,
    difficulty: 2
  },
  {
    id: 'numbers_3',
    category: 'numbers',
    prompt: 'Complete: 100, 81, 64, 49, ?',
    options: [
      '36',
      '25',
      '16',
      '35',
      '40'
    ],
    correctIndex: 0,
    difficulty: 2
  },
  {
    id: 'numbers_4',
    category: 'numbers',
    prompt: 'Se 3² + 4² = 5², então 5² + 12² = ?²',
    options: [
      '13',
      '17',
      '15',
      '11',
      '19'
    ],
    correctIndex: 0,
    difficulty: 3
  },
  {
    id: 'numbers_5',
    category: 'numbers',
    prompt: 'Complete a série: 2, 6, 12, 20, 30, ?',
    options: [
      '40',
      '42',
      '38',
      '45',
      '36'
    ],
    correctIndex: 1,
    difficulty: 4
  },

  // Vocabulário (5 perguntas)
  {
    id: 'vocabulary_1',
    category: 'vocabulary',
    prompt: 'EUFORIA está para ALEGRIA assim como MELANCOLIA está para:',
    options: [
      'Tristeza',
      'Raiva',
      'Medo',
      'Surpresa',
      'Nojo'
    ],
    correctIndex: 0,
    difficulty: 2
  },
  {
    id: 'vocabulary_2',
    category: 'vocabulary',
    prompt: 'Qual palavra é sinônimo de PERSPICAZ?',
    options: [
      'Lento',
      'Astuto',
      'Ingênuo',
      'Confuso',
      'Simples'
    ],
    correctIndex: 1,
    difficulty: 3
  },
  {
    id: 'vocabulary_3',
    category: 'vocabulary',
    prompt: 'ABUNDANTE é o oposto de:',
    options: [
      'Muito',
      'Escasso',
      'Grande',
      'Pequeno',
      'Médio'
    ],
    correctIndex: 1,
    difficulty: 2
  },
  {
    id: 'vocabulary_4',
    category: 'vocabulary',
    prompt: 'Qual palavra não pertence ao grupo: Livro, Revista, Jornal, Mesa, Enciclopédia?',
    options: [
      'Livro',
      'Revista',
      'Jornal',
      'Mesa',
      'Enciclopédia'
    ],
    correctIndex: 3,
    difficulty: 1
  },
  {
    id: 'vocabulary_5',
    category: 'vocabulary',
    prompt: 'EFÊMERO significa:',
    options: [
      'Eterno',
      'Passageiro',
      'Grande',
      'Pequeno',
      'Médio'
    ],
    correctIndex: 1,
    difficulty: 4
  },

  // Analogias (5 perguntas)
  {
    id: 'analogies_1',
    category: 'analogies',
    prompt: 'MÉDICO está para HOSPITAL assim como PROFESSOR está para:',
    options: [
      'Livro',
      'Escola',
      'Aluno',
      'Quadro',
      'Caneta'
    ],
    correctIndex: 1,
    difficulty: 1
  },
  {
    id: 'analogies_2',
    category: 'analogies',
    prompt: 'PÁSSARO está para VOAR assim como PEIXE está para:',
    options: [
      'Água',
      'Nadar',
      'Escamas',
      'Mar',
      'Respirar'
    ],
    correctIndex: 1,
    difficulty: 2
  },
  {
    id: 'analogies_3',
    category: 'analogies',
    prompt: 'MOTOR está para CARRO assim como CORAÇÃO está para:',
    options: [
      'Sangue',
      'Corpo',
      'Vida',
      'Batimento',
      'Artéria'
    ],
    correctIndex: 1,
    difficulty: 2
  },
  {
    id: 'analogies_4',
    category: 'analogies',
    prompt: 'INÍCIO está para FIM assim como NASCER está para:',
    options: [
      'Viver',
      'Crescer',
      'Morrer',
      'Envelhecer',
      'Desenvolver'
    ],
    correctIndex: 2,
    difficulty: 2
  },
  {
    id: 'analogies_5',
    category: 'analogies',
    prompt: 'AUTOR está para LIVRO assim como COMPOSITOR está para:',
    options: [
      'Piano',
      'Música',
      'Nota',
      'Instrumento',
      'Som'
    ],
    correctIndex: 1,
    difficulty: 3
  },

  // Memória Curta (5 perguntas)
  {
    id: 'memory_1',
    category: 'memory',
    difficulty: 1,
    prePrompt: 'AZUL, VERDE, AMARELO, ROXO',
    prompt: 'Qual cor NÃO estava na lista?',
    options: [ 'AZUL', 'VERDE', 'VERMELHO', 'AMARELO', 'ROXO' ],
    correctIndex: 2,
  },
  {
    id: 'memory_2',
    category: 'memory',
    difficulty: 2,
    prePrompt: '7, 3, 9, 1, 5',
    prompt: 'Qual número estava na 3ª posição?',
    options: [ '7', '3', '9', '1', '5' ],
    correctIndex: 2,
  },
  {
    id: 'memory_3',
    category: 'memory',
    difficulty: 2,
    prePrompt: 'CASA, CARRO, GATO, MESA',
    prompt: 'Quantas palavras começavam com a letra "C"?',
    options: [ '1', '2', '3', '4', '0' ],
    correctIndex: 1,
  },
  {
    id: 'memory_4',
    category: 'memory',
    difficulty: 3,
    prePrompt: '42, 17, 83, 29, 56',
    prompt: 'Qual era a soma dos dois primeiros números?',
    options: [ '59', '71', '45', '39', '67' ],
    correctIndex: 0,
  },
  {
    id: 'memory_5',
    category: 'memory',
    difficulty: 3,
    prePrompt: 'PEDRO, ANA, CARLOS, MARIA, JOÃO',
    prompt: 'Quem estava entre ANA e MARIA?',
    options: [ 'PEDRO', 'ANA', 'CARLOS', 'MARIA', 'JOÃO' ],
    correctIndex: 2,
  },

  // Atenção/Cálculo (5 perguntas)
  {
    id: 'attention_1',
    category: 'attention',
    prompt: 'Quantas vezes a letra A aparece em: ABRACADABRA?',
    options: [
      '3',
      '4',
      '5',
      '6',
      '7'
    ],
    correctIndex: 2,
    difficulty: 2
  },
  {
    id: 'attention_2',
    category: 'attention',
    prompt: '15 + 23 - 8 + 12 - 7 = ?',
    options: [
      '35',
      '33',
      '37',
      '31',
      '39'
    ],
    correctIndex: 0,
    difficulty: 2
  },
  {
    id: 'attention_3',
    category: 'attention',
    prompt: 'Se um produto custa R$ 45 e tem 20% de desconto, qual o preço final?',
    options: [
      'R$ 36',
      'R$ 38',
      'R$ 40',
      'R$ 42',
      'R$ 35'
    ],
    correctIndex: 0,
    difficulty: 3
  },
  {
    id: 'attention_4',
    category: 'attention',
    prompt: 'Conte os números pares: 12, 7, 18, 23, 34, 9, 16, 25',
    options: [
      '3',
      '4',
      '5',
      '6',
      '2'
    ],
    correctIndex: 1,
    difficulty: 2
  },
  {
    id: 'attention_5',
    category: 'attention',
    prompt: 'Se 3x + 5 = 20, então x = ?',
    options: [
      '3',
      '4',
      '5',
      '6',
      '7'
    ],
    correctIndex: 2,
    difficulty: 3
  }
];

const MAX_WEIGHTED_SCORE = QUIZ_QUESTIONS.reduce((sum, q) => sum + q.difficulty, 0);

// 2. A função 'calculateQI' agora usa a 'pontuação ponderada' (weightedScore).
export const calculateQI = (weightedScore: number) => {
  const baseQI = 55;
  // A porcentagem de acertos agora é baseada na pontuação ponderada.
  const scorePercentage = weightedScore / MAX_WEIGHTED_SCORE;
  
  // Usamos a fórmula de curva para um resultado mais dinâmico.
  const qiScore = baseQI + 90 * Math.pow(scorePercentage, 1.5);
  
  return Math.round(qiScore);
};

// --- NENHUMA MUDANÇA ABAIXO ---
// O resto do seu código já está correto e pode continuar como está.

// Tabela de percentis baseada no QI (distribuição normal, média 100, desvio 15)
// Fonte: tabela padrão de distribuição normal de QI
const QI_PERCENTILE_MAP: Record<number, number> = {
  55: 1, 56: 1, 57: 1, 58: 1, 59: 1, 60: 1, 61: 1, 62: 1, 63: 1, 64: 1,
  65: 1, 66: 1, 67: 1, 68: 2, 69: 2, 70: 2, 71: 3, 72: 3, 73: 4, 74: 4,
  75: 5, 76: 5, 77: 6, 78: 7, 79: 8, 80: 9, 81: 10, 82: 12, 83: 13, 84: 14,
  85: 16, 86: 18, 87: 19, 88: 21, 89: 23, 90: 25, 91: 27, 92: 30, 93: 32, 94: 34,
  95: 37, 96: 39, 97: 42, 98: 45, 99: 47, 100: 50, 101: 53, 102: 55, 103: 58, 104: 61,
  105: 63, 106: 66, 107: 68, 108: 70, 109: 73, 110: 75, 111: 77, 112: 79, 113: 81, 114: 82,
  115: 84, 116: 86, 117: 87, 118: 88, 119: 90, 120: 91, 121: 92, 122: 93, 123: 94, 124: 95,
  125: 95, 126: 96, 127: 96, 128: 97, 129: 97, 130: 98, 131: 98, 132: 98, 133: 99, 134: 99,
  135: 99, 136: 99, 137: 99, 138: 99, 139: 99, 140: 99, 141: 99, 142: 99, 143: 99, 144: 99, 145: 99
};

export function getPercentile(scoreRaw: number): number {
  const qi = calculateQI(scoreRaw);

  // Busca na tabela, limitando o QI entre 55 e 145
  const clampedQI = Math.max(55, Math.min(145, qi));
  return QI_PERCENTILE_MAP[clampedQI] ?? 50;
}

// Funções de embaralhamento e de pontuação por categoria
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getShuffledQuestions(): Question[] {
  return shuffleArray(QUIZ_QUESTIONS);
}

export function getCategoryScores(answers: (number | null)[], questions: Question[]): Record<string, number> {
  const categoryScores: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};
  
  questions.forEach((question, index) => {
    const category = question.category;
    const answer = answers[index];
    
    if (!categoryScores[category]) {
      categoryScores[category] = 0;
      categoryCounts[category] = 0;
    }
    
    categoryCounts[category]++;
    
    if (answer === question.correctIndex) {
      categoryScores[category]++;
    }
  });
  
  // Converte para porcentagens
  Object.keys(categoryScores).forEach(category => {
    if (categoryCounts[category] > 0) {
      categoryScores[category] = Math.round((categoryScores[category] / categoryCounts[category]) * 100);
    }
  });
  
  return categoryScores;
}