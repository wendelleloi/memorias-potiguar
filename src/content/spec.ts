import type { CartSpec, GridSpec, LogicLocksSpec } from '../core';
import type { LogicLocksLevel, ProgramGridLevel, SaltCartLevel } from './types';

/** Ponte entre o conteúdo (JSON) e o núcleo, que não conhece o formato das fases. */
export function gridSpec(level: ProgramGridLevel): GridSpec {
  return { rows: level.grid.rows, startDir: level.startDir, maxSteps: level.maxSteps };
}

export function logicLocksSpec(level: LogicLocksLevel): LogicLocksSpec {
  return { switches: level.switches, locks: level.locks };
}

export function cartSpec(level: SaltCartLevel): CartSpec {
  return { rows: level.grid.rows, startDir: level.startDir, maxSteps: level.maxSteps };
}
