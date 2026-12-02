/**
 * Núcleo do motor loop-track (carrinho de sal): repetição e condição.
 * O programa do aluno é uma árvore de dados (AST em JSON), nunca código executável.
 */

export type TrackBlockKind = 'forward' | 'collect' | 'repeat' | 'ifSalt';
export const TRACK_BLOCKS: readonly TrackBlockKind[] = ['forward', 'collect', 'repeat', 'ifSalt'];

export type TrackCmd =
  | { op: 'forward' }
  | { op: 'collect' }
  | { op: 'repeat'; times: number; body: TrackCmd[] }
  | { op: 'ifSalt'; then: TrackCmd[] };

/** O que o núcleo precisa saber de uma fase do motor loop-track. */
export interface TrackSpec {
  /** Um caractere por tanque: "." vazio, "T" tem sal. O carrinho começa no primeiro tanque. */
  tanks: string;
  /** Limite de comandos executados e repetições, para impedir execuções gigantes. */
  maxSteps?: number;
}

export interface TrackMap {
  length: number;
  /** salt[i] é true quando o tanque i começa com sal. */
  salt: boolean[];
  totalSalt: number;
}

export interface TrackState {
  /** Tanque onde o carrinho está (0 é o primeiro). */
  pos: number;
  /** remaining[i] é true enquanto o tanque i ainda tem sal. */
  remaining: boolean[];
  /** Quantos montes de sal já foram coletados. */
  taken: number;
}

export type TrackEvent =
  | { type: 'move' }
  | { type: 'collect' }
  | { type: 'check'; salt: boolean }
  /** Passou do último tanque. */
  | { type: 'bump' }
  /** Tentou coletar onde não há sal. */
  | { type: 'empty' }
  | { type: 'limit' };

/** Um quadro do "filme" da execução. */
export interface TrackTraceEntry {
  /** Caminho do bloco na árvore: índice na lista raiz, depois no corpo do bloco, e assim por diante. */
  path: number[];
  op: 'forward' | 'collect' | 'ifSalt';
  before: TrackState;
  after: TrackState;
  ev: TrackEvent;
}

export type TrackRunStatus = 'success' | 'incomplete' | 'error';

export interface TrackRunResult {
  trace: TrackTraceEntry[];
  status: TrackRunStatus;
  /** Evento que causou o erro, quando status = 'error'. */
  reason: TrackEvent | null;
  final: TrackState;
}
