import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import level01 from './levels/01-natal-forte/level.json';
import level02 from './levels/02-mossoro-liberdade/level.json';
import { validateLevel } from './validate';

const clone = () => structuredClone(level01) as Record<string, any>;
const clone02 = () => structuredClone(level02) as Record<string, any>;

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
    l.engine = 'motor-inexistente';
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

  it('aceita a fase 2 (logic-locks + truefalse)', () => {
    assert.deepEqual(validateLevel(level02), []);
  });

  it('rejeita solução que não bate com a avaliação lógica dos cadeados', () => {
    const l = clone02();
    const firstId = l.locks[0].id;
    l.solution[firstId] = !l.solution[firstId];
    l.solutionNotes[0].answer = l.solution[firstId];
    assert.ok(has(validateLevel(l), 'não bate com o resultado lógico'));
  });

  it('rejeita cadeado com quantidade errada de partes para o operador', () => {
    const l = clone02();
    l.locks[1].parts.pop();
    assert.ok(has(validateLevel(l), 'exatamente 2 partes'));
  });

  it('rejeita truefalse com todas as afirmações iguais', () => {
    const l = clone02();
    l.minigame.statements.forEach((s: { answer: boolean }) => {
      s.answer = true;
    });
    assert.ok(has(validateLevel(l), 'verdadeira e uma falsa'));
  });

  describe('photo', () => {
    it('aceita fase sem foto', () => {
      const l = clone();
      delete l.photo;
      assert.deepEqual(validateLevel(l), []);
    });

    for (const field of ['author', 'url', 'alt', 'file', 'license']) {
      it(`exige photo.${field}`, () => {
        const l = clone();
        delete l.photo[field];
        assert.ok(has(validateLevel(l), `photo.${field}`));
      });
    }

    for (const license of ['CC BY-NC 4.0', 'CC BY-ND 2.0', 'CC BY-NC-SA 4.0', 'uso livre']) {
      it(`recusa licença "${license}"`, () => {
        const l = clone();
        l.photo.license = license;
        assert.ok(has(validateLevel(l), 'não é aceita'));
      });
    }

    for (const license of ['CC0', 'Domínio público', 'CC BY 2.0', 'CC BY-SA 4.0']) {
      it(`aceita licença "${license}"`, () => {
        const l = clone();
        l.photo.license = license;
        assert.deepEqual(validateLevel(l), []);
      });
    }

    it('recusa link sem https', () => {
      const l = clone();
      l.photo.url = 'commons.wikimedia.org/wiki/File:x.jpg';
      assert.ok(has(validateLevel(l), 'photo.url'));
    });
  });
});

describe('validateLevel: map', () => {
  it('exige map com lat e lon', () => {
    const l = structuredClone(level01) as Record<string, any>;
    delete l.map;
    assert.ok(validateLevel(l).some((e) => e.includes('map precisa')));
  });
  it('recusa ponto fora do RN', () => {
    const l = structuredClone(level01) as Record<string, any>;
    l.map = { lat: -8.05, lon: -34.9 };
    assert.ok(validateLevel(l).some((e) => e.includes('fora do Rio Grande do Norte')));
  });
});
