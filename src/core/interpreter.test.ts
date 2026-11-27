import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseGrid, run, turn, type GridSpec, type Op } from './index';

// # parede, . chão, S início, K chave, D porta, E saída
const spec: GridSpec = {
  rows: ['#######', '#ED.K.#', '#####.#', '#S....#', '#######'],
  startDir: 'E',
  maxSteps: 50,
};
const F: Op = 'forward';
const L: Op = 'turnLeft';
const R: Op = 'turnRight';
const P: Op = 'pickKey';
const solution: Op[] = [F, F, F, F, L, F, F, L, F, P, F, F, F];

describe('turn', () => {
  it('gira à esquerda e à direita', () => {
    assert.equal(turn('N', 'left'), 'W');
    assert.equal(turn('N', 'right'), 'E');
    assert.equal(turn('W', 'right'), 'N');
  });
});

describe('parseGrid', () => {
  it('encontra início, chave, porta e saída', () => {
    const m = parseGrid(spec);
    assert.deepEqual(m.start, { x: 1, y: 3 });
    assert.deepEqual(m.key, { x: 4, y: 1 });
    assert.deepEqual(m.door, { x: 2, y: 1 });
    assert.deepEqual(m.exit, { x: 1, y: 1 });
  });
  it('rejeita grade sem início ou com linhas desiguais', () => {
    assert.throws(() => parseGrid({ ...spec, rows: ['#E#', '#.#'] }), /S/);
    assert.throws(() => parseGrid({ ...spec, rows: ['#S#', '#E'] }), /mesmo tamanho/);
  });
});

describe('run', () => {
  it('a solução vence a fase', () => {
    const r = run(spec, solution);
    assert.equal(r.status, 'success');
    assert.equal(r.trace.length, solution.length);
    assert.deepEqual([r.final.x, r.final.y], [1, 1]);
    assert.equal(r.final.hasKey, true);
  });

  it('bater na parede para a execução com erro', () => {
    const r = run(spec, [L, F, F]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'bump', what: 'wall' });
    assert.equal(r.trace.length, 2);
  });

  it('a porta não abre sem a chave (a ordem importa)', () => {
    const noKey = solution.filter((op) => op !== P);
    const r = run(spec, [...noKey, P]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'bump', what: 'door' });
  });

  it('pegar chave onde não há chave não é erro, mas não faz nada', () => {
    const r = run(spec, [P]);
    assert.equal(r.status, 'incomplete');
    assert.equal(r.trace[0]?.ev.type, 'nothing');
    assert.equal(r.final.hasKey, false);
  });

  it('programa vazio fica incompleto', () => {
    assert.equal(run(spec, []).status, 'incomplete');
  });

  it('terminar longe da saída é incompleto', () => {
    assert.equal(run(spec, [F, F]).status, 'incomplete');
  });

  it('respeita maxSteps', () => {
    const r = run({ ...spec, maxSteps: 2 }, [R, L, R, L]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'limit' });
  });

  it('não altera o programa recebido', () => {
    const copy = [...solution];
    run(spec, copy);
    assert.deepEqual(copy, solution);
  });
});
