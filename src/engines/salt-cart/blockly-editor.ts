/**
 * Editor de blocos da Fase 3, com Blockly 13 (mouse e teclado nativos, leitor de tela).
 * Este arquivo só é carregado na Fase 3 (import dinâmico), para não pesar nas outras fases.
 * O editor NUNCA gera JavaScript: ele só converte os blocos numa árvore de dados (CartStmt[]) para o núcleo.
 */
import * as Blockly from 'blockly/core';
import * as PtBr from 'blockly/msg/pt-br';
import { CART_OPS, type CartOp, type CartStmt } from '../../core';
import type { CartBlockKind } from '../../content/types';
import { BLOCKLY_MSG_PT } from './blockly-msg-pt';

const COLORS = { move: '#0b7a8a', turn: '#b58500', act: '#c93d1b', control: '#6a4fb3', start: '#44606a' } as const;

/** Rótulos dos blocos. O texto é a informação principal; a cor só ajuda. */
export const CART_BLOCK_LABEL: Record<CartOp, string> = {
  forward: 'andar',
  turnLeft: 'virar à esquerda',
  turnRight: 'virar à direita',
  collect: 'coletar sal',
};
const OP_BLOCK: Record<CartOp, string> = {
  forward: 'cart_forward',
  turnLeft: 'cart_turn_left',
  turnRight: 'cart_turn_right',
  collect: 'cart_collect',
};
const OP_COLOR: Record<CartOp, string> = {
  forward: COLORS.move,
  turnLeft: COLORS.turn,
  turnRight: COLORS.turn,
  collect: COLORS.act,
};

let defined = false;
function defineBlocks(): void {
  if (defined) return;
  defined = true;
  Blockly.setLocale(PtBr as unknown as Record<string, string>);
  Blockly.setLocale(BLOCKLY_MSG_PT);
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'cart_start',
      message0: 'quando começar',
      nextStatement: null,
      colour: COLORS.start,
      tooltip: 'O programa começa aqui. Encaixe os blocos embaixo.',
    },
    ...CART_OPS.map((op) => ({
      type: OP_BLOCK[op],
      message0: CART_BLOCK_LABEL[op],
      previousStatement: null,
      nextStatement: null,
      colour: OP_COLOR[op],
      tooltip: `Comando: ${CART_BLOCK_LABEL[op]}.`,
    })),
    {
      type: 'cart_repeat',
      message0: 'repita %1 vezes',
      args0: [{ type: 'field_number', name: 'TIMES', value: 2, min: 1, max: 20, precision: 1 }],
      message1: 'faça %1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.control,
      tooltip: 'Repete os blocos de dentro o número de vezes escolhido.',
    },
    {
      type: 'cart_if_salt',
      message0: 'se houver sal aqui, então',
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.control,
      tooltip: 'Só faz os blocos de dentro se houver um monte de sal na casa do carrinho.',
    },
  ]);
}


function toolbox(kinds: readonly CartBlockKind[]): Blockly.utils.toolbox.ToolboxDefinition {
  const type = (k: CartBlockKind): string =>
    k === 'repeat' ? 'cart_repeat' : k === 'ifSalt' ? 'cart_if_salt' : OP_BLOCK[k];
  return { kind: 'flyoutToolbox', contents: kinds.map((k) => ({ kind: 'block', type: type(k), gap: 14 })) };
}

const BLOCK_OP: Record<string, CartOp> = Object.fromEntries(CART_OPS.map((op) => [OP_BLOCK[op], op]));

/** Converte a pilha de blocos (a partir de `block`) na árvore de dados do núcleo. */
function toStmts(block: Blockly.Block | null): CartStmt[] {
  const out: CartStmt[] = [];
  for (let b = block; b; b = b.getNextBlock()) {
    if (!b.isEnabled()) continue;
    const op = BLOCK_OP[b.type];
    if (op) out.push({ type: 'op', op, id: b.id });
    else if (b.type === 'cart_repeat') {
      const times = Number(b.getFieldValue('TIMES'));
      out.push({ type: 'repeat', times, body: toStmts(b.getInputTargetBlock('DO')), id: b.id });
    } else if (b.type === 'cart_if_salt') {
      out.push({ type: 'if', cond: 'saltHere', body: toStmts(b.getInputTargetBlock('DO')), id: b.id });
    }
  }
  return out;
}

export interface CartEditor {
  /** Programa ligado ao bloco "quando começar". Blocos soltos ficam de fora. */
  program(): CartStmt[];
  /** Quantos blocos soltos (fora do programa) existem. */
  looseCount(): number;
  highlight(id: string | null): void;
  /** Troca o programa (usado pela dica 3, "solução comentada"). */
  load(program: readonly CartStmt[]): void;
  clear(): void;
  onChange(fn: () => void): void;
  dispose(): void;
}

export function createCartEditor(host: HTMLElement, kinds: readonly CartBlockKind[]): CartEditor {
  defineBlocks();
  const ws = Blockly.inject(host, {
    toolbox: toolbox(kinds),
    // Imagens do próprio pacote, servidas pelo jogo (offline). Caminho relativo por causa de base './'.
    media: 'blockly-media/',
    trashcan: true,
    sounds: false,
    renderer: 'zelos',
    move: { scrollbars: true, drag: true, wheel: false },
    // Tela estreita (celular): blocos menores para caber a caixa de blocos e a área de montar.
    zoom: { controls: true, startScale: host.clientWidth < 600 ? 0.7 : 0.9 },
    grid: { spacing: 24, length: 2, colour: '#dbe7e5', snap: true },
  });
  const start = () => ws.getTopBlocks(false).find((b) => b.type === 'cart_start') ?? null;
  const ensureStart = (): Blockly.BlockSvg => {
    const found = start() as Blockly.BlockSvg | null;
    if (found) return found;
    const b = ws.newBlock('cart_start');
    b.setDeletable(false);
    b.initSvg();
    b.render();
    b.moveBy(24, 24);
    return b;
  };
  // Garante que "quando começar" apareça fora da caixa de blocos, mesmo em tela estreita.
  ws.scrollBoundsIntoView(ensureStart().getBoundingRectangle());

  const build = (list: readonly CartStmt[], parent: Blockly.Connection | null): void => {
    let conn = parent;
    for (const s of list) {
      const type =
        s.type === 'op' ? OP_BLOCK[s.op] : s.type === 'repeat' ? 'cart_repeat' : 'cart_if_salt';
      const b = ws.newBlock(type);
      if (s.type === 'repeat') b.setFieldValue(String(s.times), 'TIMES');
      b.initSvg();
      b.render();
      if (conn && b.previousConnection) conn.connect(b.previousConnection);
      if (s.type !== 'op') build(s.body, b.getInput('DO')?.connection ?? null);
      conn = b.nextConnection;
    }
  };

  return {
    program: () => toStmts(start()?.getNextBlock() ?? null),
    looseCount: () => ws.getTopBlocks(false).filter((b) => b.type !== 'cart_start').length,
    highlight: (id) => ws.highlightBlock(id),
    load(program) {
      ws.clear();
      const s = ensureStart();
      build(program, s.nextConnection);
    },
    clear() {
      ws.clear();
      ensureStart();
    },
    onChange(fn) {
      ws.addChangeListener((e) => {
        if (!e.isUiEvent) fn();
      });
    },
    dispose: () => ws.dispose(),
  };
}
