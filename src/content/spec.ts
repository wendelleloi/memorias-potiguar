import type { GridSpec } from '../core';
import type { ProgramGridLevel } from './types';

/** Ponte entre o conteúdo (JSON) e o núcleo, que não conhece o formato das fases. */
export function gridSpec(level: ProgramGridLevel): GridSpec {
  return { rows: level.grid.rows, startDir: level.startDir, maxSteps: level.maxSteps };
}
