import type { Voice } from '../a11y/voice';
import { menuText } from '../i18n/pt-BR';
import { heroCaju } from '../ui/art';
import { $, esc } from '../ui/dom';

/** Tela de entrada do jogo: Jogar e Créditos das fotos. */
export function renderMenu(host: HTMLElement, ctx: { voice: Voice; onPlay(): void; onCredits(): void }): void {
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
      </div>
      ${heroCaju()}
    </section>`;
  $('#play', host).onclick = ctx.onPlay;
  $('#credits', host).onclick = ctx.onCredits;
  $('#listen', host).onclick = () =>
    ctx.voice.speak(
      [menuText.title, ...menuText.intro, `Botões: ${menuText.play}, ${menuText.credits}.`].join(' '),
      true,
    );
}
