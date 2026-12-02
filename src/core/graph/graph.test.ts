import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  countShortest,
  degree,
  distancesFrom,
  edgeBetween,
  isConnected,
  neighbors,
  routeInfo,
  shortestPath,
  withoutEdge,
  type GraphSpec,
} from '.';

const G: GraphSpec = {
  vertices: ['par', 'nis', 'sjm', 'goi', 'tib', 'pip'],
  edges: [
    { a: 'par', b: 'nis', km: 25 },
    { a: 'par', b: 'sjm', km: 20 },
    { a: 'nis', b: 'sjm', km: 15 },
    { a: 'sjm', b: 'goi', km: 35 },
    { a: 'nis', b: 'tib', km: 45 },
    { a: 'goi', b: 'tib', km: 20 },
    { a: 'tib', b: 'pip', km: 10 },
    { a: 'goi', b: 'pip', km: 30 },
  ],
};

describe('grafo', () => {
  it('acha estrada nos dois sentidos e as vizinhas', () => {
    assert.equal(edgeBetween(G, 'pip', 'tib')?.km, 10);
    assert.equal(edgeBetween(G, 'par', 'pip'), null);
    assert.deepEqual(
      neighbors(G, 'tib').map((n) => n.id),
      ['nis', 'goi', 'pip'],
    );
    assert.equal(degree(G, 'goi'), 3);
  });
  it('soma a rota e conta as arestas', () => {
    assert.deepEqual(routeInfo(G, ['par', 'nis', 'tib', 'pip']), { ok: true, total: 80, edges: 3, error: null });
    assert.equal(routeInfo(G, ['par']).edges, 0);
  });
  it('avisa onde falta estrada', () => {
    const r = routeInfo(G, ['par', 'nis', 'pip']);
    assert.deepEqual(r.error, { type: 'noRoad', from: 'nis', to: 'pip', index: 2 });
    assert.equal(r.ok, false);
  });
  it('menor caminho', () => {
    assert.deepEqual(shortestPath(G, 'par', 'pip'), { total: 80, path: ['par', 'nis', 'tib', 'pip'] });
    assert.equal(shortestPath({ vertices: ['a', 'b'], edges: [] }, 'a', 'b'), null);
  });
  it('conta empates do menor caminho', () => {
    assert.equal(countShortest(G, 'par', 'pip'), 1);
    const tie = { ...G, edges: G.edges.map((e) => (e.a === 'goi' && e.b === 'pip' ? { ...e, km: 25 } : e)) };
    assert.equal(countShortest(tie, 'par', 'pip'), 2);
  });
  it('conectado', () => {
    assert.ok(isConnected(G));
    assert.ok(!isConnected({ vertices: ['a', 'b'], edges: [] }));
  });
  it('distâncias a partir da origem e estrada fechada', () => {
    const d = distancesFrom(G, 'par');
    assert.equal(d.get('par'), 0);
    assert.equal(d.get('tib'), 70);
    assert.equal(d.get('pip'), 80);
    const closed = withoutEdge(G, 'tib', 'nis');
    assert.equal(closed.edges.length, G.edges.length - 1);
    assert.equal(shortestPath(closed, 'par', 'pip')?.total, 85);
    assert.equal(countShortest(closed, 'par', 'pip'), 2);
  });
});
