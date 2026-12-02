import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BORDADO_ART } from '../ui/art';
import level04 from './levels/04-serido-feira/level.json';
import { validateLevel } from './validate';

// JSON de teste: `any` só para montar casos inválidos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = () => structuredClone(level04) as Record<string, any>;
const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel: list-fair e memória', () => {
  it('aceita a fase 4', () => {
    assert.deepEqual(validateLevel(level04), []);
  });
  it('recusa solução que não cumpre a missão', () => {
    const l = clone();
    l.solution[0] = [{ op: 'insert', item: 'toalha', at: 2 }];
    assert.ok(has(validateLevel(l), 'não cumpre a missão 1'));
  });
  it('recusa peça que não existe', () => {
    const l = clone();
    l.solution[2] = [{ op: 'find', item: 'bolo' }];
    assert.ok(has(validateLevel(l), 'não existe em items'));
  });
  it('recusa lista inicial que já cumpre a primeira missão', () => {
    const l = clone();
    l.initial = [...l.missions[0].target];
    assert.ok(has(validateLevel(l), 'já cumpre a primeira missão'));
  });
  it('exige uma nota por missão', () => {
    const l = clone();
    l.solutionNotes.pop();
    assert.ok(has(validateLevel(l), 'solutionNotes'));
  });
  it('memória precisa de 3 a 8 pares e desenhos diferentes', () => {
    const l = clone();
    l.minigame.pairs = l.minigame.pairs.slice(0, 2);
    assert.ok(has(validateLevel(l), '3 a 8 pares'));
    const m = clone();
    m.minigame.pairs[1].pattern = m.minigame.pairs[0].pattern;
    assert.ok(has(validateLevel(m), 'pattern repetido'));
  });
  it('todo padrão da memória tem desenho em BORDADO_ART', () => {
    for (const p of level04.minigame.pairs) assert.ok(BORDADO_ART[p.pattern], `falta o desenho "${p.pattern}"`);
  });
});
