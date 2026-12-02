import type { PhotoCredit } from '../content/credits';
import { menuText } from '../i18n/pt-BR';
import { $, esc } from '../ui/dom';
import { photoSrc } from '../ui/photo';

/** Créditos de todas as fotos do jogo, montados a partir das fases. */
export function renderCredits(host: HTMLElement, credits: PhotoCredit[], ctx: { onBack(): void }): void {
  const items = credits
    .map(
      (c) => `
      <li class="credit">
        <img src="${esc(photoSrc(c.photo))}" alt="${esc(c.photo.alt)}" loading="lazy" decoding="async" />
        <div>
          <h3>${esc(c.place)}</h3>
          <p class="muted">Fase ${c.order} · ${esc(c.city)}</p>
          <p>Foto: ${esc(c.photo.author)} · ${esc(c.photo.license)} ·
            <a href="${esc(c.photo.url)}" target="_blank" rel="noopener noreferrer">ver a foto original<span class="sr-only"> de ${esc(c.place)} (abre em nova aba)</span></a></p>
        </div>
      </li>`,
    )
    .join('');
  host.innerHTML = `
    <section class="card credits" aria-labelledby="t-credits">
      <h2 id="t-credits" tabindex="-1">${esc(menuText.creditsTitle)}</h2>
      <p>${esc(menuText.creditsIntro)}</p>
      ${credits.length ? `<ul class="credit-list">${items}</ul>` : `<p>${esc(menuText.creditsEmpty)}</p>`}
      <p class="muted">${esc(menuText.creditsOthers)}</p>
      <div class="row"><button class="btn" id="back" type="button">${esc(menuText.back)}</button></div>
    </section>`;
  $('#back', host).onclick = ctx.onBack;
}
