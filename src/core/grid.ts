import { DIRS, type AgentState, type Dir, type GridMap, type GridSpec, type Point } from './types';

export const DELTA: Record<Dir, readonly [number, number]> = {
  N: [0, -1],
  E: [1, 0],
  S: [0, 1],
  W: [-1, 0],
};

/** Lê a grade de texto. Lança Error com mensagem em português se a grade for inválida. */
export function parseGrid(spec: GridSpec): GridMap {
  const cells = spec.rows.map((r) => r.split(''));
  const width = cells[0]?.length ?? 0;
  if (cells.length === 0 || width === 0 || cells.some((r) => r.length !== width)) {
    throw new Error('A grade precisa ter ao menos uma linha e todas as linhas do mesmo tamanho.');
  }
  let start: Point | null = null;
  let key: Point | null = null;
  let door: Point | null = null;
  let exit: Point | null = null;
  for (let y = 0; y < cells.length; y++) {
    const row = cells[y] as string[];
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c === 'S') start = { x, y };
      if (c === 'K') key = { x, y };
      if (c === 'D') door = { x, y };
      if (c === 'E') exit = { x, y };
    }
  }
  if (!start) throw new Error('A grade precisa de um S (início).');
  if (!exit) throw new Error('A grade precisa de um E (saída).');
  return { cols: width, rows: cells.length, cells, start, key, door, exit };
}

/** Fora da grade conta como parede. */
export function tileAt(map: GridMap, x: number, y: number): string {
  return map.cells[y]?.[x] ?? '#';
}

export function initialState(map: GridMap, spec: GridSpec): AgentState {
  return { x: map.start.x, y: map.start.y, dir: spec.startDir, hasKey: false };
}

export function turn(dir: Dir, side: 'left' | 'right'): Dir {
  const i = DIRS.indexOf(dir);
  return DIRS[(i + (side === 'left' ? 3 : 1)) % 4] as Dir;
}
