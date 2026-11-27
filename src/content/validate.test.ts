import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import level01 from './levels/01-natal-forte/level.json';
import { validateLevel } from './validate';

const clone = () => structuredClone(level01) as Record<string, any>;

const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel', () => {
  it('aceita a fase 1', () => {
    assert.deepEqual(validateLevel(level01), []);
  });

  it('exige fonte no minijogo', () => {
    const l = clone();
    l.minigame.source = '';
    assert.ok(has(validateLevel(l), 'source'));
  });

  it('rejeita solução que não vence', () => {
    const l = clone();
    l.solution = ['forward'];
    l.solutionNotes = [{ from: 0, to: 0, text: 'x' }];
    assert.ok(has(validateLevel(l), 'não vence'));
  });

  it('exige que a solução use no máximo 70% de maxBlocks', () => {
    const l = clone();
    l.maxBlocks = 14;
    assert.ok(has(validateLevel(l), '70%'));
  });

  it('exige que solutionNotes cubra todos os passos', () => {
    const l = clone();
    l.solutionNotes.pop();
    assert.ok(has(validateLevel(l), 'solutionNotes'));
  });

  it('rejeita timeline já resolvida', () => {
    const l = clone();
    l.minigame.shuffle = [0, 1, 2, 3];
    assert.ok(has(validateLevel(l), 'ordem correta'));
  });

  it('rejeita grade com dois inícios', () => {
    const l = clone();
    l.grid.rows[0] = '#S#####';
    assert.ok(has(validateLevel(l), '"S"'));
  });

  it('rejeita motor ainda não implementado', () => {
    const l = clone();
    l.engine = 'route-graph';
    assert.ok(has(validateLevel(l), 'não está implementado'));
  });

  it('avisa sobre frases longas', () => {
    const l = clone();
    l.goal = Array.from({ length: 30 }, () => 'palavra').join(' ') + '.';
    assert.ok(has(validateLevel(l), 'Frase longa'));
  });

  it('rejeita código BNCC fora do padrão', () => {
    const l = clone();
    l.skills[0].code = 'abc';
    assert.ok(has(validateLevel(l), 'EF05CO04'));
  });
});
