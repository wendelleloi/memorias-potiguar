import { DELTA, DIRS, initialState, parseGrid, type GridSpec, type Point, type TraceEntry } from '../../core';
import { $, esc } from '../../ui/dom';
import { SPRITE } from '../../ui/art';

/** Tamanho de cada célula no sistema de coordenadas do SVG. */
const C = 64;

export interface Board {
  /** Volta Caju ao início e destranca nada. */
  reset(): void;
  /** Aplica um quadro da execução (move, vira, bate, pega). */
  apply(entry: TraceEntry): void;
  /** Mostra (ou esconde, com null) o caminho pontilhado da dica 2. */
  setPath(points: Point[] | null): void;
}

/** Desenha o tabuleiro em `host` e devolve os controles. Usado no puzzle e no experimento da reflexão. */
export function createBoard(host: HTMLElement, spec: GridSpec, label: string): Board {
  const map = parseGrid(spec);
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
          `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="var(--stone)"/>` +
          `<path class="wall-ln" d="M${X} ${Y + 21}H${X + C}M${X} ${Y + 43}H${X + C}M${X + 32} ${Y}V${Y + 21}M${X + 16} ${Y + 21}V${Y + 43}M${X + 48} ${Y + 21}V${Y + 43}M${X + 32} ${Y + 43}V${Y + C}"/>`;
      } else {
        h += `<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="var(${(x + y) % 2 ? '--floor-2' : '--floor'})"/>`;
      }
    }),
  );
  h += `<g ${at(map.start)}><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ink-2)" stroke-width="2" stroke-dasharray="5 5"/><text class="lbl" x="32" y="61">início</text></g>`;
  if (map.key) {
    h += `<g class="key" ${at(map.key)}><circle cx="22" cy="30" r="9" fill="none" stroke="#E0A800" stroke-width="5"/><path d="M31 30H52M45 30V38M52 30V36" fill="none" stroke="#E0A800" stroke-width="5" stroke-linecap="round"/><text class="lbl" x="32" y="61">chave</text></g>`;
  }
  if (map.door) {
    h +=
      `<g class="door" ${at(map.door)}><rect x="8" y="3" width="48" height="58" rx="6" fill="var(--wood)" stroke="#4E3119" stroke-width="2"/><path d="M24 3V61M40 3V61" stroke="#4E3119" stroke-width="1.5"/>` +
      `<rect x="24" y="30" width="16" height="14" rx="3" fill="#FFC93C" stroke="#4E3119" stroke-width="2"/>` +
      `<path class="lock-closed" d="M27 30V26a5 5 0 0 1 10 0V30" fill="none" stroke="#4E3119" stroke-width="3"/>` +
      `<path class="lock-open" d="M27 30V26a5 5 0 0 1 10 0" fill="none" stroke="#4E3119" stroke-width="3" transform="translate(7 -5) rotate(25 32 26)"/>` +
      `<text class="lbl" x="32" y="14" style="fill:#fff">porta</text></g>`;
  }
  h += `<g ${at(map.exit)}><polygon points="12,12 50,8 54,30 49,52 17,56 9,34" fill="#F4E4B8" stroke="#B08A4A" stroke-width="2"/><path d="M32 17L35.5 28.5L47 32L35.5 35.5L32 47L28.5 35.5L17 32L28.5 28.5Z" fill="#C93D1B"/><text class="lbl" x="32" y="63" style="fill:var(--ink)">mapa</text></g>`;
  h += `<polyline class="hintpath" points="" hidden/>`;
  h += `<g class="cajuPos"><g class="cajuRot">${SPRITE}</g></g></svg>`;
  host.innerHTML = h;

  const svg = host.firstElementChild as SVGSVGElement;
  const pos = $<SVGGElement>('.cajuPos', svg);
  const rot = $<SVGGElement>('.cajuRot', svg);
  const keyEl = svg.querySelector<SVGGElement>('.key');
  const doorEl = svg.querySelector<SVGGElement>('.door');
  const path = $<SVGPolylineElement>('.hintpath', svg);
  let angle = 0; // acumulado, para o giro nunca voltar "pelo lado contrário"

  const place = (x: number, y: number, dx = 0, dy = 0) => {
    pos.style.transform = `translate(${x * C + dx}px, ${y * C + dy}px)`;
  };
  const setAngle = () => {
    rot.style.transform = `rotate(${angle}deg)`;
  };
  const setKey = (has: boolean) => {
    if (keyEl) keyEl.style.display = has ? 'none' : '';
    if (doorEl) {
      $<SVGPathElement>('.lock-closed', doorEl).style.display = has ? 'none' : '';
      $<SVGPathElement>('.lock-open', doorEl).style.display = has ? '' : 'none';
    }
  };

  const reset = () => {
    const s = initialState(map, spec);
    angle = DIRS.indexOf(s.dir) * 90;
    setAngle();
    place(s.x, s.y);
    setKey(false);
    svg.classList.remove('bump');
  };

  const apply = (e: TraceEntry) => {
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
    setKey(a.hasKey);
  };

  // `hidden` não existe como propriedade em elementos SVG: use o atributo.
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
