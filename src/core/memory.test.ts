import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { flip, memoryDone, newMemory, shuffleCards } from './memory';

describe('memória', () => {
  it('embaralha com duas cartas de cada par, sempre igual para o mesmo seed', () => {
    const a = shuffleCards(['x', 'y', 'z'], 7);
    assert.equal(a.length, 6);
    assert.deepEqual([...a].sort(), ['x', 'x', 'y', 'y', 'z', 'z']);
    assert.deepEqual(a, shuffleCards(['x', 'y', 'z'], 7));
  });
  it('forma par e termina', () => {
    let s = newMemory(['a', 'b', 'a', 'b']);
    s = flip(s, 0).state;
    const r = flip(s, 2);
    assert.equal(r.ev.type, 'match');
    s = flip(flip(r.state, 1).state, 3).state;
    assert.ok(memoryDone(s));
  });
  it('sem par, as duas ficam abertas até a próxima jogada', () => {
    let s = newMemory(['a', 'b', 'a', 'b']);
    s = flip(s, 0).state;
    const miss = flip(s, 1);
    assert.deepEqual([miss.ev.type, miss.state.open], ['miss', [0, 1]]);
    const next = flip(miss.state, 2);
    assert.deepEqual([next.ev.type, next.state.open], ['first', [2]]);
  });
  it('ignora carta já aberta ou já formada', () => {
    let s = newMemory(['a', 'a']);
    s = flip(s, 0).state;
    assert.equal(flip(s, 0).ev.type, 'ignored');
    s = flip(s, 1).state;
    assert.equal(flip(s, 0).ev.type, 'ignored');
  });
});
