/**
 * Valida todas as fases em src/content/levels. Uso: npm run validate:levels
 * Sai com código 1 se houver problemas (usado na CI).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLevel } from '../src/content/validate';
import { checkPhotoFile } from './photo-files';

const dir = fileURLToPath(new URL('../src/content/levels', import.meta.url));
const folders = readdirSync(dir).filter((f) => statSync(join(dir, f)).isDirectory());
let failed = 0;

for (const folder of folders) {
  let problems: string[];
  try {
    const json: unknown = JSON.parse(readFileSync(join(dir, folder, 'level.json'), 'utf8'));
    problems = [...validateLevel(json), ...checkPhotoFile(json)];
  } catch (e) {
    problems = [`Não foi possível ler o JSON: ${(e as Error).message}`];
  }
  if (problems.length === 0) console.log(`ok   ${folder}`);
  else {
    failed++;
    console.log(`FALHA ${folder}`);
    problems.forEach((p) => console.log(`  - ${p}`));
  }
}
console.log(`\n${folders.length - failed} de ${folders.length} fases válidas.`);
process.exit(failed > 0 ? 1 : 0);
