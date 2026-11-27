/**
 * Tipos do núcleo. Regra de ouro: nada em `src/core` pode importar DOM, CSS ou conteúdo.
 * Assim a lógica do jogo roda em testes (Node) e em qualquer interface.
 */

export type Dir = 'N' | 'E' | 'S' | 'W';
export const DIRS: readonly Dir[] = ['N', 'E', 'S', 'W'];

export type Op = 'forward' | 'turnLeft' | 'turnRight' | 'pickKey';
export const OPS: readonly Op[] = ['forward', 'turnLeft', 'turnRight', 'pickKey'];

export interface Point {
  x: number;
  y: number;
}

/** O que o núcleo precisa saber de uma fase do motor program-grid. */
export interface GridSpec {
  /** Uma string por linha. # parede, . chão, S início, K chave, D porta, E saída. */
  rows: string[];
  startDir: Dir;
  /** Limite de passos para impedir execuções sem fim (futuro: laços). */
  maxSteps?: number;
}

export interface GridMap {
  cols: number;
  rows: number;
  cells: string[][];
  start: Point;
  key: Point | null;
  door: Point | null;
  exit: Point;
}

export interface AgentState extends Point {
  dir: Dir;
  hasKey: boolean;
}

export type StepEvent =
  | { type: 'move' }
  | { type: 'turn'; side: 'left' | 'right' }
  | { type: 'bump'; what: 'wall' | 'door' }
  | { type: 'pick' }
  | { type: 'nothing' }
  | { type: 'limit' };

export interface StepOutcome {
  state: AgentState;
  event: StepEvent;
  /** true quando o programa deve parar (bateu na parede, porta trancada...). */
  fail: boolean;
}

/** Um quadro do "filme" da execução. A interface só precisa animar esses quadros. */
export interface TraceEntry {
  /** Índice do comando no programa. */
  i: number;
  op: Op;
  before: AgentState;
  after: AgentState;
  ev: StepEvent;
}

export type RunStatus = 'success' | 'incomplete' | 'error';

export interface RunResult {
  trace: TraceEntry[];
  status: RunStatus;
  /** Evento que causou o erro, quando status = 'error'. */
  reason: StepEvent | null;
  final: AgentState;
}
