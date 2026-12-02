import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyOp, duplicates, missionDone, runAllMissions, runMission, type ListSpec } from '.';

const L = ['rede', 'queijo', 'chapeu', 'queijo'];

describe('applyOp', () => {
  it('insere na posição e empurra o resto', () => {
    assert.deepEqual(applyOp(L, { op: 'insert', item: 'bordado', at: 3 }, 8).list, [
      'rede',
      'queijo',
      'bordado',
      'chapeu',
      'queijo',
    ]);
  });
  it('insere no fim (tamanho + 1), mas não deixa buraco', () => {
    assert.equal(applyOp(L, { op: 'insert', item: 'x', at: 5 }, 8).list.at(-1), 'x');
    const r = applyOp(L, { op: 'insert', item: 'x', at: 7 }, 8);
    assert.deepEqual(r.error, { type: 'badPosition', at: 7, max: 5 });
    assert.deepEqual(r.list, L);
  });
  it('recusa inserir com a barraca cheia', () => {
    assert.deepEqual(applyOp(L, { op: 'insert', item: 'x', at: 1 }, 4).error, { type: 'full', max: 4 });
  });
  it('remove e puxa o resto', () => {
    assert.deepEqual(applyOp(L, { op: 'remove', at: 2 }, 8).list, ['rede', 'chapeu', 'queijo']);
    assert.equal(applyOp(L, { op: 'remove', at: 0 }, 8).error?.type, 'badPosition');
    assert.equal(applyOp(L, { op: 'remove', at: 5 }, 8).error?.type, 'badPosition');
  });
  it('busca olha posição por posição e para no primeiro', () => {
    const r = applyOp(L, { op: 'find', item: 'queijo' }, 8);
    assert.deepEqual([r.looked, r.found, r.error], [[1, 2], 2, null]);
  });
  it('busca sem achar olha a lista toda', () => {
    const r = applyOp(L, { op: 'find', item: 'bolo' }, 8);
    assert.deepEqual([r.looked, r.found], [[1, 2, 3, 4], null]);
    assert.deepEqual(r.error, { type: 'notFound', item: 'bolo', looked: 4 });
  });
  it('não muda a lista original', () => {
    const copy = [...L];
    applyOp(L, { op: 'remove', at: 1 }, 8);
    assert.deepEqual(L, copy);
  });
});

const SPEC: ListSpec = {
  initial: ['rede', 'queijo', 'chapeu', 'queijo'],
  maxLength: 6,
  missions: [
    { type: 'edit', text: 'Bordado na 3.', target: ['rede', 'queijo', 'bordado', 'chapeu', 'queijo'] },
    { type: 'edit', text: 'Tire o repetido.', target: ['rede', 'queijo', 'bordado', 'chapeu'] },
    { type: 'find', text: 'Ache o chapéu.', item: 'chapeu' },
  ],
};

describe('missões', () => {
  it('a solução cumpre todas, em ordem', () => {
    const r = runAllMissions(SPEC, [
      [{ op: 'insert', item: 'bordado', at: 3 }],
      [{ op: 'remove', at: 5 }],
      [{ op: 'find', item: 'chapeu' }],
    ]);
    assert.deepEqual(r.done, [true, true, true]);
    assert.deepEqual(r.final, ['rede', 'queijo', 'bordado', 'chapeu']);
  });
  it('lugar errado não cumpre, e o erro para a missão', () => {
    assert.equal(runMission(SPEC, 0, SPEC.initial, [{ op: 'insert', item: 'bordado', at: 2 }]).done, false);
    const r = runMission(SPEC, 0, SPEC.initial, [
      { op: 'remove', at: 9 },
      { op: 'insert', item: 'bordado', at: 3 },
    ]);
    assert.equal(r.error?.type, 'badPosition');
    assert.deepEqual(r.list, SPEC.initial);
  });
  it('buscar outra peça não cumpre a busca', () => {
    const r = applyOp(SPEC.initial, { op: 'find', item: 'rede' }, 6);
    assert.equal(missionDone(SPEC.missions[2]!, SPEC.initial, r, { op: 'find', item: 'rede' }), false);
  });
  it('duplicates acha o repetido', () => {
    assert.deepEqual(duplicates(L), ['queijo']);
  });
});
