import type { Voice } from '../a11y/voice';
import { menuText } from '../i18n/pt-BR';
import { heroCaju } from '../ui/art';
import { $, esc } from '../ui/dom';

/** Só em desenvolvimento (npm run dev): atalho para abrir uma fase direto. */
export interface DevLevelPicker {
  levels: { title: string; order: number }[];
  onPick(index: number): void;
}

/** Tela de entrada do jogo: Jogar e Créditos das fotos. */
export function renderMenu(
  host: HTMLElement,
  ctx: { voice: Voice; onPlay(): void; onCredits(): void; dev?: DevLevelPicker },
): void {
  host.innerHTML = `
    <section class="card menu" aria-labelledby="t-menu">
      <div class="txt">
        <h2 id="t-menu" tabindex="-1">${esc(menuText.title)}</h2>
        ${menuText.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
        <div class="row">
          <button class="btn go" id="play" type="button">${esc(menuText.play)}</button>
          <button class="btn alt" id="credits" type="button">${esc(menuText.credits)}</button>
          <button class="btn alt" id="listen" type="button">${esc(menuText.listen)}</button>
        </div>
        ${ctx.dev ? devPickerHtml(ctx.dev) : ''}
      </div>
      ${heroCaju()}
    </section>`;
  $('#play', host).onclick = ctx.onPlay;
  const dev = ctx.dev;
  if (dev) {
    host.querySelectorAll<HTMLButtonElement>('[data-dev-level]').forEach((b) => {
      b.onclick = () => dev.onPick(Number(b.dataset.devLevel));
    });
  }
  $('#credits', host).onclick = ctx.onCredits;
  $('#listen', host).onclick = () =>
    ctx.voice.speak(
      [menuText.title, ...menuText.intro, `Botões: ${menuText.play}, ${menuText.credits}.`].join(' '),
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
