import { initialTrackState, parseTrack, type TrackSpec, type TrackTraceEntry } from '../../core';
import { $, esc } from '../../ui/dom';

/** Medidas no sistema de coordenadas do SVG. */
const PAD = 8;
const TW = 84; // largura de um tanque
const GAP = 10;
const PITCH = TW + GAP;
const TOP = 34; // topo dos tanques (acima ficam os números)
const TH = 100; // altura de um tanque
const H = TOP + TH + PAD;

export interface TrackBoard {
  /** Volta o carrinho ao primeiro tanque e devolve todo o sal. */
  reset(): void;
  /** Aplica um quadro da execução (anda, coleta, bate). */
  apply(entry: TrackTraceEntry): void;
  /** Mostra (ou esconde) o pontilhado da dica 2, do primeiro tanque até o último com sal. */
  setPath(show: boolean): void;
}

const saltPath = (cx: number): string => {
  const base = TOP + TH - 14;
  return `M${cx - 26} ${base} L${cx} ${base - 50} L${cx + 26} ${base}Z`;
};

/** Carrinho de sal visto de lado, olhando para a direita. Coordenadas locais: o tanque começa em x=0. */
const CART = `
  <ellipse cx="42" cy="${TOP + TH - 6}" rx="36" ry="4" fill="rgba(0,0,0,.18)"/>
  <rect x="8" y="${TOP + 40}" width="46" height="28" rx="4" fill="#CF4A1F" stroke="#7A2411" stroke-width="2"/>
  <path d="M54 ${TOP + 48} H68 Q74 ${TOP + 48} 76 ${TOP + 56} V${TOP + 68} H54Z" fill="#E8542B" stroke="#7A2411" stroke-width="2" stroke-linejoin="round"/>
  <rect x="60" y="${TOP + 52}" width="9" height="8" rx="1.5" fill="#BFE7EE"/>
  <g class="load"></g>
  <circle cx="24" cy="${TOP + 72}" r="9" fill="#3C4A52"/><circle cx="64" cy="${TOP + 72}" r="9" fill="#3C4A52"/>
  <circle cx="24" cy="${TOP + 72}" r="3" fill="#A7B2BA"/><circle cx="64" cy="${TOP + 72}" r="3" fill="#A7B2BA"/>`;

/** Desenha o trilho de tanques em `host` e devolve os controles. Usado no puzzle e no experimento da reflexão. */
export function createTrackBoard(host: HTMLElement, spec: TrackSpec, label: string): TrackBoard {
  const map = parseTrack(spec);
  const W = PAD * 2 + map.length * PITCH - GAP;
  const cx = (i: number) => PAD + i * PITCH + TW / 2;

  let h = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
  for (let i = 0; i < map.length; i++) {
    const x = PAD + i * PITCH;
    h += `<rect x="${x}" y="${TOP}" width="${TW}" height="${TH}" rx="10" fill="var(${i % 2 ? '--tank-b' : '--tank-a'})" stroke="var(--line)" stroke-width="2"/>`;
    h += `<text class="tank-n" x="${cx(i)}" y="${TOP - 10}">${i + 1}</text>`;
    if (map.salt[i]) {
      h += `<path class="salt" data-i="${i}" d="${saltPath(cx(i))}" fill="#fff" stroke="var(--stone-2)" stroke-width="3" stroke-linejoin="round"/>`;
    }
  }
  const lastSalt = map.salt.lastIndexOf(true);
  h += `<polyline class="hintpath" points="${Array.from({ length: lastSalt + 1 }, (_, i) => `${cx(i)},${TOP + TH / 2}`).join(' ')}" hidden/>`;
  h += `<g class="cartPos"><g transform="translate(${PAD} 0)">${CART}</g></g></svg>`;
  host.innerHTML = h;

  const svg = host.firstElementChild as SVGSVGElement;
  const pos = $<SVGGElement>('.cartPos', svg);
  const load = $<SVGGElement>('.load', svg);
  const path = $<SVGPolylineElement>('.hintpath', svg);
  const piles = new Map<number, SVGPathElement>(
    [...svg.querySelectorAll<SVGPathElement>('.salt')].map((el) => [Number(el.dataset.i), el]),
  );

  const place = (tank: number, dx = 0) => {
    pos.style.transform = `translate(${tank * PITCH + dx}px, 0px)`;
  };
  /** Montinhos de sal na caçamba: um para cada monte coletado. */
  const setLoad = (taken: number) => {
    const size = Math.min(14, 40 / Math.max(taken, 1));
    load.innerHTML = Array.from({ length: taken }, (_, k) => {
      const x = 12 + k * Math.min(size, 36 / Math.max(taken, 1)) + size / 2;
      const y = TOP + 40;
      return `<path d="M${x - size / 2} ${y} L${x} ${y - size} L${x + size / 2} ${y}Z" fill="#fff" stroke="var(--stone-2)" stroke-width="1.5" stroke-linejoin="round"/>`;
    }).join('');
  };
  const setSalt = (remaining: readonly boolean[]) => {
    for (const [i, el] of piles) el.style.display = remaining[i] ? '' : 'none';
  };

  const reset = () => {
    const s = initialTrackState(map);
    place(s.pos);
    setSalt(s.remaining);
    setLoad(0);
    svg.classList.remove('bump');
  };

  const apply = (e: TrackTraceEntry) => {
    const a = e.after;
    if (e.ev.type === 'bump' || e.ev.type === 'empty') {
      place(a.pos, e.ev.type === 'bump' ? 14 : 0);
      svg.classList.add('bump');
      setTimeout(() => {
        place(a.pos);
        svg.classList.remove('bump');
      }, 220);
    } else {
      place(a.pos);
    }
    setSalt(a.remaining);
    setLoad(a.taken);
  };

  // `hidden` não existe como propriedade em elementos SVG: use o atributo.
  const setPath = (show: boolean) => {
    if (show) path.removeAttribute('hidden');
    else path.setAttribute('hidden', '');
  };

  reset();
  return { reset, apply, setPath };
}
