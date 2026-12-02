import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  countNodes,
  findNode,
  fromCmds,
  idAtPath,
  insertBlock,
  makeNode,
  moveBlock,
  removeBlock,
  toCmds,
  type Cursor,
  type TrackCmd,
  type TreeNode,
} from './index';

let seq = 0;
const id = () => ++seq;
const node = (op: Parameters<typeof makeNode>[0], times?: number) => makeNode(op, id(), times);

describe('edição da árvore', () => {
  it('constrói "repita > andar, se houver sal > coletar" como o aluno faria', () => {
    const root: TreeNode[] = [];
    let cursor: Cursor = { into: 'root' };
    cursor = insertBlock(root, cursor, node('repeat', 6));
    assert.deepEqual(cursor, { into: root[0]!.id }, 'depois de um repita, os próximos entram dentro dele');
    cursor = insertBlock(root, cursor, node('forward'));
    cursor = insertBlock(root, cursor, node('ifSalt'));
    cursor = insertBlock(root, cursor, node('collect'));
    assert.equal(countNodes(root), 4);
    assert.deepEqual(toCmds(root), [
      { op: 'repeat', times: 6, body: [{ op: 'forward' }, { op: 'ifSalt', then: [{ op: 'collect' }] }] },
    ]);
  });

  it('inserir depois de um bloco coloca o novo logo em seguida, na mesma lista', () => {
    const a = node('forward');
    const b = node('forward');
    const root: TreeNode[] = [a, b];
    insertBlock(root, { after: a.id }, node('collect'));
    assert.deepEqual(root.map((n) => n.op), ['forward', 'collect', 'forward']);
  });

  it('inserir depois de um repita o deixa fora dele', () => {
    const rep = makeNode('repeat', id(), 2);
    const root: TreeNode[] = [rep];
    insertBlock(root, { after: rep.id }, node('collect'));
    assert.deepEqual(root.map((n) => n.op), ['repeat', 'collect']);
    assert.equal(rep.op === 'repeat' && rep.body.length, 0);
  });

  it('cursor perdido cai no fim do programa', () => {
    const root: TreeNode[] = [node('forward')];
    insertBlock(root, { after: 99999 }, node('collect'));
    assert.deepEqual(root.map((n) => n.op), ['forward', 'collect']);
  });

  it('remover devolve o irmão anterior, ou o pai quando a lista esvazia', () => {
    const inner = node('forward');
    const rep = { ...makeNode('repeat', id(), 3), body: [inner] } as TreeNode;
    const first = node('collect');
    const root: TreeNode[] = [first, rep];
    assert.deepEqual(removeBlock(root, inner.id), { into: rep.id });
    assert.deepEqual(removeBlock(root, rep.id), { after: first.id });
    assert.deepEqual(removeBlock(root, first.id), { into: 'root' });
    assert.equal(root.length, 0);
  });

  it('mover troca com o vizinho e para nas pontas', () => {
    const a = node('forward');
    const b = node('collect');
    const root: TreeNode[] = [a, b];
    assert.equal(moveBlock(root, a.id, -1), false);
    assert.equal(moveBlock(root, a.id, 1), true);
    assert.deepEqual(root.map((n) => n.id), [b.id, a.id]);
    assert.equal(moveBlock(root, a.id, 1), false);
  });

  it('idAtPath liga o caminho do interpretador ao bloco da tela', () => {
    const coll = node('collect');
    const iff = { ...makeNode('ifSalt', id()), then: [coll] } as TreeNode;
    const fwd = node('forward');
    const rep = { ...makeNode('repeat', id(), 4), body: [fwd, iff] } as TreeNode;
    const root: TreeNode[] = [rep];
    assert.equal(idAtPath(root, [0]), rep.id);
    assert.equal(idAtPath(root, [0, 0]), fwd.id);
    assert.equal(idAtPath(root, [0, 1, 0]), coll.id);
    assert.equal(idAtPath(root, [1]), null);
    assert.equal(findNode(root, coll.id), coll);
  });

  it('fromCmds e toCmds são inversos e dão ids novos', () => {
    const cmds: TrackCmd[] = [{ op: 'repeat', times: 6, body: [{ op: 'forward' }, { op: 'ifSalt', then: [{ op: 'collect' }] }] }];
    const tree = fromCmds(cmds, id);
    assert.deepEqual(toCmds(tree), cmds);
    assert.equal(new Set([tree[0]!.id]).size, 1);
  });
});
