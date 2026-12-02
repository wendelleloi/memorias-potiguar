import type { GraphVertex } from '../content/types';
import { esc } from './dom';

export interface GraphDrawing {
  vertices: GraphVertex[];
  edges: { a: string; b: string; km?: number }[];
  /** Rota destacada (ids na ordem). As estradas usadas ficam grossas e tracejadas, com o número do passo. */
  route?: readonly string[];
  /** Cidade onde o aluno está agora. Recebe a etiqueta "você". */
  current?: string | null;
  /** Cidade de chegada. Recebe a etiqueta "chegada". */
  goal?: string;
  /** Texto extra embaixo de cada cidade (ex.: a dica com a menor distância). */
  notes?: ReadonlyMap<string, string>;
  /** Estrada fechada no experimento: desenhada com um X. */
  closed?: { a: string; b: string } | null;
  label: string;
}

const same = (e: { a: string; b: string }, a: string, b: string) =>
  (e.a === a && e.b === b) || (e.a === b && e.b === a);

/**
 * Desenha um grafo em SVG. As cidades ficam em 0..400 x 0..300; a margem extra é para os nomes. Nada depende só de cor: a rota é tracejada e numerada,
 * a cidade atual e a chegada têm etiqueta escrita.
 */
export function graphSvg(d: GraphDrawing): string {
  const pos = new Map(d.vertices.map((v) => [v.id, v]));
  const route = d.route ?? [];
  const step = (e: { a: string; b: string }): number => {
    for (let i = 1; i < route.length; i++) if (same(e, route[i - 1]!, route[i]!)) return i;
    return 0;
  };
  const edges = d.edges
    .map((e) => {
      const p = pos.get(e.a);
      const q = pos.get(e.b);
      if (!p || !q) return '';
      const n = step(e);
      const mx = (p.x + q.x) / 2;
      const my = (p.y + q.y) / 2;
      const closed = d.closed && same(e, d.closed.a, d.closed.b);
      const line = `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="g-edge${n ? ' on' : ''}${closed ? ' closed' : ''}"/>`;
      const km =
        e.km !== undefined
          ? `<g class="g-km${n ? ' on' : ''}"><rect x="${mx - 19}" y="${my - 13}" width="38" height="26" rx="8"/><text x="${mx}" y="${my + 6}">${e.km}</text></g>`
          : '';
      const x = closed ? `<path d="M${mx - 12} ${my - 24} l24 24 M${mx + 12} ${my - 24} l-24 24" class="g-x"/>` : '';
      return line + km + x;
    })
    .join('');
  const verts = d.vertices
    .map((v) => {
      const order = route.indexOf(v.id);
      const isCur = d.current === v.id;
      const tag = isCur ? 'você' : d.goal === v.id ? 'chegada' : '';
      // Nome ao lado da cidade (esquerda na metade esquerda, direita na outra), longe das estradas e dos números.
      const left = v.x < 200;
      const lx = left ? v.x - 24 : v.x + 24;
      const anchor = left ? 'end' : 'start';
      const note = d.notes?.get(v.id);
      return `<g class="g-v${isCur ? ' cur' : ''}${order >= 0 ? ' on' : ''}" data-v="${esc(v.id)}">
        <circle cx="${v.x}" cy="${v.y}" r="${isCur ? 17 : 14}"/>
        ${order >= 0 ? `<text class="g-n" x="${v.x}" y="${v.y + 5}">${order + 1}</text>` : ''}
        <text class="g-l" x="${lx}" y="${v.y + 6}" text-anchor="${anchor}">${esc(v.label)}</text>
        ${tag ? `<text class="g-tag" x="${lx}" y="${v.y - 16}" text-anchor="${anchor}">${tag}</text>` : ''}
        ${note ? `<text class="g-note" x="${lx}" y="${v.y + 25}" text-anchor="${anchor}">${esc(note)}</text>` : ''}
      </g>`;
    })
    .join('');
  return `<svg class="graph" viewBox="-45 -10 540 330" role="img" aria-label="${esc(d.label)}">${edges}${verts}</svg>`;
}
