import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { photoCredits } from './credits';
import { loadLevels } from './levels';
import type { Level } from './types';

describe('photoCredits', () => {
  it('lista uma linha por fase com foto, na ordem das fases', () => {
    const levels = loadLevels();
    const credits = photoCredits(levels);
    assert.equal(credits.length, levels.filter((l) => l.photo).length);
    assert.deepEqual(
      credits.map((c) => c.order),
      [...credits.map((c) => c.order)].sort((a, b) => a - b),
    );
    for (const c of credits) {
      const level = levels.find((l) => l.order === c.order) as Level;
      assert.equal(c.photo, level.photo);
      assert.equal(c.place, level.album.title);
    }
  });

  it('ignora fases sem foto', () => {
    const [first, second] = loadLevels() as [Level, Level];
    const semFoto = { ...first, photo: undefined };
    const credits = photoCredits([second, semFoto]);
    assert.deepEqual(
      credits.map((c) => c.order),
      second.photo ? [second.order] : [],
    );
  });

  it('a fase nova com photo entra sem mudar código', () => {
    const [first] = loadLevels() as [Level];
    const nova: Level = { ...first, order: 9, city: 'Cidade Nova', photo: { ...first.photo!, file: '09-nova.jpg' } };
    assert.equal(photoCredits([first, nova]).at(-1)?.photo.file, '09-nova.jpg');
  });
});
