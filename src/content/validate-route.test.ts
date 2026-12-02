import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import level05 from './levels/05-litoral-sul-rotas/level.json';
import { validateLevel } from './validate';

// JSON de teste: `any` só para montar casos inválidos.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const clone = () => structuredClone(level05) as Record<string, any>;
const has = (errs: string[], part: string) => errs.some((e) => e.includes(part));

describe('validateLevel: route-graph e graph-count', () => {
  it('aceita a fase 5', () => {
    assert.deepEqual(validateLevel(level05), []);
  });
  it('recusa solução que não é a mais curta', () => {
    const l = clone();
    l.solution = ['par', 'sjm', 'goi', 'pip'];
    assert.ok(has(validateLevel(l), 'a menor rota soma 80'));
  });
  it('recusa estrada que não existe na solução', () => {
    const l = clone();
    l.solution = ['par', 'tib', 'pip'];
    assert.ok(has(validateLevel(l), 'estrada que não existe'));
  });
  it('recusa empate na menor rota', () => {
    const l = clone();
    l.graph.edges.find((e: { a: string; b: string }) => e.a === 'goi' && e.b === 'pip').km = 25;
    assert.ok(has(validateLevel(l), 'mais de uma rota'));
  });
  it('recusa grafo desconectado e ligação repetida', () => {
    const l = clone();
    l.graph.vertices.push({ id: 'ilha', label: 'Ilha', x: 200, y: 280 });
    assert.ok(has(validateLevel(l), 'conectado'));
    const m = clone();
    m.graph.edges.push({ a: 'nis', b: 'par', km: 5 });
    assert.ok(has(validateLevel(m), 'repete a ligação'));
  });
  it('confere o experimento de fechar estrada', () => {
    const l = clone();
    l.reflection.experiment = { type: 'closeRoad', a: 'par', b: 'pip' };
    assert.ok(has(validateLevel(l), 'que não existe'));
    const m = clone();
    m.reflection.experiment = { type: 'removeCondition' };
    assert.ok(has(validateLevel(m), 'closeRoad'));
  });
  it('graph-count precisa de um único vértice com mais ligações', () => {
    const l = clone();
    l.minigame.graph.edges.push({ a: 'amor', b: 'golfinhos' }, { a: 'amor', b: 'lagoa' });
    assert.ok(has(validateLevel(l), 'único vértice'));
    const m = clone();
    delete m.minigame.unplugged;
    assert.ok(has(validateLevel(m), 'unplugged'));
  });
  it('recusa vértice fora do desenho', () => {
    const l = clone();
    l.graph.vertices[0].x = 500;
    assert.ok(has(validateLevel(l), 'precisa de x entre'));
  });
});
