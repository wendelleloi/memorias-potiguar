import type { EngineId } from '../content/types';
import { decomposeEngine } from './decompose';
import { listFairEngine } from './list-fair';
import { logicLocksEngine } from './logic-locks';
import { loopTrackEngine } from './loop-track';
import { programGridEngine } from './program-grid';
import { routeGraphEngine } from './route-graph';
import type { PuzzleEngine } from './types';

/**
 * Registro de motores. Ao criar um motor novo, registre aqui.
 * O TypeScript avisa se um EngineId ficar sem implementação.
 */
const ENGINES: Record<EngineId, PuzzleEngine> = {
  'program-grid': programGridEngine,
  'logic-locks': logicLocksEngine,
  'loop-track': loopTrackEngine,
  'list-fair': listFairEngine,
  'route-graph': routeGraphEngine,
  decompose: decomposeEngine,
};

export const getEngine = (id: EngineId): PuzzleEngine => ENGINES[id];
export type { EngineContext, PuzzleEngine, PuzzleResult } from './types';
