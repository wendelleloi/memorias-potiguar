import type { Dir, LogicLock, LogicSwitch, Op, SwitchState } from '../core';

/**
 * Motores de puzzle. Para criar um novo (ex.: 'list-sorter'):
 * 1) acrescente o id aqui; 2) crie o tipo da fase (como ProgramGridLevel); 3) acrescente ao union `Level`;
 * 4) implemente em src/engines e registre em src/engines/index.ts; 5) estenda src/content/validate.ts.
 * Veja docs/ARCHITECTURE.md.
 */
export type EngineId = 'program-grid' | 'logic-locks';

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

/** Acrescente aqui novos tipos de minijogo (math, memory...). */
export type Minigame = TimelineMinigame | TrueFalseMinigame;

export type Experiment =
  | { type: 'moveOpToEnd'; op: Op }
  | { type: 'flipSwitch'; switchId: string };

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

export type Level = ProgramGridLevel | LogicLocksLevel;
