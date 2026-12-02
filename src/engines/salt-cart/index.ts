import { cartSpec } from '../../content/spec';
import type { Level, SaltCartLevel } from '../../content/types';
import { countBlocks, parseCartGrid, runCart, type CartRunResult, type CartSpec, type CartStmt, type CartTraceEntry } from '../../core';
import { HINT_TITLES, cartMsg } from '../../i18n/pt-BR';
import { bubbleIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';
import type { CartEditor } from './blockly-editor';
import { createCartBoard, type CartBoard } from './board';

const OP_LABEL = { forward: 'andar', turnLeft: 'virar à esquerda', turnRight: 'virar à direita', collect: 'coletar sal' };

/** Tela do puzzle "programar o carrinho de sal" com blocos. O editor Blockly chega por import dinâmico. */
class SaltCartView {
  private readonly spec: CartSpec;
  private readonly board: CartBoard;
  private editor: CartEditor | null = null;
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  private token = 0;
  private busy = false;
  private disposed = false;
  private stepper: { result: CartRunResult; k: number } | null = null;
  private lastProgram: CartStmt[] = [];

  constructor(
    private readonly host: HTMLElement,
    private readonly level: SaltCartLevel,
    private readonly ctx: EngineContext,
  ) {
    this.spec = cartSpec(level);
    host.innerHTML = this.template();
    this.board = createCartBoard(
      $('#sc-svg', host),
      this.spec,
      `Salina em grade. O carrinho começa no círculo tracejado. Há ${parseCartGrid(this.spec).salt.length} montes de sal e o depósito.`,
    );
    this.renderHints();
    this.say(cartMsg.loading);
    this.bind();
    this.updateButtons();
    void this.loadEditor();
  }

  private async loadEditor(): Promise<void> {
    try {
      const { createCartEditor } = await import('./blockly-editor');
      if (this.disposed) return;
      const box = $('#sc-blocks', this.host);
      box.innerHTML = '';
      this.editor = createCartEditor(box, this.level.allowedBlocks);
      this.editor.onChange(() => this.edited());
      this.updateCount();
      this.updateButtons();
      this.say(cartMsg.hello);
    } catch {
      this.say(cartMsg.loadError, 'warn');
    }
  }

  dispose(): void {
    this.disposed = true;
    this.token++;
    this.busy = false;
    this.editor?.dispose();
    this.editor = null;
  }

  private template(): string {
    return `
    <div class="cart">
      <div class="play">
        <div class="board">
          <div id="sc-svg"></div>
          <div class="bubble" id="bubble"><span>${bubbleIcon()}</span><p id="bubble-txt" role="status" aria-live="polite"></p></div>
        </div>
        <div class="panel">
          <h2 id="t-puzzle" tabindex="-1">Programe o carrinho de sal</h2>
          <p>${esc(this.level.goal)}</p>
          <p class="count"><b id="count"></b></p>
          <div class="row">
            <button class="btn go" id="run" type="button">▶ Executar</button>
            <button class="btn" id="stepBtn" type="button">Passo a passo</button>
            <button class="btn alt" id="reset" type="button">Reiniciar carrinho</button>
          </div>
          <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
          <div class="hints" id="hints"></div>
          <div class="card win" id="win" hidden>
            <h3>Fragmento recuperado!</h3>
            <p>Você usou repetição e condição. Agora, uma conta do carregamento.</p>
            <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
          </div>
        </div>
      </div>
      <section class="blocks-area" aria-labelledby="t-blocks">
        <h3 id="t-blocks">Blocos <small>arraste com o mouse ou use o teclado</small></h3>
        <div class="blockly-host" id="sc-blocks"><p class="muted">${esc(cartMsg.loading)}</p></div>
        <details class="kbd-help">
          <summary>Como usar só o teclado</summary>
          <ul>
            <li><kbd>Tab</kbd> chega à caixa de blocos. As <kbd>setas</kbd> escolhem um bloco.</li>
            <li><kbd>Enter</kbd> pega o bloco. As <kbd>setas</kbd> mudam o lugar onde ele vai entrar.</li>
            <li><kbd>Enter</kbd> solta o bloco. <kbd>Esc</kbd> desiste.</li>
            <li><kbd>T</kbd> volta para a caixa de blocos. <kbd>Delete</kbd> apaga o bloco escolhido.</li>
            <li>Para mudar o número de "repita", chegue ao número com as <kbd>setas</kbd>, aperte <kbd>Enter</kbd> e digite.</li>
          </ul>
        </details>
      </section>
    </div>`;
  }

  private bind(): void {
    const h = this.host;
    $('#run', h).onclick = () => void this.runProgram();
    $('#stepBtn', h).onclick = () => this.stepProgram();
    $('#reset', h).onclick = () => {
      this.stopRun();
      this.board.reset();
      this.editor?.highlight(null);
      this.stepper = null;
      this.updateButtons();
      this.say(cartMsg.reset);
    };
    $('#hintBtn', h).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.renderHints();
    };
    $('#done', h).onclick = () => this.ctx.onComplete(this.result());
  }

  private say(text: string, mood?: 'good' | 'warn'): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    this.ctx.voice.speak(text);
  }

  private program(): CartStmt[] {
    return this.editor?.program() ?? [];
  }

  private updateCount(): void {
    const n = countBlocks(this.program());
    const el = $('#count', this.host);
    el.textContent = `${n} de ${this.level.maxBlocks} blocos`;
    el.classList.toggle('over', n > this.level.maxBlocks);
  }

  private updateButtons(): void {
    const ready = this.editor !== null;
    ($('#run', this.host) as HTMLButtonElement).disabled = this.busy || !ready;
    const sb = $('#stepBtn', this.host) as HTMLButtonElement;
    sb.disabled = this.busy || !ready;
    sb.textContent = this.stepper ? `Próximo passo (${this.stepper.k}/${this.stepper.result.trace.length})` : 'Passo a passo';
  }

  /** Mudou o programa: cancela a execução e volta o carrinho ao início. */
  private edited(): void {
    this.stopRun();
    this.board.reset();
    this.editor?.highlight(null);
    this.stepper = null;
    $('#win', this.host).hidden = true;
    this.updateCount();
    this.updateButtons();
  }

  private stopRun(): void {
    this.token++;
    this.busy = false;
  }

  /** Confere o programa antes de rodar. Devolve false (e avisa) se não dá para rodar. */
  private canRun(program: CartStmt[]): boolean {
    if (program.length === 0) {
      this.say(cartMsg.empty, 'warn');
      return false;
    }
    const n = countBlocks(program);
    if (n > this.level.maxBlocks) {
      this.say(cartMsg.tooMany(n, this.level.maxBlocks), 'warn');
      return false;
    }
    return true;
  }

  private playEntry(e: CartTraceEntry): void {
    this.editor?.highlight(e.id ?? null);
    this.board.apply(e);
    const ev = e.ev;
    if (ev.type === 'check') this.say(ev.value ? cartMsg.checkYes : cartMsg.checkNo);
    else if (ev.type === 'collect') this.say(cartMsg.collect);
    else if (ev.type === 'nothing') this.say(cartMsg.nothing);
    else if (ev.type === 'move') this.say(cartMsg.running(OP_LABEL.forward));
    else if (ev.type === 'turn') this.say(cartMsg.running(ev.side === 'left' ? OP_LABEL.turnLeft : OP_LABEL.turnRight));
  }

  private finish(result: CartRunResult): void {
    this.busy = false;
    this.updateButtons();
    if (result.status === 'success') {
      this.editor?.highlight(null);
      this.say(cartMsg.win, 'good');
      $('#win', this.host).hidden = false;
      return;
    }
    this.errors++;
    const loose = this.editor?.looseCount() ?? 0;
    const extra = loose > 0 ? ` ${cartMsg.loose(loose)}` : '';
    if (result.status === 'leftSalt') {
      this.say(cartMsg.leftSalt(result.totalSalt - result.final.collected.length) + extra, 'warn');
    } else if (result.reason?.type === 'bump') this.say(cartMsg.bump(result.trace.length) + extra, 'warn');
    else if (result.reason?.type === 'limit') this.say(cartMsg.limit, 'warn');
    else {
      this.editor?.highlight(null);
      this.say(cartMsg.incomplete + extra, 'warn');
    }
  }

  private async runProgram(): Promise<void> {
    const program = this.program();
    if (!this.canRun(program)) return;
    this.stopRun();
    this.board.reset();
    this.stepper = null;
    this.lastProgram = program;
    const token = this.token;
    const result = runCart(this.spec, program);
    this.attempts++;
    this.busy = true;
    this.startedAt ??= Date.now();
    this.updateButtons();
    for (const e of result.trace) {
      if (token !== this.token) return;
      this.playEntry(e);
      await sleep(prefersReducedMotion() ? 150 : 480);
    }
    if (token === this.token) this.finish(result);
  }

  private stepProgram(): void {
    this.startedAt ??= Date.now();
    if (!this.stepper) {
      const program = this.program();
      if (!this.canRun(program)) return;
      this.board.reset();
      this.lastProgram = program;
      this.stepper = { result: runCart(this.spec, program), k: 0 };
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
    if (this.hint >= 2) {
      const r = runCart(this.spec, this.level.solution);
      this.board.setPath([parseCartGrid(this.spec).start, ...r.trace.map((t) => ({ x: t.after.x, y: t.after.y }))]);
    } else this.board.setPath(null);
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent = this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3;
  }

  private solutionNodes(): HTMLElement[] {
    const list = document.createElement('ol');
    list.className = 'sol-notes';
    for (const text of this.level.solutionNotes) {
      const li = document.createElement('li');
      li.textContent = text;
      list.append(li);
    }
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn alt';
    use.textContent = 'Montar a solução nos blocos';
    use.onclick = () => {
      if (!this.editor) return;
      this.usedSolution = true;
      this.editor.load(this.level.solution);
      this.edited();
    };
    return [list, use];
  }

  private result(): PuzzleResult {
    return {
      engine: 'salt-cart',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: [],
      blocksUsed: countBlocks(this.lastProgram),
      minBlocks: countBlocks(this.level.solution),
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

let current: SaltCartView | null = null;

function asCart(level: Level): SaltCartLevel {
  if (level.engine !== 'salt-cart') throw new Error(`Fase ${level.id} não usa o motor salt-cart.`);
  return level;
}

export const saltCartEngine: PuzzleEngine = {
  id: 'salt-cart',
  mount(host, level, ctx) {
    current?.dispose();
    current = new SaltCartView(host, asCart(level), ctx);
  },
  unmount() {
    current?.dispose();
    current = null;
  },
};
