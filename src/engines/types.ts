import type { Voice } from '../a11y/voice';
import type { Op, SwitchState, TrackCmd } from '../core';
import type { EngineId, Level } from '../content/types';

/** O que um motor entrega ao terminar o puzzle. A tela final e o painel do professor usam estes dados. */
export interface PuzzleResult {
  engine: EngineId;
  attempts: number;
  errors: number;
  /** Quantas dicas foram abertas (0 a 3). */
  hintLevel: 0 | 1 | 2 | 3;
  usedSolution: boolean;
  /** Programa final (motores sem programa podem deixar vazio). */
  program: Op[];
  minBlocks: number;
  seconds: number;
  /** Estado final das alavancas (motor logic-locks). */
  switchState?: SwitchState;
  /** Programa final em árvore (motor loop-track). */
  trackProgram?: TrackCmd[];
  /** Quantos blocos o programa usa, contando os aninhados. Se faltar, vale `program.length`. */
  blocksUsed?: number;
}

export interface EngineContext {
  voice: Voice;
  /** Chame quando o aluno vencer e clicar em continuar. */
  onComplete(result: PuzzleResult): void;
}

/** Experimento da reflexão ("o que muda se...?"). Opcional por motor. */
export interface EngineExperiment {
  buttonLabel(level: Level): string;
  /** Anima o experimento dentro de `host` e devolve o texto final. */
  run(host: HTMLElement, level: Level, result: PuzzleResult): Promise<string>;
}

/**
 * Contrato de um motor de puzzle. Cada motor é dono do seu pedaço da tela e não conhece as outras telas.
 * Veja docs/ARCHITECTURE.md para criar um novo.
 */
export interface PuzzleEngine {
  id: EngineId;
  mount(host: HTMLElement, level: Level, ctx: EngineContext): void;
  /** Para animações e timers. Chamado ao sair do puzzle. */
  unmount(): void;
  experiment?: EngineExperiment;
}
