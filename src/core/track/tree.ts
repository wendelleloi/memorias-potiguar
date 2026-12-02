import type { TrackBlockKind, TrackCmd } from './types';

/**
 * Programa em edição: como TrackCmd, mas cada bloco tem um `id` para a interface saber qual foi clicado.
 * Funções puras de edição (inserir, remover, mover), sem DOM, para testar sem navegador.
 */
export type TreeNode =
  | { id: number; op: 'forward' | 'collect' }
  | { id: number; op: 'repeat'; times: number; body: TreeNode[] }
  | { id: number; op: 'ifSalt'; then: TreeNode[] };

/** Onde o próximo bloco entra: depois de um bloco, ou no fim da lista de dentro de um bloco (ou da raiz). */
export type Cursor = { after: number } | { into: number | 'root' };

export const childList = (n: TreeNode): TreeNode[] | null =>
  n.op === 'repeat' ? n.body : n.op === 'ifSalt' ? n.then : null;

export function makeNode(op: TrackBlockKind, id: number, times = 2): TreeNode {
  if (op === 'repeat') return { id, op, times, body: [] };
  if (op === 'ifSalt') return { id, op, then: [] };
  return { id, op };
}

export function toCmds(nodes: readonly TreeNode[]): TrackCmd[] {
  return nodes.map((n): TrackCmd => {
    if (n.op === 'repeat') return { op: 'repeat', times: n.times, body: toCmds(n.body) };
    if (n.op === 'ifSalt') return { op: 'ifSalt', then: toCmds(n.then) };
    return { op: n.op };
  });
}

export function fromCmds(cmds: readonly TrackCmd[], nextId: () => number): TreeNode[] {
  return cmds.map((c): TreeNode => {
    if (c.op === 'repeat') return { id: nextId(), op: 'repeat', times: c.times, body: fromCmds(c.body, nextId) };
    if (c.op === 'ifSalt') return { id: nextId(), op: 'ifSalt', then: fromCmds(c.then, nextId) };
    return { id: nextId(), op: c.op };
  });
}

export const countNodes = (nodes: readonly TreeNode[]): number =>
  nodes.reduce((sum, n) => sum + 1 + countNodes(childList(n) ?? []), 0);

export interface Located {
  list: TreeNode[];
  index: number;
  /** Bloco que contém a lista, ou null na raiz. */
  parent: TreeNode | null;
}

export function locate(root: TreeNode[], id: number, parent: TreeNode | null = null): Located | null {
  for (let index = 0; index < root.length; index++) {
    const n = root[index] as TreeNode;
    if (n.id === id) return { list: root, index, parent };
    const kids = childList(n);
    const found = kids ? locate(kids, id, n) : null;
    if (found) return found;
  }
  return null;
}

export function findNode(root: TreeNode[], id: number): TreeNode | null {
  const loc = locate(root, id);
  return loc ? (loc.list[loc.index] ?? null) : null;
}

/** Id do bloco no caminho `path` (o mesmo caminho que o interpretador devolve no trace). */
export function idAtPath(root: readonly TreeNode[], path: readonly number[]): number | null {
  let list: readonly TreeNode[] = root;
  let node: TreeNode | null = null;
  for (const i of path) {
    node = list[i] ?? null;
    if (!node) return null;
    list = childList(node) ?? [];
  }
  return node?.id ?? null;
}

/** Insere `node` no ponto do cursor. Devolve o novo cursor: dentro do bloco, se ele puder ter filhos. */
export function insertBlock(root: TreeNode[], cursor: Cursor, node: TreeNode): Cursor {
  let list = root;
  let at = root.length;
  if ('after' in cursor) {
    const loc = locate(root, cursor.after);
    if (loc) {
      list = loc.list;
      at = loc.index + 1;
    }
  } else if (cursor.into !== 'root') {
    const kids = childList(findNode(root, cursor.into) ?? ({ id: -1, op: 'forward' } as TreeNode));
    if (kids) {
      list = kids;
      at = kids.length;
    }
  }
  list.splice(at, 0, node);
  return childList(node) ? { into: node.id } : { after: node.id };
}

/** Remove o bloco (com tudo o que há dentro). Devolve o cursor que sobra: o irmão anterior ou o pai. */
export function removeBlock(root: TreeNode[], id: number): Cursor {
  const loc = locate(root, id);
  if (!loc) return { into: 'root' };
  loc.list.splice(loc.index, 1);
  const before = loc.list[loc.index - 1];
  if (before) return { after: before.id };
  return { into: loc.parent?.id ?? 'root' };
}

/** Troca o bloco de lugar com o vizinho da mesma lista. Devolve false se não houver vizinho. */
export function moveBlock(root: TreeNode[], id: number, delta: -1 | 1): boolean {
  const loc = locate(root, id);
  if (!loc) return false;
  const to = loc.index + delta;
  const a = loc.list[loc.index];
  const b = loc.list[to];
  if (!a || !b) return false;
  loc.list[loc.index] = b;
  loc.list[to] = a;
  return true;
}
