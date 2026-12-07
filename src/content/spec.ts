import type { GraphSpec, GridSpec, ListSpec, TrackSpec } from '../core';
import type { ListFairLevel, LoopTrackLevel, ProgramGridLevel, RouteGraphLevel } from './types';

/** Ponte entre o conteúdo (JSON) e o núcleo, que não conhece o formato das fases. */
export function gridSpec(level: ProgramGridLevel): GridSpec {
  return { rows: level.grid.rows, startDir: level.startDir, maxSteps: level.maxSteps };
}

export function trackSpec(level: LoopTrackLevel): TrackSpec {
  return { tanks: level.track.tanks, maxSteps: level.maxSteps };
}

export function listSpec(level: ListFairLevel): ListSpec {
  return { initial: level.initial, maxLength: level.maxLength, missions: level.missions };
}

export function graphSpec(level: RouteGraphLevel): GraphSpec {
  return { vertices: level.graph.vertices.map((v) => v.id), edges: level.graph.edges };
}
