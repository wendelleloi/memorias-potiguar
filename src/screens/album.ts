import type { Level } from '../content/types';
import { neighborsPoints, outlinePoints, project } from '../core';
import { albumText, menuText } from '../i18n/pt-BR';
import { albumArt } from '../ui/art';
import { $, esc } from '../ui/dom';
import { photoFigure } from '../ui/photo';
import { label } from './map';

const W = 640;
const H = 400;

interface AlbumContext {
  /** Todas as fases, pela ordem. */
  levels: Level[];
  /** Fases concluídas, na ordem em que o aluno jogou. */
  journey: Level[];
  onMap(): void;
  onBack(): void;
}

/**
 * Fechamento da jornada: o trajeto do aluno desenhado como grafo sobre o mapa do RN e o álbum com os cartões
 * das fases concluídas. Pode ser impresso.
 */
export function renderAlbum(host: HTMLElement, ctx: AlbumContext): void {
  const { levels, journey } = ctx;
  const all = journey.length === levels.length && levels.length > 0;
  const pts = journey.map((l) => ({ l, ...project(l.map.lat, l.map.lon, W, H) }));
  const edges = pts
    .slice(1)
    .map((p, i) => {
      const q = pts[i]!;
      return `<line class="trip" x1="${q.x}" y1="${q.y}" x2="${p.x}" y2="${p.y}" marker-end="url(#arrow)"/>`;
    })
    .join('');
  const pins = pts
    .map(
      (p, i) => `<g class="pin done" transform="translate(${p.x} ${p.y})">
        <circle r="15"/><text class="n" y="6">${i + 1}</text>
        ${label(p.x, p.y, p.l.city)}</g>`,
    )
    .join('');
  const tripText = journey.map((l, i) => `<li>${i + 1}. ${esc(l.city)} (Fase ${l.order})</li>`).join('');

  const done = new Set(journey.map((l) => l.id));
  const cards = levels
    .map((l) =>
      done.has(l.id)
        ? `<li class="card album">
            ${l.photo ? photoFigure(l.photo) : albumArt(l.album.art)}
            <div class="cap"><span class="tag" style="justify-self:start">Fase ${l.order}</span>
              <h3>${esc(l.album.title)}</h3><p>${esc(l.album.text)}</p></div>
          </li>`
        : `<li class="card album locked"><div class="cap"><span class="big" aria-hidden="true">?</span>
            <p>${esc(albumText.locked(l.order))}</p></div></li>`,
    )
    .join('');

  host.innerHTML = `
    <section class="card album-page" aria-labelledby="t-album">
      <h2 id="t-album" tabindex="-1">${esc(albumText.title)}</h2>
      <p>${esc(albumText.intro)}</p>
      ${all ? `<p class="restored" role="status">✓ ${esc(albumText.restored)}</p>` : ''}
      <div class="trip-box">
        <figure class="draw">
          <svg viewBox="-10 -10 ${W + 20} ${H + 20}" role="img" aria-label="${esc(`${albumText.routeTitle}. ${albumText.routeSummary(journey.length)}`)}">
            <defs><marker id="arrow" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0 0 L10 5 L0 10Z" class="arrowhead"/></marker></defs>
            <rect x="-10" y="-10" width="${W + 20}" height="${H + 20}" class="sea"/>
            <polygon class="neighbors" points="${neighborsPoints(W, H)}"/>
            <polygon class="land" points="${outlinePoints(W, H)}"/>
            ${edges}${pins}
          </svg>
        </figure>
        <div>
          <h3>${esc(albumText.routeTitle)}</h3>
          <p>${esc(albumText.routeSummary(journey.length))}</p>
          <ol class="trip-list">${tripText}</ol>
        </div>
      </div>
      <h3>${esc(albumText.cardsTitle(journey.length, levels.length))}</h3>
      <ul class="album-grid">${cards}</ul>
      <div class="row no-print">
        <button class="btn alt" id="albumPrint" type="button">${esc(albumText.print)}</button>
        <button class="btn go" id="toMap" type="button">Ver o mapa</button>
        <button class="btn alt" id="back" type="button">${esc(menuText.back)}</button>
      </div>
    </section>`;
  $('#albumPrint', host).onclick = () => window.print();
  $('#toMap', host).onclick = ctx.onMap;
  $('#back', host).onclick = ctx.onBack;
}
