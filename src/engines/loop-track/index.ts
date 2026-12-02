import { trackSpec } from '../../content/spec';
import type { Level, LoopTrackLevel } from '../../content/types';
import {
  childList,
  countBlocks,
  countNodes,
  findNode,
  flatten,
  fromCmds,
  hasCondition,
  idAtPath,
  insertBlock,
  locate,
  makeNode,
  moveBlock,
  parseTrack,
  removeBlock,
  removeConditions,
  runTrack,
  toCmds,
  unrolledSize,
  type Cursor,
  type TrackBlockKind,
  type TrackCmd,
  type TrackRunResult,
  type TrackSpec,
  type TrackTraceEntry,
  type TreeNode,
} from '../../core';
import { HINT_TITLES, TRACK_BLOCKS_INFO, TRACK_CATEGORIES, trackBlockName, trackMsg } from '../../i18n/pt-BR';
import { TRACK_ICON, salinoIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';
import { createTrackBoard, type TrackBoard } from './board';

type CategoryId = (typeof TRACK_CATEGORIES)[number]['id'];

/** "1, 2 e 3" em português. */
const listPt = (items: number[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;

function boardLabel(spec: TrackSpec): string {
  const map = parseTrack(spec);
  const salty = map.salt.flatMap((s, i) => (s ? [i + 1] : []));
  return `Trilho com ${map.length} tanques. O carrinho começa no tanque 1. Há sal nos tanques ${listPt(salty)}.`;
}

/** Texto do bloco na paleta. O bloco "repita" ainda não tem número. */
const paletteLabel = (op: TrackBlockKind): string =>
  op === 'repeat' ? 'repita … vezes' : TRACK_BLOCKS_INFO[op].label;

/** Tela do puzzle "programar o carrinho de sal" com repetição e condição. */
class LoopTrackView {
  private readonly spec: TrackSpec;
  private readonly board: TrackBoard;
  private readonly totalSalt: number;
  private program: TreeNode[] = [];
  private cursor: Cursor = { into: 'root' };
  private category: CategoryId;
  private nextId = 0;
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  private token = 0; // muda para cancelar uma animação em andamento
  private busy = false;
  private stepper: { result: TrackRunResult; k: number } | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: LoopTrackLevel,
    private readonly ctx: EngineContext,
  ) {
    this.spec = trackSpec(level);
    this.totalSalt = parseTrack(this.spec).totalSalt;
    this.category = this.categories()[0]?.id ?? 'move';
    host.innerHTML = this.template();
    this.board = createTrackBoard($('#lt-svg', host), this.spec, boardLabel(this.spec));
    this.renderCategories();
    this.renderPalette();
    this.renderProgram();
    this.renderHints();
    this.updateScore(0);
    this.say(trackMsg.hello);
    this.bind();
  }

  dispose(): void {
    this.token++;
    this.busy = false;
  }

  /* ---------- estrutura ---------- */
  private template(): string {
    return `
    <div class="lt">
      <div class="board lt-board"><div id="lt-svg"></div></div>
      <div class="lt-main">
        <section class="card lt-editor panel" aria-labelledby="t-puzzle">
          <h2 id="t-puzzle" tabindex="-1">Programe o carrinho de sal</h2>
          <p>${esc(this.level.goal)}</p>
          <div class="lt-ed">
            <div class="lt-left">
              <div class="lt-cats" id="cats" role="group" aria-label="Tipos de bloco"></div>
              <div class="lt-pal" id="palette" role="group" aria-label="Blocos para adicionar"></div>
            </div>
            <div class="lt-ws">
              <h3>Seu programa <small id="count"></small></h3>
              <div class="lt-hat">ao começar</div>
              <ol class="lt-seq" id="prog" aria-label="Programa do carrinho"></ol>
              <p class="tip" id="where" role="status" aria-live="polite"></p>
              <div class="row tools">
                <button class="btn alt" id="mvL" type="button">← Antes</button>
                <button class="btn alt" id="mvR" type="button">Depois →</button>
                <button class="btn alt" id="rm" type="button">Remover</button>
                <button class="btn alt" id="clr" type="button">Limpar tudo</button>
              </div>
            </div>
          </div>
        </section>
        <div class="lt-side panel">
          <div class="card lt-score"><span>Sal coletado</span><b id="score" role="status" aria-live="polite"></b></div>
          <div class="bubble" id="bubble">
            <span>${salinoIcon()}</span>
            <div><b class="who">Seu Salino</b><p id="bubble-txt" role="status" aria-live="polite"></p></div>
          </div>
          <div class="row">
            <button class="btn go" id="run" type="button">▶ Executar</button>
            <button class="btn" id="stepBtn" type="button">Passo a passo</button>
            <button class="btn alt" id="reset" type="button">Reiniciar</button>
          </div>
          <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
          <div class="hints" id="hints"></div>
          <div class="card win" id="win" hidden>
            <h3>Fragmento recuperado!</h3>
            <p>Você usou repetição e condição. Agora, uma atividade de matemática.</p>
            <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  private bind(): void {
    const h = this.host;
    $('#run', h).onclick = () => void this.runProgram();
    $('#stepBtn', h).onclick = () => this.stepProgram();
    $('#reset', h).onclick = () => {
      this.stopRun();
      this.board.reset();
      this.markNode(null);
      this.stepper = null;
      this.updateScore(0);
      this.updateButtons();
      this.say(trackMsg.reset);
    };
    $('#mvL', h).onclick = () => this.editSelected((id) => moveBlock(this.program, id, -1));
    $('#mvR', h).onclick = () => this.editSelected((id) => moveBlock(this.program, id, 1));
    $('#rm', h).onclick = () =>
      this.editSelected((id) => {
        this.cursor = removeBlock(this.program, id);
      });
    $('#clr', h).onclick = () => {
      this.edited();
      this.program = [];
      this.cursor = { into: 'root' };
      this.renderProgram();
    };
    $('#hintBtn', h).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.renderHints();
    };
    $('#done', h).onclick = () => this.ctx.onComplete(this.result());
  }

  /* ---------- mensagens do Seu Salino ---------- */
  private say(text: string, mood?: 'good' | 'warn', speak = true): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    if (speak) this.ctx.voice.speak(text);
  }

  private updateScore(taken: number): void {
    $('#score', this.host).textContent = `${taken} de ${this.totalSalt}`;
  }

  /** Mostra quanto trabalho os blocos fazem. Só aparece quando a repetição realmente economiza blocos. */
  private announceWork(): void {
    const blocks = countNodes(this.program);
    const work = unrolledSize(toCmds(this.program));
    if (work > blocks) this.say(trackMsg.work(blocks, work), undefined, false);
  }

  /* ---------- paleta ---------- */
  private categories(): (typeof TRACK_CATEGORIES)[number][] {
    const used = new Set(this.level.allowedBlocks.map((op) => TRACK_BLOCKS_INFO[op].category));
    return TRACK_CATEGORIES.filter((c) => used.has(c.id));
  }

  private renderCategories(): void {
    const box = $('#cats', this.host);
    box.innerHTML = '';
    for (const c of this.categories()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat' + (c.id === this.category ? ' on' : '');
      b.setAttribute('aria-pressed', String(c.id === this.category));
      b.innerHTML = `<span class="dot ${c.id}" aria-hidden="true"></span>${esc(c.label)}`;
      b.onclick = () => {
        this.category = c.id;
        this.renderCategories();
        this.renderPalette();
        box.querySelector<HTMLElement>('.on')?.focus();
      };
      box.append(b);
    }
  }

  private renderPalette(): void {
    const box = $('#palette', this.host);
    box.innerHTML = '';
    for (const op of this.level.allowedBlocks.filter((o) => TRACK_BLOCKS_INFO[o].category === this.category)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `blk ${TRACK_BLOCKS_INFO[op].cls}`;
      b.innerHTML = `${TRACK_ICON[op]}<span>${esc(paletteLabel(op))}</span>`;
      b.onclick = () => this.addBlock(op);
      box.append(b);
    }
  }

  /* ---------- programa ---------- */
  private selectedId(): number | null {
    return 'after' in this.cursor ? this.cursor.after : null;
  }

  private renderProgram(focusSelected = false): void {
    const ol = $('#prog', this.host);
    ol.innerHTML = '';
    this.fillList(ol, this.program, 'root');
    if (focusSelected) {
      const sel = ol.querySelector<HTMLElement>('.sel');
      (sel?.matches('button') ? sel : sel?.querySelector<HTMLElement>('button'))?.focus();
    }
    $('#count', this.host).textContent = `${countNodes(this.program)} de ${this.level.maxBlocks} blocos`;
    $('#where', this.host).textContent = this.whereText();
    const id = this.selectedId();
    const loc = id === null ? null : locate(this.program, id);
    ($('#mvL', this.host) as HTMLButtonElement).disabled = !loc || loc.index === 0;
    ($('#mvR', this.host) as HTMLButtonElement).disabled = !loc || loc.index === loc.list.length - 1;
    ($('#rm', this.host) as HTMLButtonElement).disabled = !loc;
    ($('#clr', this.host) as HTMLButtonElement).disabled = this.program.length === 0;
    this.updateButtons();
  }

  /** Diz onde o próximo bloco vai entrar (também para quem usa leitor de tela). */
  private whereText(): string {
    const c = this.cursor;
    if ('after' in c) {
      const n = findNode(this.program, c.after);
      if (!n) return '';
      const name = trackBlockName(n);
      return childList(n)
        ? `Próximo bloco: depois do bloco “${name}”, fora dele. Para colocar dentro, clique num bloco que já esteja lá.`
        : `Próximo bloco: depois de “${name}”.`;
    }
    if (c.into === 'root') return 'Próximo bloco: no começo do programa.';
    const owner = findNode(this.program, c.into);
    return owner ? `Próximo bloco: dentro de “${trackBlockName(owner)}”.` : '';
  }

  private fillList(ol: HTMLElement, nodes: TreeNode[], owner: number | 'root'): void {
    if (nodes.length === 0) {
      ol.append(this.slotEl(owner));
      return;
    }
    for (const n of nodes) ol.append(this.nodeEl(n));
  }

  /** Lugar vazio dentro do programa ou de um bloco: clique para escolher onde o próximo bloco entra. */
  private slotEl(owner: number | 'root'): HTMLElement {
    const li = document.createElement('li');
    li.className = 'slot';
    const on = 'into' in this.cursor && this.cursor.into === owner;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot-btn' + (on ? ' sel' : '');
    b.setAttribute('aria-pressed', String(on));
    b.textContent = owner === 'root' ? 'Clique nos blocos para montar o programa.' : 'Blocos entram aqui';
    b.onclick = () => {
      this.cursor = { into: owner };
      this.renderProgram(true);
    };
    li.append(b);
    return li;
  }

  private nodeEl(n: TreeNode): HTMLElement {
    const li = document.createElement('li');
    const info = TRACK_BLOCKS_INFO[n.op];
    const sel = this.selectedId() === n.id;
    const choose = () => {
      this.cursor = { after: n.id };
      this.renderProgram(true);
    };

    if (n.op === 'forward' || n.op === 'collect') {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.id = String(n.id);
      b.className = `blk ${info.cls}` + (sel ? ' sel' : '');
      b.setAttribute('aria-pressed', String(sel));
      b.innerHTML = `${TRACK_ICON[n.op]}<span>${esc(info.label)}</span>`;
      b.onclick = choose;
      li.append(b);
      return li;
    }

    li.className = `cb ${info.cls}`;
    const head = document.createElement('div');
    head.dataset.id = String(n.id);
    head.className = `chead blk ${info.cls}` + (sel ? ' sel' : '');
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'pick';
    pick.setAttribute('aria-pressed', String(sel));
    pick.innerHTML = `${TRACK_ICON[n.op]}<span>${esc(info.label)}</span>`;
    pick.onclick = choose;
    head.append(pick);
    if (n.op === 'repeat') head.append(...this.repeatField(n));

    const inner = document.createElement('ol');
    inner.className = 'lt-seq';
    this.fillList(inner, childList(n) ?? [], n.id);
    const body = document.createElement('div');
    body.className = 'cbody';
    body.append(inner);
    const foot = document.createElement('div');
    foot.className = 'cfoot';
    li.append(head, body, foot);
    return li;
  }

  /** Campo de número do bloco "repita". Altera o bloco sem redesenhar a lista, para não perder o foco. */
  private repeatField(n: Extract<TreeNode, { op: 'repeat' }>): HTMLElement[] {
    const max = this.level.maxRepeat;
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'num';
    input.min = '1';
    input.max = String(max);
    input.step = '1';
    input.inputMode = 'numeric';
    input.value = String(n.times);
    input.setAttribute('aria-label', `Quantas vezes repetir (de 1 a ${max})`);
    input.oninput = () => {
      const v = Number(input.value);
      if (!Number.isInteger(v) || v < 1 || v > max) return;
      n.times = v;
      this.edited();
      this.announceWork();
    };
    input.onchange = () => {
      const v = Math.min(max, Math.max(1, Math.round(Number(input.value)) || 1));
      n.times = v;
      input.value = String(v);
      this.edited();
      this.announceWork();
    };
    const tail = document.createElement('span');
    tail.textContent = 'vezes';
    return [input, tail];
  }

  private updateButtons(): void {
    ($('#run', this.host) as HTMLButtonElement).disabled = this.busy;
    const sb = $('#stepBtn', this.host) as HTMLButtonElement;
    sb.disabled = this.busy;
    sb.textContent = this.stepper ? `Próximo passo (${this.stepper.k}/${this.stepper.result.trace.length})` : 'Passo a passo';
  }

  /** Qualquer edição cancela a execução e volta o carrinho ao início. */
  private edited(): void {
    this.stopRun();
    this.board.reset();
    this.markNode(null);
    this.stepper = null;
    this.updateScore(0);
    this.updateButtons();
    $('#win', this.host).hidden = true;
  }

  private addBlock(op: TrackBlockKind): void {
    if (countNodes(this.program) >= this.level.maxBlocks) {
      this.say(trackMsg.full, 'warn');
      return;
    }
    this.edited();
    const node = makeNode(op, ++this.nextId, Math.min(2, this.level.maxRepeat));
    this.cursor = insertBlock(this.program, this.cursor, node);
    this.renderProgram();
    this.announceWork();
  }

  private editSelected(fn: (id: number) => void): void {
    const id = this.selectedId();
    if (id === null) return;
    this.edited();
    fn(id);
    this.renderProgram(true);
    this.announceWork();
  }

  private markNode(id: number | null, cls: 'run' | 'err' = 'run'): void {
    this.host.querySelectorAll('#prog .run, #prog .err').forEach((el) => el.classList.remove('run', 'err'));
    if (id === null) return;
    const el = this.host.querySelector<HTMLElement>(`#prog [data-id="${id}"]`);
    if (!el) return;
    el.classList.add(cls);
    el.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- execução ---------- */
  private cmds(): TrackCmd[] {
    return toCmds(this.program);
  }

  private stopRun(): void {
    this.token++;
    this.busy = false;
  }

  private playEntry(e: TrackTraceEntry): void {
    const id = idAtPath(this.program, e.path);
    if (id !== null) this.markNode(id, 'run');
    this.board.apply(e);
    this.updateScore(e.after.taken);
    if (e.ev.type === 'move') this.say(trackMsg.forward);
    else if (e.ev.type === 'collect') this.say(trackMsg.collect);
    else if (e.ev.type === 'check') this.say(e.ev.salt ? trackMsg.checkYes : trackMsg.checkNo);
  }

  private finish(result: TrackRunResult): void {
    this.busy = false;
    this.updateButtons();
    if (result.status === 'success') {
      this.say(trackMsg.win, 'good');
      $('#win', this.host).hidden = false;
      return;
    }
    this.errors++;
    const r = result.reason;
    const n = result.trace.length;
    if (r?.type === 'bump') this.say(trackMsg.bump(n), 'warn');
    else if (r?.type === 'empty') this.say(trackMsg.empty_tank(result.final.pos + 1), 'warn');
    else if (r?.type === 'limit') this.say(trackMsg.limit, 'warn');
    else this.say(trackMsg.incomplete(result.final.taken, this.totalSalt), 'warn');
    if (r?.type === 'bump' || r?.type === 'empty') {
      const id = idAtPath(this.program, result.trace[n - 1]?.path ?? []);
      if (id !== null) this.markNode(id, 'err');
    }
  }

  private async runProgram(): Promise<void> {
    if (this.program.length === 0) return this.say(trackMsg.empty, 'warn');
    this.stopRun();
    this.board.reset();
    this.markNode(null);
    this.updateScore(0);
    this.stepper = null;
    const token = this.token;
    const result = runTrack(this.spec, this.cmds());
    this.attempts++;
    this.busy = true;
    this.startedAt ??= Date.now();
    this.updateButtons();
    const slow = prefersReducedMotion() ? 150 : 520;
    for (const e of result.trace) {
      if (token !== this.token) return;
      this.playEntry(e);
      await sleep(e.op === 'ifSalt' ? Math.round(slow * 0.6) : slow);
    }
    if (token === this.token) this.finish(result);
  }

  private stepProgram(): void {
    if (this.program.length === 0) return void this.say(trackMsg.empty, 'warn');
    this.startedAt ??= Date.now();
    if (!this.stepper) {
      this.board.reset();
      this.markNode(null);
      this.updateScore(0);
      this.stepper = { result: runTrack(this.spec, this.cmds()), k: 0 };
      this.attempts++;
    }
    const st = this.stepper;
    const entry = st.result.trace[st.k];
    if (entry) {
      this.playEntry(entry);
      st.k++;
    }
    if (st.k >= st.result.trace.length) {
      this.stepper = null;
      this.finish(st.result);
    }
    this.updateButtons();
  }

  /* ---------- dicas em 3 níveis ---------- */
  private renderHints(): void {
    const box = $('#hints', this.host);
    box.innerHTML = '';
    for (const h of this.level.hints.slice(0, this.hint)) {
      const d = document.createElement('div');
      d.className = 'hint';
      d.innerHTML = `<b>${HINT_TITLES[h.type]}</b><span>${esc(h.text)}</span>`;
      if (h.type === 'solution') d.append(...this.solutionNodes());
      box.append(d);
    }
    this.board.setPath(this.hint >= 2);
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent = this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3;
  }

  private solutionNodes(): HTMLElement[] {
    const sol = document.createElement('div');
    sol.className = 'sol';
    const flat = flatten(this.level.solution);
    for (const n of this.level.solutionNotes) {
      const row = document.createElement('div');
      for (const cmd of flat.slice(n.from, n.to + 1)) {
        const chip = document.createElement('span');
        chip.className = `blk ${TRACK_BLOCKS_INFO[cmd.op].cls}`;
        chip.innerHTML = `${TRACK_ICON[cmd.op]}${esc(trackBlockName(cmd.op === 'repeat' ? cmd : { op: cmd.op }))}`;
        row.append(chip);
      }
      const text = document.createElement('span');
      text.textContent = n.text;
      row.append(text);
      sol.append(row);
    }
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn alt';
    use.textContent = 'Copiar para o meu programa';
    use.onclick = () => {
      this.edited();
      this.program = fromCmds(this.level.solution, () => ++this.nextId);
      this.cursor = { into: 'root' };
      this.usedSolution = true;
      this.renderProgram();
      this.announceWork();
    };
    return [sol, use];
  }

  /* ---------- resultado ---------- */
  private result(): PuzzleResult {
    return {
      engine: 'loop-track',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: [],
      trackProgram: this.cmds(),
      blocksUsed: countNodes(this.program),
      minBlocks: countBlocks(this.level.solution),
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

let current: LoopTrackView | null = null;

function asTrack(level: Level): LoopTrackLevel {
  if (level.engine !== 'loop-track') throw new Error(`Fase ${level.id} não usa o motor loop-track.`);
  return level;
}

export const loopTrackEngine: PuzzleEngine = {
  id: 'loop-track',

  mount(host, level, ctx) {
    current?.dispose();
    current = new LoopTrackView(host, asTrack(level), ctx);
  },

  unmount() {
    current?.dispose();
    current = null;
  },

  experiment: {
    buttonLabel() {
      return 'Tirar o “se houver sal” e executar';
    },

    /** Roda o programa do aluno sem os blocos "se houver sal" e mostra o que muda. */
    async run(host, level, result) {
      const lvl = asTrack(level);
      if (lvl.reflection.experiment?.type !== 'removeCondition') return '';
      const program = result.trackProgram ?? lvl.solution;
      if (!hasCondition(program)) return trackMsg.experimentNone;

      const spec = trackSpec(lvl);
      const board = createTrackBoard(host, spec, 'Teste sem a condição');
      const out = runTrack(spec, removeConditions(program));
      for (const e of out.trace) {
        board.apply(e);
        await sleep(prefersReducedMotion() ? 100 : 380);
      }
      if (out.status === 'success') return trackMsg.experimentSame;
      return out.reason?.type === 'empty' ? trackMsg.experimentEmpty(out.final.pos + 1) : trackMsg.experimentOther;
    },
  },
};
