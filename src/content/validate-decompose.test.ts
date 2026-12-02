import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ALBUM_ART, AVATARS } from '../ui/art';
import level06 from './levels/06-farol-memoria/level.json';
import { validateLevel } from './validate';

// JSON de teste: `any` só para montar casos inválidos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = () => structuredClone(level06) as Record<string, any>;
const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel: decompose e flowchart', () => {
  it('aceita a fase 6, com avatar e arte do álbum', () => {
    assert.deepEqual(validateLevel(level06), []);
    assert.ok(AVATARS.lume);
    assert.ok(ALBUM_ART[level06.album.art]);
  });
  it('recusa habilidade desconhecida e habilidade repetida', () => {
    const l = clone();
    l.parts[0].skill = 'repeticao';
    assert.ok(has(validateLevel(l), 'skill deve ser'));
    const m = clone();
    m.parts[1].skill = 'grafo';
    assert.ok(has(validateLevel(m), 'habilidade diferente'));
  });
  it('escolha precisa de exatamente uma opção certa', () => {
    const l = clone();
    l.parts[0].task.options[0].correct = true;
    assert.ok(has(validateLevel(l), 'exatamente uma opção certa'));
  });
  it('ordem embaralhada não pode já estar certa', () => {
    const l = clone();
    l.parts[2].task.shuffle = [0, 1, 2, 3, 4];
    assert.ok(has(validateLevel(l), 'não pode já estar na ordem correta'));
    const m = clone();
    m.parts[2].task.shuffle = [0, 0, 1, 2, 3];
    assert.ok(has(validateLevel(m), 'permutação'));
  });
  it('fluxograma: decisão precisa de "no" e shuffle válido', () => {
    const l = clone();
    l.minigame.steps[3].decision = {};
    assert.ok(has(validateLevel(l), 'decision precisa de no'));
    const m = clone();
    m.minigame.shuffle = [0, 1, 2, 3, 4];
    assert.ok(has(validateLevel(m), 'minigame.shuffle não pode'));
  });
  it('uma nota da solução por parte', () => {
    const l = clone();
    l.solutionNotes.pop();
    assert.ok(has(validateLevel(l), 'solutionNotes'));
  });
});
