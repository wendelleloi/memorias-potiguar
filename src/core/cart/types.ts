import type { Dir, Point } from '../types';

/**
 * Núcleo do "carrinho de sal" (Fase 3): grade com montes de sal, programa com repetição e condição.
 * O programa é uma árvore de dados (AST em JSON), nunca código executável. O editor Blockly só gera essa árvore.
 */

export type CartOp = 'forward' | 'turnLeft' | 'turnRight' | 'collect';
export const CART_OPS: readonly CartOp[] = ['forward', 'turnLeft', 'turnRight', 'collect'];

/** Condições que o "se" entende. Hoje só uma: há sal na casa do carrinho. */
export type CartCond = 'saltHere';
export const CART_CONDS: readonly CartCond[] = ['saltHere'];

/** `id` é opcional e só serve para a interface destacar o bloco que está rodando. */
export type CartStmt =
  | { type: 'op'; op: CartOp; id?: string }
  | { type: 'repeat'; times: number; body: CartStmt[]; id?: string }
  | { type: 'if'; cond: CartCond; body: CartStmt[]; id?: string };

export interface CartSpec {
  /** Uma string por linha. # parede, . trilho, S início, E depósito, $ monte de sal. */
  rows: string[];
  startDir: Dir;
  /** Limite de passos executados (protege contra repetições muito longas). */
  maxSteps?: number;
}

export interface CartMap {
  cols: number;
  rows: number;
  cells: string[][];
  start: Point;
  depot: Point;
  /** Posições dos montes de sal, como "x,y". */
  salt: string[];
}

export interface CartState extends Point {
  dir: Dir;
  /** Montes já coletados, como "x,y". */
  collected: string[];
}

export type CartEvent =
  | { type: 'move' }
  | { type: 'turn'; side: 'left' | 'right' }
  | { type: 'bump' }
  | { type: 'collect' }
  | { type: 'nothing' }
  | { type: 'check'; cond: CartCond; value: boolean }
  | { type: 'limit' };

/** Um quadro do filme. `id` é o bloco que gerou o passo (para destacar no editor). */
export interface CartTraceEntry {
  id?: string;
  before: CartState;
  after: CartState;
  ev: CartEvent;
}

/**
 * success: chegou ao depósito com todo o sal.
 * leftSalt: chegou ao depósito, mas ficou sal para trás.
 * incomplete: o programa acabou longe do depósito.
 * error: bateu no fim do trilho ou passou do limite de passos.
 */
export type CartStatus = 'success' | 'leftSalt' | 'incomplete' | 'error';

export interface CartRunResult {
  trace: CartTraceEntry[];
  status: CartStatus;
  reason: CartEvent | null;
  final: CartState;
  /** Quantos montes de sal existem na grade. */
  totalSalt: number;
}
