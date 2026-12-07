import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  pinLabel,
  journey,
  RN_BOUNDS,
  insideRnBounds,
  levelStatuses,
  markDone,
  neighborsPoints,
  outlinePoints,
  parseProgress,
  project,
  skillEntries,
  type ProgressLevel,
} from '.';

const lv = (id: string, order: number, codes: string[]): ProgressLevel => ({
  id,
  order,
  city: `Cidade ${order}`,
  title: `Fase ${order}`,
  skills: codes.map((code) => ({ code, label: `Habilidade ${code}`, verify: true })),
  interdisciplinary: ['História'],
});
const LEVELS = [lv('c', 3, ['EF05CO04']), lv('a', 1, ['EF05CO01']), lv('b', 2, ['EF05CO03', 'EF05CO01'])];

describe('parseProgress', () => {
  it('aceita o formato salvo', () => {
    assert.deepEqual(parseProgress({ done: ['a', 'b'] }), { done: ['a', 'b'] });
  });
  it('ignora lixo e repetições', () => {
    assert.deepEqual(parseProgress(null), { done: [] });
    assert.deepEqual(parseProgress('x'), { done: [] });
    assert.deepEqual(parseProgress({ done: 'a' }), { done: [] });
    assert.deepEqual(parseProgress({ done: ['a', 1, '', 'a'] }), { done: ['a'] });
  });
});

describe('levelStatuses', () => {
  it('só a primeira fase começa aberta, pela ordem e não pela lista', () => {
    const s = levelStatuses(LEVELS, { done: [] });
    assert.deepEqual([s.get('a'), s.get('b'), s.get('c')], ['open', 'locked', 'locked']);
  });
  it('concluir uma fase abre a seguinte', () => {
    const s = levelStatuses(LEVELS, markDone({ done: [] }, 'a'));
    assert.deepEqual([s.get('a'), s.get('b'), s.get('c')], ['done', 'open', 'locked']);
  });
  it('ignora ids que não existem mais', () => {
    const s = levelStatuses(LEVELS, { done: ['antiga', 'a', 'b'] });
    assert.deepEqual([s.get('a'), s.get('b'), s.get('c')], ['done', 'done', 'open']);
  });
  it('markDone não repete', () => {
    const p = markDone({ done: ['a'] }, 'a');
    assert.deepEqual(p.done, ['a']);
  });
});

describe('skillEntries', () => {
  it('uma linha por código, na ordem das fases', () => {
    const e = skillEntries(LEVELS, { done: [] });
    assert.deepEqual(
      e.map((x) => [x.code, x.order]),
      [
        ['EF05CO01', 1],
        ['EF05CO03', 2],
        ['EF05CO04', 3],
      ],
    );
    assert.ok(e.every((x) => !x.conquered && x.verify));
  });
  it('mesmo código com nome diferente vira outra linha', () => {
    const l = lv('d', 4, ['EF05CO04']);
    l.skills[0]!.label = 'Outra';
    assert.equal(skillEntries([...LEVELS, l], { done: [] }).length, 4);
  });
  it('conquista ao concluir qualquer fase que tenha a habilidade', () => {
    const e = skillEntries(LEVELS, { done: ['b'] });
    assert.deepEqual(
      e.map((x) => x.conquered),
      [true, true, false],
    );
  });
});

describe('mapa do RN', () => {
  it('projeta os cantos nos cantos do desenho', () => {
    assert.deepEqual(project(RN_BOUNDS.north, RN_BOUNDS.west, 400, 300), { x: 0, y: 0 });
    assert.deepEqual(project(RN_BOUNDS.south, RN_BOUNDS.east, 400, 300), { x: 400, y: 300 });
  });
  it('Natal fica a leste e ao norte de Caicó', () => {
    const natal = project(-5.79, -35.21, 400, 300);
    const caico = project(-6.46, -37.1, 400, 300);
    assert.ok(natal.x > caico.x && natal.y < caico.y);
  });
  it('reconhece pontos dentro e fora dos limites', () => {
    assert.ok(insideRnBounds(-5.79, -35.21));
    assert.ok(!insideRnBounds(-8.05, -34.9)); // Recife
  });
  it('o contorno cabe no desenho', () => {
    const pts = outlinePoints(400, 300)
      .split(' ')
      .map((p) => p.split(',').map(Number));
    assert.ok(pts.length > 50 && pts.every(([x, y]) => x! >= 0 && x! <= 400 && y! >= 0 && y! <= 300));
  });
  it('os estados vizinhos formam um polígono válido', () => {
    const pts = neighborsPoints(400, 300)
      .split(' ')
      .map((p) => p.split(',').map(Number));
    assert.ok(pts.length >= 6 && pts.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)));
  });
  it('trajeto na ordem em que as fases foram concluídas', () => {
    const ls = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    assert.deepEqual(
      journey(ls, { done: ['c', 'x', 'a'] }).map((l) => l.id),
      ['c', 'a'],
    );
    assert.deepEqual(journey(ls, { done: [] }), []);
  });
  it('nome do ponto fica dentro do desenho perto das bordas', () => {
    assert.equal(pinLabel(600, 100, 640, 400).anchor, 'end');
    assert.equal(pinLabel(20, 100, 640, 400).anchor, 'start');
    assert.deepEqual(pinLabel(320, 380, 640, 400), { dx: 0, dy: -26, anchor: 'middle' });
  });
});
