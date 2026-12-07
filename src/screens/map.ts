import type { Voice } from '../a11y/voice';
import type { Level } from '../content/types';
import { neighborsPoints, outlinePoints, pinLabel, project, type LevelStatus } from '../core';
import { albumText, mapText, menuText, skillsText } from '../i18n/pt-BR';
import { $, esc } from '../ui/dom';

const W = 640;
const H = 400;
/** Nome da cidade embaixo do ponto, alinhado para dentro do desenho perto das bordas. */
export function label(x: number, y: number, text: string): string {
  const p = pinLabel(x, y, W, H);
  return `<text class="lbl" x="${p.dx}" y="${p.dy}" style="text-anchor:${p.anchor}">${esc(text)}</text>`;
}
const ICON: Record<LevelStatus, string> = { done: '✓', open: '▶', locked: '🔒' };

interface MapContext {
  voice: Voice;
  statuses: Map<string, LevelStatus>;
  onPick(index: number): void;
  onSkills(): void;
  onAlbum(): void;
  onBack(): void;
  onReset(): void;
}

/** Mapa do RN: cada fase é uma cidade. A lista ao lado é o caminho pelo teclado; o desenho também aceita clique. */
export function renderMap(host: HTMLElement, levels: Level[], ctx: MapContext): void {
  const status = (l: Level): LevelStatus => ctx.statuses.get(l.id) ?? 'locked';
  const done = levels.filter((l) => status(l) === 'done').length;

  const pins = levels
    .map((l, i) => {
      const { x, y } = project(l.map.lat, l.map.lon, W, H);
      const st = status(l);
      return `<g class="pin ${st}" data-i="${i}" transform="translate(${x} ${y})">
        <circle r="17"/><text class="n" y="6">${st === 'done' ? '✓' : l.order}</text>
        ${label(x, y, l.city)}
      </g>`;
    })
    .join('');

  const items = levels
    .map((l, i) => {
      const st = status(l);
      const label = `${mapText.status[st]}. ${st === 'locked' ? mapText.lockedHelp(l.order) : mapText.play(l.order, l.city)}`;
      return `<li class="stop ${st}">
        <button class="btn ${st === 'open' ? 'go' : 'alt'}" type="button" data-i="${i}" ${st === 'locked' ? 'disabled' : ''}
          aria-describedby="st-${i}">
          <span class="ic" aria-hidden="true">${ICON[st]}</span>
          <span><b>Fase ${l.order}: ${esc(l.city)}</b><small>${esc(l.title)}</small></span>
        </button>
        <span class="state" id="st-${i}">${esc(label)}</span>
      </li>`;
    })
    .join('');

  host.innerHTML = `
    <section class="card rnmap" aria-labelledby="t-map">
      <div class="head">
        <h2 id="t-map" tabindex="-1">${esc(mapText.title)}</h2>
        <p>${esc(mapText.intro)}</p>
        <p class="muted" role="status">${esc(mapText.summary(done, levels.length))}</p>
      </div>
      <figure class="draw">
        <svg viewBox="-10 -10 ${W + 20} ${H + 20}" role="img" aria-label="${esc(mapText.imgLabel(levels.length))}">
          <rect x="-10" y="-10" width="${W + 20}" height="${H + 20}" class="sea"/>
          <polygon class="neighbors" points="${neighborsPoints(W, H)}"/>
          <polygon class="land" points="${outlinePoints(W, H)}"/>
          ${pins}
        </svg>
        <figcaption class="muted">${esc(mapText.note)}</figcaption>
      </figure>
      <div class="side">
        <h3>${esc(mapText.listTitle)}</h3>
        <ol class="stops">${items}</ol>
        <p class="muted">${esc(mapText.next)}</p>
        <div class="row">
          <button class="btn alt" id="toSkills" type="button"><span aria-hidden="true">⭐</span> ${esc(skillsText.title)}</button>
          <button class="btn alt" id="toAlbum" type="button"><span aria-hidden="true">📖</span> ${esc(albumText.open)}</button>
          <button class="btn alt" id="back" type="button">${esc(menuText.back)}</button>
        </div>
        <div class="row"><button class="btn alt sm" id="reset" type="button">${esc(mapText.reset)}</button></div>
        <div id="resetBox"></div>
      </div>
    </section>`;

  const pick = (i: number) => {
    const l = levels[i];
    if (l && status(l) !== 'locked') ctx.onPick(i);
  };
  host.querySelectorAll<HTMLButtonElement>('.stops button').forEach((b) => {
    b.onclick = () => pick(Number(b.dataset.i));
  });
  host.querySelectorAll<SVGGElement>('.pin').forEach((g) => {
    g.addEventListener('click', () => pick(Number(g.dataset.i)));
  });
  $('#toSkills', host).onclick = ctx.onSkills;
  $('#toAlbum', host).onclick = ctx.onAlbum;
  $('#back', host).onclick = ctx.onBack;

  const resetBox = $('#resetBox', host);
  $('#reset', host).onclick = () => {
    resetBox.innerHTML = `
      <section class="card leave" role="alertdialog" aria-labelledby="t-reset" aria-describedby="d-reset">
        <h3 id="t-reset">${esc(mapText.resetTitle)}</h3>
        <p id="d-reset">${esc(mapText.resetText)}</p>
        <div class="row">
          <button class="btn alt" id="resetNo" type="button">${esc(mapText.resetNo)}</button>
          <button class="btn go" id="resetYes" type="button">${esc(mapText.resetYes)}</button>
        </div>
      </section>`;
    ctx.voice.speak(`${mapText.resetTitle} ${mapText.resetText}`);
    const keep = () => {
      resetBox.innerHTML = '';
      $<HTMLButtonElement>('#reset', host).focus();
    };
    $('#resetNo', resetBox).onclick = keep;
    $('#resetYes', resetBox).onclick = ctx.onReset;
    $('.leave', resetBox).addEventListener('keydown', (e) => {
      if (e.key === 'Escape') keep();
    });
    $<HTMLButtonElement>('#resetNo', resetBox).focus();
  };
}
