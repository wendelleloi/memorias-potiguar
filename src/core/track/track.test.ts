import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  countBlocks,
  flatten,
  nodeAt,
  parseTrack,
  removeConditions,
  runTrack,
  unrolledSize,
  type TrackCmd,
  type TrackSpec,
} from './index';

// Tanques 1 a 8. Sal nos tanques 2, 3, 5 e 7.
const spec: TrackSpec = { tanks: '.TT.T.T.', maxSteps: 100 };
const F: TrackCmd = { op: 'forward' };
const C: TrackCmd = { op: 'collect' };
const IF = (...then: TrackCmd[]): TrackCmd => ({ op: 'ifSalt', then });
const REP = (times: number, ...body: TrackCmd[]): TrackCmd => ({ op: 'repeat', times, body });

const solution: TrackCmd[] = [REP(6, F, IF(C))];

describe('parseTrack', () => {
  it('conta os tanques e o sal', () => {
    const m = parseTrack(spec);
    assert.equal(m.length, 8);
    assert.equal(m.totalSalt, 4);
    assert.deepEqual(m.salt, [false, true, true, false, true, false, true, false]);
  });
  it('rejeita pista inválida', () => {
    assert.throws(() => parseTrack({ tanks: '.' }), /2 tanques/);
    assert.throws(() => parseTrack({ tanks: '..x.' }), /inválido/);
    assert.throws(() => parseTrack({ tanks: '....' }), /sal/);
  });
});

describe('program', () => {
  it('conta blocos, inclusive os aninhados', () => {
    assert.equal(countBlocks(solution), 4);
    assert.deepEqual(flatten(solution).map((c) => c.op), ['repeat', 'forward', 'ifSalt', 'collect']);
  });
  it('calcula o trabalho sem repetição', () => {
    assert.equal(unrolledSize(solution), 12);
    assert.equal(unrolledSize([REP(8, F, IF(C))]), 16);
    assert.equal(unrolledSize([REP(2, REP(3, F))]), 6);
  });
  it('encontra um bloco pelo caminho', () => {
    assert.deepEqual(nodeAt(solution, [0, 1, 0]), C);
    assert.equal(nodeAt(solution, [0, 5]), null);
    assert.equal(nodeAt(solution, [3]), null);
  });
  it('removeConditions tira o "se houver sal" sem mudar o programa original', () => {
    const copy = structuredClone(solution);
    assert.deepEqual(removeConditions(solution), [REP(6, F, C)]);
    assert.deepEqual(solution, copy);
  });
});

describe('runTrack', () => {
  it('a solução com repita e "se houver sal" vence', () => {
    const r = runTrack(spec, solution);
    assert.equal(r.status, 'success');
    assert.equal(r.final.taken, 4);
    assert.equal(r.final.pos, 6);
    assert.equal(r.reason, null);
  });

  it('indica o caminho do bloco em cada quadro', () => {
    const r = runTrack(spec, solution);
    assert.deepEqual(r.trace[0]?.path, [0, 0]);
    assert.deepEqual(r.trace[1]?.path, [0, 1]);
    assert.deepEqual(r.trace[2]?.path, [0, 1, 0]);
    assert.equal(r.trace[1]?.ev.type, 'check');
  });

  it('o "se houver sal" só coleta onde há sal', () => {
    const r = runTrack(spec, [F, IF(C), F, IF(C), F, IF(C)]);
    const checks = r.trace.filter((t) => t.op === 'ifSalt').map((t) => t.ev);
    assert.deepEqual(checks, [
      { type: 'check', salt: true },
      { type: 'check', salt: true },
      { type: 'check', salt: false },
    ]);
    assert.equal(r.final.taken, 2);
    assert.equal(r.status, 'incomplete');
  });

  it('coletar onde não há sal é um erro instrutivo', () => {
    const r = runTrack(spec, [REP(6, F, C)]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'empty' });
    assert.equal(r.final.pos, 3);
    assert.equal(r.final.taken, 2);
  });

  it('passar do último tanque é erro', () => {
    const r = runTrack(spec, [REP(9, F)]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'bump' });
    assert.equal(r.final.pos, 7);
  });

  it('repetir poucas vezes deixa o programa incompleto', () => {
    const r = runTrack(spec, [REP(5, F, IF(C))]);
    assert.equal(r.status, 'incomplete');
    assert.equal(r.final.taken, 3);
  });

  it('repetir a mais vence, pois a execução para ao coletar todo o sal', () => {
    assert.equal(runTrack(spec, [REP(8, F, IF(C))]).status, 'success');
  });

  it('o mesmo sal não é coletado duas vezes', () => {
    const r = runTrack(spec, [F, C, C]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'empty' });
    assert.equal(r.final.taken, 1);
  });

  it('programa vazio ou repita vazio ficam incompletos', () => {
    assert.equal(runTrack(spec, []).status, 'incomplete');
    assert.equal(runTrack(spec, [REP(5)]).status, 'incomplete');
  });

  it('respeita maxSteps e não trava com laços aninhados', () => {
    const deep: TrackCmd[] = [REP(20, REP(20, REP(20, REP(20, REP(20, REP(20)))))) ];
    const r = runTrack({ ...spec, maxSteps: 50 }, deep);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'limit' });
    assert.ok(r.trace.length <= 50);
  });

  it('não altera o programa recebido', () => {
    const copy = structuredClone(solution);
    runTrack(spec, solution);
    assert.deepEqual(solution, copy);
  });
});
