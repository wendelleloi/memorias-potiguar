/**
 * Núcleo do motor route-graph (Fase 5): cidades são vértices, estradas são arestas com distância.
 * A rota do aluno é dado (lista de ids de cidades). Lógica pura, sem DOM.
 */

export interface GraphEdge {
  a: string;
  b: string;
  /** Distância da estrada, em números do jogo (inteiro positivo). */
  km: number;
}

export interface GraphSpec {
  vertices: string[];
  edges: GraphEdge[];
}

/** Estrada entre duas cidades, nos dois sentidos, ou null. */
export function edgeBetween(g: GraphSpec, a: string, b: string): GraphEdge | null {
  return g.edges.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a)) ?? null;
}

/** Vizinhas de uma cidade, com a distância até cada uma, na ordem das arestas. */
export function neighbors(g: GraphSpec, v: string): { id: string; km: number }[] {
  return g.edges.flatMap((e) => (e.a === v ? [{ id: e.b, km: e.km }] : e.b === v ? [{ id: e.a, km: e.km }] : []));
}

export const degree = (g: GraphSpec, v: string): number => neighbors(g, v).length;

export type RouteError = { type: 'empty' } | { type: 'noRoad'; from: string; to: string; index: number };

export interface RouteInfo {
  ok: boolean;
  total: number;
  /** Quantas arestas (estradas) a rota usa. */
  edges: number;
  error: RouteError | null;
}

/** Soma as estradas de uma rota (lista de cidades). Para no primeiro par sem estrada. */
export function routeInfo(g: GraphSpec, route: readonly string[]): RouteInfo {
  if (route.length === 0) return { ok: false, total: 0, edges: 0, error: { type: 'empty' } };
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const e = edgeBetween(g, route[i - 1]!, route[i]!);
    if (!e)
      return {
        ok: false,
        total,
        edges: i - 1,
        error: { type: 'noRoad', from: route[i - 1]!, to: route[i]!, index: i },
      };
    total += e.km;
  }
  return { ok: true, total, edges: route.length - 1, error: null };
}

/** Menor distância e um caminho mínimo (Dijkstra simples; os grafos do jogo são pequenos). */
export function shortestPath(g: GraphSpec, from: string, to: string): { total: number; path: string[] } | null {
  const dist = new Map<string, number>(g.vertices.map((v) => [v, Infinity]));
  const prev = new Map<string, string>();
  const todo = new Set(g.vertices);
  dist.set(from, 0);
  while (todo.size) {
    let u: string | null = null;
    for (const v of todo) if (u === null || dist.get(v)! < dist.get(u)!) u = v;
    if (u === null || dist.get(u) === Infinity) break;
    todo.delete(u);
    if (u === to) break;
    for (const n of neighbors(g, u)) {
      const alt = dist.get(u)! + n.km;
      if (alt < (dist.get(n.id) ?? Infinity)) {
        dist.set(n.id, alt);
        prev.set(n.id, u);
      }
    }
  }
  const total = dist.get(to) ?? Infinity;
  if (total === Infinity) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]!)!);
  return { total, path };
}

/** Quantas rotas diferentes (sem repetir cidade) têm a menor distância. Útil para o validador avisar empates. */
export function countShortest(g: GraphSpec, from: string, to: string): number {
  const best = shortestPath(g, from, to)?.total;
  if (best === undefined) return 0;
  let count = 0;
  const walk = (v: string, seen: Set<string>, d: number): void => {
    if (d > best) return;
    if (v === to) {
      if (d === best) count++;
      return;
    }
    for (const n of neighbors(g, v)) {
      if (seen.has(n.id)) continue;
      seen.add(n.id);
      walk(n.id, seen, d + n.km);
      seen.delete(n.id);
    }
  };
  walk(from, new Set([from]), 0);
  return count;
}

/** Todas as cidades se alcançam? */
export function isConnected(g: GraphSpec): boolean {
  const first = g.vertices[0];
  if (first === undefined) return false;
  const seen = new Set([first]);
  const stack = [first];
  while (stack.length)
    for (const n of neighbors(g, stack.pop()!)) if (!seen.has(n.id)) (seen.add(n.id), stack.push(n.id));
  return seen.size === g.vertices.length;
}

/** Menor distância da cidade `from` até cada cidade (Infinity se não houver caminho). Usada na dica visual. */
export function distancesFrom(g: GraphSpec, from: string): Map<string, number> {
  return new Map(g.vertices.map((v) => [v, v === from ? 0 : (shortestPath(g, from, v)?.total ?? Infinity)]));
}

/** Grafo sem uma estrada (experimento "e se a estrada fechar?"). */
export function withoutEdge(g: GraphSpec, a: string, b: string): GraphSpec {
  return {
    vertices: g.vertices,
    edges: g.edges.filter((e) => !((e.a === a && e.b === b) || (e.a === b && e.b === a))),
  };
}
