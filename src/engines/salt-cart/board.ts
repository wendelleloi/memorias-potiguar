import { DELTA, DIRS, initialCartState, parseCartGrid, type CartSpec, type CartTraceEntry, type Point } from '../../core';
import { SPRITE } from '../../ui/art';
import { $, esc } from '../../ui/dom';

/** Tamanho de cada célula no sistema de coordenadas do SVG. */
const C = 64;

export interface CartBoard {
  reset(): void;
  apply(entry: CartTraceEntry): void;
  /** Caminho pontilhado da dica 2 (null esconde). */
  setPath(points: Point[] | null): void;
}

/** Salina em grade: água (#), trilho (.), montes de sal ($), início (S) e depósito (E). */
export function createCartBoard(host: HTMLElement, spec: CartSpec, label: string): CartBoard {
  const map = parseCartGrid(spec);
  const W = map.cols * C;
  const H = map.rows * C;
  const at = (p: Point) => `transform="translate(${p.x * C} ${p.y * C})"`;

  let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
  map.cells.forEach((row, y) =>
    row.forEach((c, x) => {
      const X = x * C;
      const Y = y * C;
      if (c === '#') {
        h +=
          `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="var(--brine)"/>` +
          `<path class="brine-ln" d="M${X + 6} ${Y + 22}q8 -6 16 0t16 0t16 0M${X + 6} ${Y + 44}q8 -6 16 0t16 0t16 0"/>`;
      } else {
        h +=
          `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="var(${(x + y) % 2 ? '--floor-2' : '--floor'})"/>` +
          `<path class="rail" d="M${X} ${Y + 32}H${X + C}M${X + 32} ${Y}V${Y + C}"/>`;
      }
    }),
  );
  h += `<g ${at(map.start)}><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="5 5"/><text class="lbl" x="32" y="61">início</text></g>`;
  for (const k of map.salt) {
    const [x, y] = k.split(',').map(Number) as [number, number];
    h += `<g class="salt" data-k="${k}" ${at({ x, y })}><path d="M10 50 Q32 6 54 50Z" fill="#FBFBF7" stroke="#8A97A1" stroke-width="2"/><path d="M22 34 l6 -4 M34 24 l5 3 M38 38 l6 -2" stroke="#C9D3D8" stroke-width="2" stroke-linecap="round"/><text class="lbl" x="32" y="62">sal</text></g>`;
  }
  h += `<g ${at(map.depot)}><path d="M8 30 L32 10 L56 30 V56 H8Z" fill="#F5EFE0" stroke="#8A5A33" stroke-width="3" stroke-linejoin="round"/><rect x="24" y="36" width="16" height="20" fill="#8A5A33"/><text class="lbl" x="32" y="8" style="fill:var(--ink)">depósito</text></g>`;
  h += `<polyline class="hintpath" points="" hidden/>`;
  h += `<g class="cajuPos"><g class="cajuRot">${SPRITE}</g></g></svg>`;
  host.innerHTML = h;

  const svg = host.firstElementChild as SVGSVGElement;
  const pos = $<SVGGElement>('.cajuPos', svg);
  const rot = $<SVGGElement>('.cajuRot', svg);
  const path = $<SVGPolylineElement>('.hintpath', svg);
  let angle = 0;

  const place = (x: number, y: number, dx = 0, dy = 0) => {
    pos.style.transform = `translate(${x * C + dx}px, ${y * C + dy}px)`;
  };
  const setAngle = () => {
    rot.style.transform = `rotate(${angle}deg)`;
  };
  const showSalt = (collected: readonly string[]) => {
    svg.querySelectorAll<SVGGElement>('.salt').forEach((g) => {
      g.style.display = collected.includes(g.dataset.k ?? '') ? 'none' : '';
    });
  };

  const reset = () => {
    const s = initialCartState(map, spec);
    angle = DIRS.indexOf(s.dir) * 90;
    setAngle();
    place(s.x, s.y);
    showSalt([]);
    svg.classList.remove('bump');
  };

  const apply = (e: CartTraceEntry) => {
    const a = e.after;
    if (e.ev.type === 'turn') {
      angle += e.ev.side === 'left' ? -90 : 90;
      setAngle();
    }
    if (e.ev.type === 'bump') {
      const [dx, dy] = DELTA[a.dir];
      place(a.x, a.y, dx * 16, dy * 16);
      svg.classList.add('bump');
      setTimeout(() => {
        place(a.x, a.y);
        svg.classList.remove('bump');
      }, 220);
    } else {
      place(a.x, a.y);
    }
    showSalt(a.collected);
  };

  const setPath = (points: Point[] | null) => {
    if (!points) {
      path.setAttribute('hidden', '');
      return;
    }
    path.setAttribute('points', points.map((p) => `${p.x * C + 32},${p.y * C + 32}`).join(' '));
    path.removeAttribute('hidden');
  };

  reset();
  return { reset, apply, setPath };
}
