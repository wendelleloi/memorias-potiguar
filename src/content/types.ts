import type { CartStmt, Dir, LogicLock, LogicSwitch, Op, SwitchState } from '../core';

/**
 * Motores de puzzle. Para criar um novo (ex.: 'list-sorter'):
 * 1) acrescente o id aqui; 2) crie o tipo da fase (como ProgramGridLevel); 3) acrescente ao union `Level`;
 * 4) implemente em src/engines e registre em src/engines/index.ts; 5) estenda src/content/validate.ts.
 * Veja docs/ARCHITECTURE.md.
 */
export type EngineId = 'program-grid' | 'logic-locks' | 'salt-cart';

export interface SkillRef {
  /** Código da BNCC Computação. Mantenha verify: true até alguém conferir. */
  code: string;
  label: string;
  verify: boolean;
}

export interface Hint {
  level: 1 | 2 | 3;
  type: 'concept' | 'visual' | 'solution';
  text: string;
}

export interface TimelineEvent {
  text: string;
  year: number;
  date: string;
}

export interface TimelineMinigame {
  type: 'timeline';
  instruction: string;
  /** Fonte aberta dos fatos. Obrigatória. */
  source: string;
  /** Já na ordem cronológica correta. */
  events: TimelineEvent[];
  /** Ordem inicial embaralhada: permutação dos índices de events, nunca igual à correta. */
  shuffle: number[];
}

export interface TrueFalseStatement {
  text: string;
  answer: boolean;
  explanation: string;
}

export interface TrueFalseMinigame {
  type: 'truefalse';
  instruction: string;
  /** Fonte aberta dos fatos. Obrigatória. */
  source: string;
  statements: TrueFalseStatement[];
}

export interface MathQuestion {
  text: string;
  /** Resposta: número inteiro. */
  answer: number;
  /** Palavra depois do campo de resposta (ex.: "sacas", "viagens"). */
  unit: string;
  /** Pista mostrada quando a resposta ainda não está certa. Nunca entrega o número. */
  hint: string;
  /** Explicação mostrada ao acertar (ex.: "6 viagens × 4 sacas = 24 sacas."). */
  explanation: string;
}

/** Minijogo de contas (multiplicação e divisão) ligadas à história da fase. */
export interface MathMinigame {
  type: 'math';
  instruction: string;
  /** Fonte aberta dos fatos citados no contexto. Os números das contas podem ser fictícios, se o texto disser. */
  source: string;
  questions: MathQuestion[];
}

/** Acrescente aqui novos tipos de minijogo (memory...). */
export type Minigame = TimelineMinigame | TrueFalseMinigame | MathMinigame;

export type Experiment =
  | { type: 'moveOpToEnd'; op: Op }
  | { type: 'flipSwitch'; switchId: string };

/**
 * Foto real do lugar, com crédito. O arquivo fica em public/fotos/ e é servido pelo próprio jogo (funciona offline).
 * Licenças aceitas: CC0, Domínio público, CC BY e CC BY-SA (veja CREDITS.md).
 */
export interface Photo {
  /** Nome do arquivo em public/fotos/, ex.: "01-natal-forte.jpg". Até 1280 px de largura e cerca de 200 KB. */
  file: string;
  /** Texto alternativo: descreve o lugar para quem usa leitor de tela. */
  alt: string;
  author: string;
  /** Ex.: "CC0", "Domínio público", "CC BY 2.0", "CC BY-SA 4.0". */
  license: string;
  /** Página do arquivo na fonte (ex.: Wikimedia Commons). */
  url: string;
}

export interface LevelBase {
  schemaVersion: 1;
  /** NN-cidade-tema, igual ao nome da pasta. */
  id: string;
  engine: EngineId;
  order: number;
  title: string;
  city: string;
  skills: SkillRef[];
  interdisciplinary: string[];
  story: { intro: string[]; place: string };
  goal: string;
  hints: [Hint, Hint, Hint];
  minigame: Minigame;
  reflection: { question: string; prompt: string; experiment?: Experiment };
  album: { title: string; text: string; /** chave em src/ui/art.ts */ art: string };
  /** Opcional. Aparece na história e substitui a ilustração no álbum. */
  photo?: Photo;
  assessment: { rubric: string[]; discussion: string[] };
}

export interface SolutionNote {
  from: number;
  to: number;
  text: string;
}

export interface ProgramGridLevel extends LevelBase {
  engine: 'program-grid';
  grid: { rows: string[] };
  legend: Record<string, string>;
  startDir: Dir;
  allowedBlocks: Op[];
  maxBlocks: number;
  maxSteps: number;
  goalCondition: { type: 'reach'; target: 'E' };
  /** Obrigatória e verificada nos testes: precisa vencer a fase. */
  solution: Op[];
  solutionNotes: SolutionNote[];
}

export interface LogicSolutionNote {
  switchId: string;
  value: boolean;
  text: string;
}

export interface LogicLocksLevel extends LevelBase {
  engine: 'logic-locks';
  switches: LogicSwitch[];
  locks: LogicLock[];
  /** Obrigatória e verificada nos testes: precisa abrir todas as trancas. */
  solution: SwitchState;
  solutionNotes: LogicSolutionNote[];
}

/** Blocos da caixa de ferramentas do motor salt-cart. */
export type CartBlockKind = 'forward' | 'turnLeft' | 'turnRight' | 'collect' | 'repeat' | 'ifSalt';

/** Fase 3: carrinho de sal programado com blocos (Blockly), com repetição e condição. */
export interface SaltCartLevel extends LevelBase {
  engine: 'salt-cart';
  /** # água da salina, . trilho, S início, E depósito, $ monte de sal. */
  grid: { rows: string[] };
  legend: Record<string, string>;
  startDir: Dir;
  allowedBlocks: CartBlockKind[];
  /** Limite de blocos: pequeno o bastante para exigir "repita". */
  maxBlocks: number;
  maxSteps: number;
  /** Obrigatória e verificada nos testes: precisa levar todo o sal ao depósito. */
  solution: CartStmt[];
  /** Explicação da solução, uma frase por parte do programa (dica 3). */
  solutionNotes: string[];
}

export type Level = ProgramGridLevel | LogicLocksLevel | SaltCartLevel;
