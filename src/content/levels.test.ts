import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkPhotoFile } from '../../scripts/photo-files';
import { loadLevels } from './levels';
import { validateLevel } from './validate';

const dir = fileURLToPath(new URL('./levels', import.meta.url));
const folders = readdirSync(dir).filter((f) => statSync(join(dir, f)).isDirectory());

describe('fases em disco', () => {
  for (const folder of folders) {
    it(`${folder}/level.json é válido e o id bate com a pasta`, () => {
      const json: unknown = JSON.parse(readFileSync(join(dir, folder, 'level.json'), 'utf8'));
      assert.deepEqual(validateLevel(json), []);
      assert.equal((json as { id: string }).id, folder);
      assert.deepEqual(checkPhotoFile(json), []);
    });
  }

  it('toda pasta de fase está registrada em levels/index.ts', () => {
    const registered = loadLevels().map((l) => l.id).sort();
    assert.deepEqual(registered, [...folders].sort());
  });

  it('as fases têm números de ordem únicos', () => {
    const orders = loadLevels().map((l) => l.order);
    assert.equal(new Set(orders).size, orders.length);
  });

  it('loadLevels lança erro legível para fase inválida', () => {
    assert.throws(() => loadLevels([{ id: '99-teste' }]), /Fases inválidas[\s\S]*99-teste/);
  });
});
