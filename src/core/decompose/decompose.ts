/**
 * Núcleo do motor decompose (Fase 6): um problema grande é quebrado em partes, e cada parte usa uma habilidade.
 * Também traz as operações de "colocar em ordem" usadas no motor e no minijogo do fluxograma. Lógica pura, sem DOM.
 */

/** As quatro habilidades da jornada, uma por tipo de parte. */
export const SKILL_KINDS = ['sequencia', 'logica', 'lista', 'grafo'] as const;
export type SkillKind = (typeof SKILL_KINDS)[number];

export const isSkillKind = (v: unknown): v is SkillKind => SKILL_KINDS.includes(v as SkillKind);

/** Ids das partes classificadas errado (ou sem resposta), na ordem de `expected`. */
export function wrongClassifications(
  expected: readonly { id: string; skill: SkillKind }[],
  answers: Readonly<Record<string, SkillKind | ''>>,
): string[] {
  return expected.filter((p) => answers[p.id] !== p.skill).map((p) => p.id);
}

/** Move um item de `from` para `to` (posições a partir de 0). Fora dos limites, devolve uma cópia sem mudança. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const out = [...list];
  if (from < 0 || from >= out.length || to < 0 || to >= out.length || from === to) return out;
  const [item] = out.splice(from, 1);
  out.splice(to, 0, item as T);
  return out;
}

/** Aplica uma permutação de índices: `order[i]` é o índice em `items` de quem fica na posição i. */
export const applyOrder = <T>(items: readonly T[], order: readonly number[]): T[] => order.map((i) => items[i] as T);

/** É uma permutação de 0..n-1? */
export function isPermutation(order: readonly unknown[], n: number): boolean {
  return (
    order.length === n &&
    [...order]
      .map(Number)
      .sort((a, b) => a - b)
      .every((v, i) => v === i)
  );
}

/** Posições (a partir de 0) onde a ordem atual difere da certa. `current` são índices na lista certa. */
export const wrongPositions = (current: readonly number[]): number[] => current.flatMap((v, i) => (v === i ? [] : [i]));

export const inOrder = (current: readonly number[]): boolean => wrongPositions(current).length === 0;
