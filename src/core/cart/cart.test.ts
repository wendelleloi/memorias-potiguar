import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { countBlocks, parseCartGrid, runCart, type CartSpec, type CartStmt } from '../index';

// # parede, . trilho, S início, E depósito, $ monte de sal
const spec: CartSpec = {
  rows: ['#########', '#S.$.$$.#', '#######.#', '#E.$..$.#', '#########'],
  startDir: 'E',
  maxSteps: 200,
};
const F: CartStmt = { type: 'op', op: 'forward' };
const L: CartStmt = { type: 'op', op: 'turnLeft' };
const R: CartStmt = { type: 'op', op: 'turnRight' };
const C: CartStmt = { type: 'op', op: 'collect' };
const rep = (times: number, ...body: CartStmt[]): CartStmt => ({ type: 'repeat', times, body });
const ifSalt = (...body: CartStmt[]): CartStmt => ({ type: 'if', cond: 'saltHere', body });
const passo = [F, ifSalt(C)];
const solution: CartStmt[] = [rep(6, ...passo), R, rep(2, ...passo), R, rep(6, ...passo)];

describe('parseCartGrid', () => {
  it('acha início, depósito e montes de sal', () => {
    const m = parseCartGrid(spec);
    assert.deepEqual(m.start, { x: 1, y: 1 });
    assert.deepEqual(m.depot, { x: 1, y: 3 });
    assert.deepEqual(m.salt, ['3,1', '5,1', '6,1', '3,3', '6,3']);
  });
  it('rejeita grade sem início ou sem depósito', () => {
    assert.throws(() => parseCartGrid({ ...spec, rows: ['#E.#'] }), /S/);
    assert.throws(() => parseCartGrid({ ...spec, rows: ['#S.#'] }), /E/);
  });
});

describe('runCart', () => {
  it('a solução com repetição e condição vence', () => {
    const r = runCart(spec, solution);
    assert.equal(r.status, 'success');
    assert.equal(r.final.collected.length, 5);
  });

  it('o "se" só coleta onde há sal e entra no filme como pergunta', () => {
    const r = runCart(spec, [rep(2, ...passo)]);
    const checks = r.trace.filter((t) => t.ev.type === 'check').map((t) => t.ev.type === 'check' && t.ev.value);
    assert.deepEqual(checks, [false, true]);
    assert.equal(r.final.collected.length, 1);
    assert.equal(r.status, 'incomplete');
  });

  it('repita N vezes executa o corpo N vezes', () => {
    const r = runCart(spec, [rep(3, F)]);
    assert.equal(r.trace.length, 3);
    assert.equal(r.final.x, 4);
  });

  it('repetições aninhadas multiplicam', () => {
    const r = runCart({ ...spec, rows: ['##########', '#S.......#', '#E########'] }, [rep(2, rep(3, F))]);
    assert.equal(r.final.x, 7);
  });

  it('chegar ao depósito com sal faltando é "ficou sal para trás"', () => {
    const semColeta: CartStmt[] = [rep(6, F), R, rep(2, F), R, rep(6, F)];
    assert.equal(runCart(spec, semColeta).status, 'leftSalt');
  });

  it('bater no fim do trilho para com erro', () => {
    const r = runCart(spec, [rep(7, F)]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'bump' });
  });

  it('coletar onde não há sal não é erro, mas não faz nada', () => {
    const r = runCart(spec, [C]);
    assert.deepEqual(r.trace[0]?.ev, { type: 'nothing' });
    assert.equal(r.status, 'incomplete');
  });

  it('respeita maxSteps', () => {
    const r = runCart({ ...spec, maxSteps: 5 }, [rep(10, L)]);
    assert.equal(r.status, 'error');
    assert.deepEqual(r.reason, { type: 'limit' });
    assert.equal(r.trace.length, 5);
  });

  it('guarda o id do bloco em cada passo', () => {
    const r = runCart(spec, [{ type: 'op', op: 'forward', id: 'b1' }]);
    assert.equal(r.trace[0]?.id, 'b1');
  });
});

describe('countBlocks', () => {
  it('conta comandos, repetições e "se"', () => {
    assert.equal(countBlocks(solution), 14);
    assert.equal(countBlocks([]), 0);
  });
});
