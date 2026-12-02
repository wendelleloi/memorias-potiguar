import type { Photo } from '../content/types';
import { esc } from './dom';

/** Caminho relativo: com `base: './'` no Vite, funciona no GitHub Pages, em pendrive e offline. */
export const photoSrc = (photo: Photo): string => `fotos/${photo.file}`;

/** Foto com crédito visível (autor, licença e link), lido como texto pelo leitor de tela. */
export function photoFigure(photo: Photo): string {
  return `
    <figure class="photo">
      <img src="${esc(photoSrc(photo))}" alt="${esc(photo.alt)}" loading="lazy" decoding="async" />
      <figcaption>
        Foto: ${esc(photo.author)} · ${esc(photo.license)} ·
        <a href="${esc(photo.url)}" target="_blank" rel="noopener noreferrer">ver a foto original<span class="sr-only"> (abre em nova aba)</span></a>
      </figcaption>
    </figure>`;
}
