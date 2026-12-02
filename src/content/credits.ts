import type { Level, Photo } from './types';

export interface PhotoCredit {
  order: number;
  city: string;
  /** Nome do lugar, o mesmo do cartão do álbum. */
  place: string;
  photo: Photo;
}

/** Créditos das fotos, na ordem das fases. Sai do conteúdo: fase nova com `photo` entra sem mudar código. */
export function photoCredits(levels: readonly Level[]): PhotoCredit[] {
  return levels
    .filter((l): l is Level & { photo: Photo } => l.photo !== undefined)
    .map((l) => ({ order: l.order, city: l.city, place: l.album.title, photo: l.photo }))
    .sort((a, b) => a.order - b.order);
}
