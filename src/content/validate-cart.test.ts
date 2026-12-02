import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import level03 from './levels/03-macau-sal/level.json';
import { validateLevel } from './validate';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = () => structuredClone(level03) as Record<string, any>;
const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel: salt-cart e minijogo de contas', () => {
  it('aceita a fase 3', () => {
    assert.deepEqual(validateLevel(level03), []);
  });

  it('rejeita solução que deixa sal para trás', () => {
    const l = clone();
    // Sem o "se", Caju anda mas não coleta nada.
    for (const st of l.solution) if (st.type === 'repeat') st.body = [{ type: 'op', op: 'forward' }];
    assert.ok(has(validateLevel(l), 'não leva todo o sal'));
  });

  it('exige que a solução use no máximo 70% de maxBlocks', () => {
    const l = clone();
    l.maxBlocks = 15;
    assert.ok(has(validateLevel(l), '70%'));
  });

  it('rejeita solução com bloco fora de allowedBlocks', () => {
    const l = clone();
    l.allowedBlocks = ['forward', 'turnRight', 'collect', 'repeat'];
    assert.ok(has(validateLevel(l), 'ifSalt'));
  });

  it('rejeita repita com número fora de 1 a 20', () => {
    const l = clone();
    l.solution[0].times = 0;
    assert.ok(has(validateLevel(l), 'times'));
  });

  it('rejeita bloco desconhecido na solução', () => {
    const l = clone();
    l.solution.push({ type: 'op', op: 'jump' });
    assert.ok(has(validateLevel(l), '.op deve ser'));
  });

  it('rejeita grade sem sal', () => {
    const l = clone();
    l.grid.rows = l.grid.rows.map((r: string) => r.replaceAll('$', '.'));
    assert.ok(has(validateLevel(l), 'monte de sal'));
  });

  it('rejeita caractere estranho na grade', () => {
    const l = clone();
    l.grid.rows[1] = l.grid.rows[1].replace('.', 'K');
    assert.ok(has(validateLevel(l), 'Caractere inválido'));
  });

  it('exige ao menos 2 contas no minijogo', () => {
    const l = clone();
    l.minigame.questions = l.minigame.questions.slice(0, 1);
    assert.ok(has(validateLevel(l), 'ao menos 2'));
  });

  it('exige resposta inteira', () => {
    const l = clone();
    l.minigame.questions[0].answer = 2.5;
    assert.ok(has(validateLevel(l), 'answer (inteiro)'));
  });

  it('não deixa a pista entregar a resposta', () => {
    const l = clone();
    l.minigame.questions[0].hint = 'A resposta é 24.';
    assert.ok(has(validateLevel(l), 'não pode entregar'));
  });
});
