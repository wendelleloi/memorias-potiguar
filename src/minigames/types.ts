import type { Voice } from '../a11y/voice';

export interface MinigameContext {
  voice: Voice;
  /** Chame quando o aluno terminar o minijogo. */
  onDone(): void;
}
