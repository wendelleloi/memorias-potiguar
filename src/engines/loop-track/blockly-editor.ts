/**
 * Editor de blocos da Fase 3 com Blockly 13: arrastar com o mouse e montar só com o teclado (navegação nativa).
 * Carregado por import dinâmico, só na Fase 3. NUNCA gera JavaScript: os blocos viram TrackCmd[] (dados).
 * Decisão registrada em docs/adr/0003-blockly-13-sem-plugin.md.
 */
import * as Blockly from 'blockly/core';
import * as PtBr from 'blockly/msg/pt-br';
import type { TrackBlockKind, TrackCmd } from '../../core';
import { TRACK_BLOCKS_INFO } from '../../i18n/pt-BR';
import { BLOCKLY_MSG_PT } from './blockly-msg-pt';

/** Mesmas cores das categorias do jogo (tokens.css). A cor só ajuda: o texto do bloco é a informação. */
const COLORS = { move: '#0b7a8a', loop: '#6a4fb3', cond: '#b58500', act: '#c93d1b', start: '#44606a' } as const;

const TYPE: Record<TrackBlockKind, string> = {
  forward: 'track_forward',
  collect: 'track_collect',
  repeat: 'track_repeat',
  ifSalt: 'track_if_salt',
};

let defined = false;
function defineBlocks(maxRepeat: number): void {
  if (!defined) {
    Blockly.setLocale(PtBr as unknown as Record<string, string>);
    Blockly.setLocale(BLOCKLY_MSG_PT);
  }
  defined = true;
  // Redefine a cada fase: o limite do "repita" vem do level.json.
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'track_start',
      message0: 'ao começar',
      nextStatement: null,
      colour: COLORS.start,
      tooltip: 'O programa começa aqui. Encaixe os blocos embaixo.',
    },
    {
      type: TYPE.forward,
      message0: TRACK_BLOCKS_INFO.forward.label,
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.move,
      tooltip: 'Leva o carrinho para o próximo tanque.',
    },
    {
      type: TYPE.collect,
      message0: TRACK_BLOCKS_INFO.collect.label,
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.act,
      tooltip: 'Coleta o sal do tanque onde o carrinho está.',
    },
    {
      type: TYPE.repeat,
      message0: 'repita %1 vezes',
      args0: [{ type: 'field_number', name: 'TIMES', value: 2, min: 1, max: maxRepeat, precision: 1 }],
      message1: 'faça %1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.loop,
      tooltip: `Repete os blocos de dentro. Escolha de 1 a ${maxRepeat} vezes.`,
    },
    {
      type: TYPE.ifSalt,
      message0: TRACK_BLOCKS_INFO.ifSalt.label,
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLORS.cond,
      tooltip: 'Só faz os blocos de dentro se o tanque tiver sal.',
    },
  ]);
}

/** Converte a pilha de blocos (a partir de `block`) em dados para o núcleo. */
function toCmds(block: Blockly.Block | null): TrackCmd[] {
  const out: TrackCmd[] = [];
  for (let b = block; b; b = b.getNextBlock()) {
    if (!b.isEnabled()) continue;
    if (b.type === TYPE.forward) out.push({ op: 'forward' });
    else if (b.type === TYPE.collect) out.push({ op: 'collect' });
    else if (b.type === TYPE.repeat) {
      out.push({ op: 'repeat', times: Number(b.getFieldValue('TIMES')), body: toCmds(b.getInputTargetBlock('DO')) });
    } else if (b.type === TYPE.ifSalt) out.push({ op: 'ifSalt', then: toCmds(b.getInputTargetBlock('DO')) });
  }
  return out;
}

export interface TrackEditor {
  /** Programa encaixado em "ao começar". Blocos soltos ficam de fora. */
  program(): TrackCmd[];
  /** Quantos grupos de blocos estão soltos, fora do programa. */
  looseCount(): number;
  /** Destaca o bloco no caminho `path` (o mesmo caminho do trace do núcleo), ou nenhum. */
  highlight(path: readonly number[] | null): void;
  /** Troca o programa (dica 3, "copiar para o meu programa"). */
  load(program: readonly TrackCmd[]): void;
  onChange(fn: () => void): void;
  dispose(): void;
}

export function createTrackEditor(host: HTMLElement, kinds: readonly TrackBlockKind[], maxRepeat: number): TrackEditor {
  defineBlocks(maxRepeat);
  const ws = Blockly.inject(host, {
    toolbox: { kind: 'flyoutToolbox', contents: kinds.map((k) => ({ kind: 'block', type: TYPE[k], gap: 14 })) },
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
  const start = () => ws.getTopBlocks(false).find((b) => b.type === 'track_start') ?? null;
  const ensureStart = (): Blockly.BlockSvg => {
    const found = start() as Blockly.BlockSvg | null;
    if (found) return found;
    const b = ws.newBlock('track_start');
    b.setDeletable(false);
    b.initSvg();
    b.render();
    b.moveBy(24, 24);
    return b;
  };
  // Garante que "ao começar" apareça fora da caixa de blocos, mesmo em tela estreita.
  ws.scrollBoundsIntoView(ensureStart().getBoundingRectangle());

  const build = (list: readonly TrackCmd[], parent: Blockly.Connection | null): void => {
    let conn = parent;
    for (const c of list) {
      const b = ws.newBlock(TYPE[c.op]);
      if (c.op === 'repeat') b.setFieldValue(String(c.times), 'TIMES');
      b.initSvg();
      b.render();
      if (conn && b.previousConnection) conn.connect(b.previousConnection);
      if (c.op === 'repeat' || c.op === 'ifSalt') {
        build(c.op === 'repeat' ? c.body : c.then, b.getInput('DO')?.connection ?? null);
      }
      conn = b.nextConnection;
    }
  };

  /** Bloco do Blockly no caminho `path`, andando pela pilha ativa como o núcleo faz. */
  const blockAt = (path: readonly number[]): Blockly.Block | null => {
    let first: Blockly.Block | null = start()?.getNextBlock() ?? null;
    let found: Blockly.Block | null = null;
    for (const i of path) {
      let b = first;
      for (let k = 0; b && k < i; b = b.getNextBlock()) if (b.isEnabled()) k++;
      while (b && !b.isEnabled()) b = b.getNextBlock();
      if (!b) return null;
      found = b;
      first = b.getInputTargetBlock('DO');
    }
    return found;
  };

  return {
    program: () => toCmds(start()?.getNextBlock() ?? null),
    looseCount: () => ws.getTopBlocks(false).filter((b) => b.type !== 'track_start').length,
    highlight: (path) => ws.highlightBlock(path ? (blockAt(path)?.id ?? null) : null),
    load(program) {
      ws.clear();
      build(program, ensureStart().nextConnection);
    },
    onChange(fn) {
      ws.addChangeListener((e) => {
        if (!e.isUiEvent) fn();
      });
    },
    dispose: () => ws.dispose(),
  };
}
