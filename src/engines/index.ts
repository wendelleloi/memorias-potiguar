import type { EngineId } from '../content/types';
import { logicLocksEngine } from './logic-locks';
import { programGridEngine } from './program-grid';
import { saltCartEngine } from './salt-cart';
import type { PuzzleEngine } from './types';

/**
 * Registro de motores. Ao criar um motor novo, registre aqui.
 * O TypeScript avisa se um EngineId ficar sem implementação.
 */
const ENGINES: Record<EngineId, PuzzleEngine> = {
  'program-grid': programGridEngine,
  'logic-locks': logicLocksEngine,
  'salt-cart': saltCartEngine,
};

export const getEngine = (id: EngineId): PuzzleEngine => ENGINES[id];
export type { EngineContext, PuzzleEngine, PuzzleResult } from './types';
