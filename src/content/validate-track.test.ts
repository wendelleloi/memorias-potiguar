import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import level03 from './levels/03-macau-guamare/level.json';
import { validateLevel } from './validate';

const clone = () => structuredClone(level03) as Record<string, any>;
const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel: fase 3 (loop-track + math)', () => {
  it('aceita a fase 3', () => {
    assert.deepEqual(validateLevel(level03), []);
  });

  it('rejeita solução que não vence', () => {
    const l = clone();
    l.solution[0].times = 2;
    assert.ok(has(validateLevel(l), 'não vence'));
  });

  it('rejeita solução que passa de 70% de maxBlocks', () => {
    const l = clone();
    l.maxBlocks = 5;
    assert.ok(has(validateLevel(l), '70%'));
  });

  it('exige que a fase precise do "repita"', () => {
    const l = clone();
    l.maxBlocks = 20;
    assert.ok(has(validateLevel(l), 'não exige "repita"'));
  });

  it('exige que a condição seja necessária (erro instrutivo)', () => {
    const l = clone();
    l.track.tanks = '.TTTTTTT';
    l.solution[0].times = 7;
    l.solutionNotes = [
      { from: 0, to: 0, text: 'a' },
      { from: 1, to: 1, text: 'b' },
      { from: 2, to: 3, text: 'c' },
    ];
    assert.ok(has(validateLevel(l), 'condição não é necessária'));
  });

  it('exige que a solução use "ifSalt" quando ele é permitido', () => {
    const l = clone();
    l.track.tanks = '.TTTTTTT';
    l.solution = [{ op: 'repeat', times: 7, body: [{ op: 'forward' }, { op: 'collect' }] }];
    l.solutionNotes = [{ from: 0, to: 2, text: 'x' }];
    assert.ok(has(validateLevel(l), 'deve usar "ifSalt"'));
  });

  it('rejeita repita acima de maxRepeat', () => {
    const l = clone();
    l.solution[0].times = 10;
    assert.ok(has(validateLevel(l), 'maxRepeat'));
  });

  it('rejeita bloco fora de allowedBlocks', () => {
    const l = clone();
    l.allowedBlocks = ['forward', 'collect', 'ifSalt'];
    assert.ok(has(validateLevel(l), 'allowedBlocks'));
  });

  it('rejeita bloco desconhecido na solução', () => {
    const l = clone();
    l.solution[0].body[0].op = 'jump';
    assert.ok(has(validateLevel(l), 'solution[0].body[0].op'));
  });

  it('exige que solutionNotes cubra todos os blocos', () => {
    const l = clone();
    l.solutionNotes.pop();
    assert.ok(has(validateLevel(l), 'solutionNotes'));
  });

  it('rejeita pista sem sal ou com caractere inválido', () => {
    const a = clone();
    a.track.tanks = '........';
    assert.ok(has(validateLevel(a), 'ao menos um tanque com sal'));
    const b = clone();
    b.track.tanks = '.TxT';
    assert.ok(has(validateLevel(b), 'Caractere inválido'));
  });

  it('rejeita experimento de outro motor', () => {
    const l = clone();
    l.reflection.experiment = { type: 'flipSwitch', switchId: 'x' };
    assert.ok(has(validateLevel(l), 'removeCondition'));
  });

  describe('minijogo math', () => {
    it('exige fonte', () => {
      const l = clone();
      l.minigame.source = '';
      assert.ok(has(validateLevel(l), 'source'));
    });
    it('exige total divisível por groupSize', () => {
      const l = clone();
      l.minigame.total = 25;
      assert.ok(has(validateLevel(l), 'divisível'));
    });
    it('limita o número de grupos e o total', () => {
      const a = clone();
      a.minigame.total = 6;
      a.minigame.groupSize = 6;
      assert.ok(has(validateLevel(a), 'de 2 a'));
      const b = clone();
      b.minigame.total = 120;
      b.minigame.groupSize = 12;
      assert.ok(has(validateLevel(b), 'no máximo'));
    });
    it('exige os nomes dos itens e dos grupos', () => {
      for (const f of ['itemName', 'groupName', 'groupNamePlural']) {
        const l = clone();
        delete l.minigame[f];
        assert.ok(has(validateLevel(l), `minigame.${f}`), f);
      }
    });
  });

  describe('story.dialogue', () => {
    it('aceita fase sem fala', () => {
      const l = clone();
      delete l.story.dialogue;
      assert.deepEqual(validateLevel(l), []);
    });
    it('exige who, text e um avatar conhecido', () => {
      const l = clone();
      l.story.dialogue.avatar = 'fantasma';
      assert.ok(has(validateLevel(l), 'story.dialogue'));
    });
    it('recusa frases longas na fala', () => {
      const l = clone();
      l.story.dialogue.text = Array.from({ length: 30 }, () => 'palavra').join(' ') + '.';
      assert.ok(has(validateLevel(l), 'Frase longa'));
    });
  });
});
