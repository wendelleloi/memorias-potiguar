import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applyOrder, inOrder, isPermutation, isSkillKind, moveItem, wrongClassifications, wrongPositions } from '.';

describe('decomposição', () => {
  it('confere a classificação das partes', () => {
    const parts = [
      { id: 'rota', skill: 'grafo' as const },
      { id: 'senha', skill: 'logica' as const },
    ];
    assert.deepEqual(wrongClassifications(parts, { rota: 'grafo', senha: 'logica' }), []);
    assert.deepEqual(wrongClassifications(parts, { rota: 'lista', senha: '' }), ['rota', 'senha']);
    assert.ok(isSkillKind('lista'));
    assert.ok(!isSkillKind('repeticao'));
  });
  it('move itens e confere a ordem', () => {
    assert.deepEqual(moveItem([0, 1, 2, 3], 3, 1), [0, 3, 1, 2]);
    assert.deepEqual(moveItem([0, 1, 2], 0, 5), [0, 1, 2]);
    assert.deepEqual(wrongPositions([0, 2, 1, 3]), [1, 2]);
    assert.ok(inOrder([0, 1, 2]));
    assert.ok(!inOrder([1, 0]));
  });
  it('permutações', () => {
    assert.deepEqual(applyOrder(['a', 'b', 'c'], [2, 0, 1]), ['c', 'a', 'b']);
    assert.ok(isPermutation([2, 0, 1], 3));
    assert.ok(!isPermutation([0, 0, 1], 3));
    assert.ok(!isPermutation([0, 1], 3));
  });
});
