import type { Voice } from '../a11y/voice';
import { albumText, menuText } from '../i18n/pt-BR';
import { heroCaju } from '../ui/art';
import { $, esc } from '../ui/dom';

/** Só em desenvolvimento (npm run dev): atalho para abrir uma fase direto. */
export interface DevLevelPicker {
  levels: { title: string; order: number }[];
  onPick(index: number): void;
}

/** Tela de entrada do jogo (desenho em design/menu-creditos-caju-robo.html): Jogar, habilidades e créditos. */
export function renderMenu(
  host: HTMLElement,
  ctx: { voice: Voice; onPlay(): void; onSkills(): void; onAlbum(): void; onCredits(): void; dev?: DevLevelPicker },
): void {
  host.innerHTML = `
    <section class="card menu" aria-labelledby="t-menu">
      <div class="txt">
        <p class="kicker">${esc(menuText.kicker)}</p>
        <h2 id="t-menu" tabindex="-1">${esc(menuText.title)}</h2>
        ${menuText.intro.map((p) => `<p class="lead">${esc(p)}</p>`).join('')}
        <div class="acts">
          <button class="btn go" id="play" type="button"><span aria-hidden="true">▶</span> ${esc(menuText.play)}</button>
          <button class="btn alt" id="skills" type="button"><span aria-hidden="true">⭐</span> ${esc(menuText.skills)}</button>
          <button class="btn alt" id="album" type="button"><span aria-hidden="true">📖</span> ${esc(albumText.open)}</button>
          <button class="btn alt" id="credits" type="button"><span aria-hidden="true">📷</span> ${esc(menuText.credits)}</button>
          <button class="btn alt sm" id="listen" type="button"><span aria-hidden="true">🔊</span> ${esc(menuText.listen)}</button>
        </div>
        ${ctx.dev ? devPickerHtml(ctx.dev) : ''}
      </div>
      <div class="hero">
        <p class="say-bubble">${esc(menuText.hello)}</p>
        ${heroCaju()}
      </div>
    </section>`;
  $('#play', host).onclick = ctx.onPlay;
  $('#skills', host).onclick = ctx.onSkills;
  $('#album', host).onclick = ctx.onAlbum;
  const dev = ctx.dev;
  if (dev) {
    host.querySelectorAll<HTMLButtonElement>('[data-dev-level]').forEach((b) => {
      b.onclick = () => dev.onPick(Number(b.dataset.devLevel));
    });
  }
  $('#credits', host).onclick = ctx.onCredits;
  $('#listen', host).onclick = () =>
    ctx.voice.speak(
      [
        menuText.title,
        ...menuText.intro,
        menuText.hello,
        `Botões: ${menuText.play}, ${menuText.skills}, ${albumText.open}, ${menuText.credits}.`,
      ].join(' '),
      true,
    );
}

function devPickerHtml(dev: DevLevelPicker): string {
  const buttons = dev.levels
    .map(
      (l, i) =>
        `<button class="btn alt" type="button" data-dev-level="${i}">Fase ${l.order}: ${esc(l.title)}</button>`,
    )
    .join('');
  return `<div class="dev-picker" role="group" aria-label="Ir direto para uma fase (só em desenvolvimento)">
    <p class="muted"><b>Desenvolvimento:</b> abrir uma fase direto</p>
    <div class="row">${buttons}</div>
  </div>`;
}
