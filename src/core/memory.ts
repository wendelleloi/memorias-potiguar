/**
 * Regras do jogo da memória (minijogo da Fase 4). Lógica pura: embaralhar e conferir pares.
 * Sem tempo e sem contagem de erros (AGENTS: erro só gera feedback).
 */

export interface MemoryState {
  /** Para cada carta, o id do par. */
  cards: string[];
  /** Cartas viradas agora (no máximo 2). */
  open: number[];
  /** Ids dos pares já formados. */
  matched: string[];
}

/** Embaralha de forma determinística a partir de `seed` (o mesmo seed dá a mesma mesa; bom para testes). */
export function shuffleCards(pairIds: readonly string[], seed: number): string[] {
  const cards = pairIds.flatMap((id) => [id, id]);
  let s = seed >>> 0 || 1;
  for (let i = cards.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [cards[i], cards[j]] = [cards[j]!, cards[i]!];
  }
  return cards;
}

export const newMemory = (cards: string[]): MemoryState => ({ cards, open: [], matched: [] });

export type FlipEvent =
  | { type: 'ignored' }
  | { type: 'first'; id: string }
  | { type: 'match'; id: string }
  | { type: 'miss'; a: string; b: string };

/**
 * Vira a carta `i`. Com duas viradas e sem par, a próxima jogada fecha as duas antes de abrir a nova
 * (assim o aluno tem o tempo que quiser para olhar).
 */
export function flip(state: MemoryState, i: number): { state: MemoryState; ev: FlipEvent } {
  const id = state.cards[i];
  if (id === undefined || state.matched.includes(id) || state.open.includes(i))
    return { state, ev: { type: 'ignored' } };
  const open = state.open.length >= 2 ? [] : state.open;
  if (open.length === 0) return { state: { ...state, open: [i] }, ev: { type: 'first', id } };
  const other = state.cards[open[0]!]!;
  if (other === id) {
    return { state: { ...state, open: [], matched: [...state.matched, id] }, ev: { type: 'match', id } };
  }
  return { state: { ...state, open: [open[0]!, i] }, ev: { type: 'miss', a: other, b: id } };
}

export const memoryDone = (state: MemoryState): boolean => state.matched.length * 2 === state.cards.length;
