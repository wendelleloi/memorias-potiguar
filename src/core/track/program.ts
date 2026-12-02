import type { TrackCmd } from './types';

/** Lista de filhos de um bloco (vazia para blocos simples). */
export function childrenOf(cmd: TrackCmd): TrackCmd[] {
  if (cmd.op === 'repeat') return cmd.body;
  if (cmd.op === 'ifSalt') return cmd.then;
  return [];
}

/** Todos os blocos em pré-ordem (o bloco, depois os filhos). */
export function flatten(program: readonly TrackCmd[]): TrackCmd[] {
  return program.flatMap((c) => [c, ...flatten(childrenOf(c))]);
}

/** Quantos blocos o programa usa, contando os que estão dentro de outros. */
export function countBlocks(program: readonly TrackCmd[]): number {
  return flatten(program).length;
}

/**
 * Tamanho do trabalho sem repetição: quantos comandos "andar" e "coletar" teriam de ser escritos
 * um por um, supondo que todas as condições valham. O bloco "se houver sal" não conta.
 */
export function unrolledSize(program: readonly TrackCmd[]): number {
  return program.reduce((sum, c) => {
    if (c.op === 'repeat') return sum + c.times * unrolledSize(c.body);
    if (c.op === 'ifSalt') return sum + unrolledSize(c.then);
    return sum + 1;
  }, 0);
}

/** Bloco que fica no caminho `path`, ou null. */
export function nodeAt(program: readonly TrackCmd[], path: readonly number[]): TrackCmd | null {
  let list: readonly TrackCmd[] = program;
  let node: TrackCmd | null = null;
  for (const i of path) {
    node = list[i] ?? null;
    if (!node) return null;
    list = childrenOf(node);
  }
  return node;
}

/** Troca cada "se houver sal" pelo que está dentro dele (a coleta passa a valer sempre). */
export function removeConditions(program: readonly TrackCmd[]): TrackCmd[] {
  return program.flatMap((c): TrackCmd[] => {
    if (c.op === 'ifSalt') return removeConditions(c.then);
    if (c.op === 'repeat') return [{ ...c, body: removeConditions(c.body) }];
    return [c];
  });
}

export const hasCondition = (program: readonly TrackCmd[]): boolean => flatten(program).some((c) => c.op === 'ifSalt');
