import { DELTA, turn } from '../grid';
import type { Point } from '../types';
import type {
  CartEvent,
  CartMap,
  CartRunResult,
  CartSpec,
  CartState,
  CartStatus,
  CartStmt,
  CartTraceEntry,
} from './types';

const DEFAULT_MAX_STEPS = 200;
const key = (p: Point): string => `${p.x},${p.y}`;

/** Lê a grade do carrinho. Lança Error com mensagem em português se a grade for inválida. */
export function parseCartGrid(spec: CartSpec): CartMap {
  const cells = spec.rows.map((r) => r.split(''));
  const width = cells[0]?.length ?? 0;
  if (cells.length === 0 || width === 0 || cells.some((r) => r.length !== width)) {
    throw new Error('A grade precisa ter ao menos uma linha e todas as linhas do mesmo tamanho.');
  }
  let start: Point | null = null;
  let depot: Point | null = null;
  const salt: string[] = [];
  cells.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c === 'S') start = { x, y };
      if (c === 'E') depot = { x, y };
      if (c === '$') salt.push(key({ x, y }));
    }),
  );
  if (!start) throw new Error('A grade precisa de um S (início do carrinho).');
  if (!depot) throw new Error('A grade precisa de um E (depósito).');
  return { cols: width, rows: cells.length, cells, start, depot, salt };
}

const tile = (map: CartMap, x: number, y: number): string => map.cells[y]?.[x] ?? '#';

export function initialCartState(map: CartMap, spec: CartSpec): CartState {
  return { x: map.start.x, y: map.start.y, dir: spec.startDir, collected: [] };
}

/** Há sal ainda não coletado na casa do carrinho? */
export function saltHere(map: CartMap, state: CartState): boolean {
  const k = key(state);
  return map.salt.includes(k) && !state.collected.includes(k);
}

/** Executa um comando simples. Função pura. */
export function cartStep(
  map: CartMap,
  state: CartState,
  op: CartStmt & { type: 'op' },
): { state: CartState; ev: CartEvent; fail: boolean } {
  switch (op.op) {
    case 'turnLeft':
      return { state: { ...state, dir: turn(state.dir, 'left') }, ev: { type: 'turn', side: 'left' }, fail: false };
    case 'turnRight':
      return { state: { ...state, dir: turn(state.dir, 'right') }, ev: { type: 'turn', side: 'right' }, fail: false };
    case 'forward': {
      const [dx, dy] = DELTA[state.dir];
      const nx = state.x + dx;
      const ny = state.y + dy;
      if (tile(map, nx, ny) === '#') return { state, ev: { type: 'bump' }, fail: true };
      return { state: { ...state, x: nx, y: ny }, ev: { type: 'move' }, fail: false };
    }
    case 'collect':
      if (saltHere(map, state)) {
        return { state: { ...state, collected: [...state.collected, key(state)] }, ev: { type: 'collect' }, fail: false };
      }
      return { state, ev: { type: 'nothing' }, fail: false };
  }
}

class Stop extends Error {
  constructor(readonly status: CartStatus) {
    super(status);
  }
}

/**
 * Executa o programa (árvore) e devolve o filme. Chegar ao depósito encerra a execução:
 * com todo o sal é vitória; com sal faltando, "ficou sal para trás".
 * O "se" também entra no filme (evento `check`), para a interface mostrar a pergunta e a resposta.
 */
export function runCart(spec: CartSpec, program: readonly CartStmt[]): CartRunResult {
  const map = parseCartGrid(spec);
  const max = spec.maxSteps ?? DEFAULT_MAX_STEPS;
  let state = initialCartState(map, spec);
  const trace: CartTraceEntry[] = [];
  let reason: CartEvent | null = null;

  const push = (id: string | undefined, after: CartState, ev: CartEvent): void => {
    if (trace.length >= max) {
      reason = { type: 'limit' };
      throw new Stop('error');
    }
    trace.push({ id, before: state, after, ev });
    state = after;
  };

  const exec = (list: readonly CartStmt[]): void => {
    for (const s of list) {
      if (s.type === 'op') {
        const out = cartStep(map, state, s);
        push(s.id, out.state, out.ev);
        if (out.fail) {
          reason = out.ev;
          throw new Stop('error');
        }
        if (state.x === map.depot.x && state.y === map.depot.y) {
          throw new Stop(state.collected.length === map.salt.length ? 'success' : 'leftSalt');
        }
      } else if (s.type === 'repeat') {
        for (let n = 0; n < s.times; n++) exec(s.body);
      } else {
        const value = saltHere(map, state);
        push(s.id, state, { type: 'check', cond: s.cond, value });
        if (value) exec(s.body);
      }
    }
  };

  let status: CartStatus = 'incomplete';
  try {
    exec(program);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    status = e.status;
  }
  return { trace, status, reason, final: state, totalSalt: map.salt.length };
}

/** Quantos blocos o programa usa (cada comando, repetição e "se" conta 1). */
export function countBlocks(program: readonly CartStmt[]): number {
  return program.reduce((n, s) => n + 1 + (s.type === 'op' ? 0 : countBlocks(s.body)), 0);
}
