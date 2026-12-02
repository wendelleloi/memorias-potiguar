/**
 * Registro das fases. Para adicionar uma fase nova:
 *   1) crie a pasta src/content/levels/NN-cidade-tema/ com um level.json;
 *   2) importe o JSON abaixo e acrescente à lista RAW.
 * O teste `levels.test.ts` falha se uma pasta existir sem estar registrada, ou se algum JSON for inválido.
 */
import { validateLevel } from '../validate';
import type { Level } from '../types';
import l01 from './01-natal-forte/level.json';
import l02 from './02-mossoro-liberdade/level.json';
import l03 from './03-macau-guamare/level.json';
import l04 from './04-serido-feira/level.json';
import l05 from './05-litoral-sul-rotas/level.json';
import l06 from './06-farol-memoria/level.json';

const RAW: unknown[] = [l01, l02, l03, l04, l05, l06];

/** Valida e devolve as fases ordenadas. Lança Error listando os problemas de cada fase inválida. */
export function loadLevels(raw: unknown[] = RAW): Level[] {
  const problems = raw.flatMap((r, i) => {
    const id = (r as { id?: string } | null)?.id ?? `item ${i}`;
    return validateLevel(r).map((e) => `[${id}] ${e}`);
  });
  if (problems.length > 0) throw new Error(`Fases inválidas:\n- ${problems.join('\n- ')}`);
  return (raw as Level[]).slice().sort((a, b) => a.order - b.order);
}
