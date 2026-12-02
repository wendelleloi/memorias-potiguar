import type { GridSpec, LogicLocksSpec, TrackSpec } from '../core';
import type { LogicLocksLevel, LoopTrackLevel, ProgramGridLevel } from './types';

/** Ponte entre o conteúdo (JSON) e o núcleo, que não conhece o formato das fases. */
export function gridSpec(level: ProgramGridLevel): GridSpec {
  return { rows: level.grid.rows, startDir: level.startDir, maxSteps: level.maxSteps };
}

export function trackSpec(level: LoopTrackLevel): TrackSpec {
  return { tanks: level.track.tanks, maxSteps: level.maxSteps };
}

export function logicLocksSpec(level: LogicLocksLevel): LogicLocksSpec {
  return { switches: level.switches, locks: level.locks };
}
