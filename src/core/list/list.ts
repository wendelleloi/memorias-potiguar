/**
 * Núcleo do motor list-fair (Fase 4): uma lista de peças com posições numeradas a partir de 1.
 * As operações do aluno são dados (`ListOp`), nunca código. Lógica pura, sem DOM.
 */

export type ListOp =
  { op: 'insert'; item: string; at: number } | { op: 'remove'; at: number } | { op: 'find'; item: string };

export type ListMission =
  /** Cumpre quando a lista fica igual a `target`. */
  | { type: 'edit'; text: string; target: string[] }
  /** Cumpre quando o aluno busca `item` (e ele existe na lista). */
  | { type: 'find'; text: string; item: string };

export interface ListSpec {
  initial: string[];
  /** Tamanho máximo da barraca. Inserir numa lista cheia é erro com explicação. */
  maxLength: number;
  missions: ListMission[];
}

export type ListError =
  | { type: 'badPosition'; at: number; max: number }
  | { type: 'full'; max: number }
  | { type: 'notFound'; item: string; looked: number };

export interface ApplyResult {
  list: string[];
  /** Posições olhadas pela busca, em ordem (1, 2, 3...). Vazio nas outras operações. */
  looked: number[];
  /** Posição onde a busca achou a peça, ou null. */
  found: number | null;
  error: ListError | null;
}

/** Aplica uma operação. Em caso de erro, a lista fica como estava. */
export function applyOp(list: readonly string[], op: ListOp, maxLength: number): ApplyResult {
  const same = (error: ListError | null, looked: number[] = [], found: number | null = null): ApplyResult => ({
    list: [...list],
    looked,
    found,
    error,
  });
  if (op.op === 'insert') {
    if (list.length >= maxLength) return same({ type: 'full', max: maxLength });
    // Pode inserir no fim (posição tamanho + 1), mas não deixar buraco.
    if (!Number.isInteger(op.at) || op.at < 1 || op.at > list.length + 1) {
      return same({ type: 'badPosition', at: op.at, max: list.length + 1 });
    }
    const out = [...list];
    out.splice(op.at - 1, 0, op.item);
    return { list: out, looked: [], found: null, error: null };
  }
  if (op.op === 'remove') {
    if (!Number.isInteger(op.at) || op.at < 1 || op.at > list.length) {
      return same({ type: 'badPosition', at: op.at, max: list.length });
    }
    const out = [...list];
    out.splice(op.at - 1, 1);
    return { list: out, looked: [], found: null, error: null };
  }
  // Busca linear: olha da posição 1 em diante e para ao achar.
  const looked: number[] = [];
  for (let i = 0; i < list.length; i++) {
    looked.push(i + 1);
    if (list[i] === op.item) return same(null, looked, i + 1);
  }
  return same({ type: 'notFound', item: op.item, looked: looked.length }, looked);
}

export const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/** A missão está cumprida depois desta operação? */
export function missionDone(
  mission: ListMission,
  list: readonly string[],
  last: ApplyResult | null,
  lastOp: ListOp | null,
): boolean {
  if (mission.type === 'edit') return sameList(list, mission.target);
  return lastOp?.op === 'find' && lastOp.item === mission.item && last?.found !== null && last?.error === null;
}

export interface MissionRun {
  /** Lista ao fim da missão (ou no ponto do erro). */
  list: string[];
  done: boolean;
  /** Primeiro erro, se houve. */
  error: ListError | null;
  steps: ApplyResult[];
}

/** Executa uma lista de operações para uma missão, a partir de `list`. Para no primeiro erro. */
export function runMission(
  spec: ListSpec,
  index: number,
  start: readonly string[],
  ops: readonly ListOp[],
): MissionRun {
  const mission = spec.missions[index];
  if (!mission) throw new Error(`Missão ${index + 1} não existe.`);
  let list = [...start];
  const steps: ApplyResult[] = [];
  let done = mission.type === 'edit' && sameList(list, mission.target);
  for (const op of ops) {
    const r = applyOp(list, op, spec.maxLength);
    steps.push(r);
    if (r.error) return { list, done: false, error: r.error, steps };
    list = r.list;
    done = missionDone(mission, list, r, op);
  }
  return { list, done, error: null, steps };
}

/** Executa a solução inteira (uma lista de operações por missão). Útil para validar o conteúdo. */
export function runAllMissions(
  spec: ListSpec,
  solution: readonly (readonly ListOp[])[],
): { done: boolean[]; final: string[] } {
  let list = [...spec.initial];
  const done: boolean[] = [];
  spec.missions.forEach((_, i) => {
    const r = runMission(spec, i, list, solution[i] ?? []);
    done.push(r.done);
    list = r.list;
  });
  return { done, final: list };
}

/** Itens que aparecem mais de uma vez. */
export const duplicates = (list: readonly string[]): string[] => [
  ...new Set(list.filter((x, i) => list.indexOf(x) !== i)),
];
