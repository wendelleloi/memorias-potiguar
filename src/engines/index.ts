import type { EngineId } from '../content/types';
import { programGridEngine } from './program-grid';
import type { PuzzleEngine } from './types';

/**
 * Registro de motores. Ao criar um motor novo, registre aqui.
 * O TypeScript avisa se um EngineId ficar sem implementação.
 */
const ENGINES: Record<EngineId, PuzzleEngine> = {
  'program-grid': programGridEngine,
};

export const getEngine = (id: EngineId): PuzzleEngine => ENGINES[id];
export type { EngineContext, PuzzleEngine, PuzzleResult } from './types';
