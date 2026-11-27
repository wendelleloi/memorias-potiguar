import type { Dir, Op } from '../core';

/**
 * Motores de puzzle. Para criar um novo (ex.: 'logic-locks'):
 * 1) acrescente o id aqui; 2) crie o tipo da fase (como ProgramGridLevel); 3) acrescente ao union `Level`;
 * 4) implemente em src/engines e registre em src/engines/index.ts; 5) estenda src/content/validate.ts.
 * Veja docs/ARCHITECTURE.md.
 */
export type EngineId = 'program-grid';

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

/** Acrescente aqui novos tipos de minijogo (truefalse, math, memory...). */
export type Minigame = TimelineMinigame;

export interface Experiment {
  type: 'moveOpToEnd';
  op: Op;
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

/** Quando houver mais motores: `export type Level = ProgramGridLevel | LogicLocksLevel | ...` */
export type Level = ProgramGridLevel;
