/** Confere, no disco, os arquivos das fotos das fases (só roda em Node: validador e testes). */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PHOTO_DIR = fileURLToPath(new URL('../public/fotos', import.meta.url));
/** Cerca de 200 KB, com folga: foto pesada demora a abrir em celular modesto. */
export const MAX_PHOTO_BYTES = 250 * 1024;

/** Devolve os problemas do arquivo da foto (lista vazia = ok). */
export function checkPhotoFile(level: unknown): string[] {
  const file = (level as { photo?: { file?: unknown } } | null)?.photo?.file;
  if (typeof file !== 'string' || file === '') return [];
  const path = join(PHOTO_DIR, file);
  if (!existsSync(path)) return [`photo.file "${file}" não existe em public/fotos/.`];
  const kb = Math.round(statSync(path).size / 1024);
  if (statSync(path).size > MAX_PHOTO_BYTES) {
    return [`photo.file "${file}" tem ${kb} KB. Reduza para até ${MAX_PHOTO_BYTES / 1024} KB (1280 px de largura).`];
  }
  return [];
}
