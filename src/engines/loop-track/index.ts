import { trackSpec } from '../../content/spec';
import type { Level, LoopTrackLevel } from '../../content/types';
import {
  countBlocks,
  flatten,
  hasCondition,
  parseTrack,
  removeConditions,
  runTrack,
  unrolledSize,
  type TrackCmd,
  type TrackRunResult,
  type TrackSpec,
  type TrackTraceEntry,
} from '../../core';
import { HINT_TITLES, TRACK_BLOCKS_INFO, trackBlockName, trackMsg } from '../../i18n/pt-BR';
import { TRACK_ICON, salinoIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';
import type { TrackEditor } from './blockly-editor';
import { createTrackBoard, type TrackBoard } from './board';

/** "1, 2 e 3" em português. */
const listPt = (items: number[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;

function boardLabel(spec: TrackSpec): string {
  const map = parseTrack(spec);
  const salty = map.salt.flatMap((s, i) => (s ? [i + 1] : []));
  return `Trilho com ${map.length} tanques. O carrinho começa no tanque 1. Há sal nos tanques ${listPt(salty)}.`;
}

/** Tela do puzzle "programar o carrinho de sal" com repetição e condição. */
class LoopTrackView {
  private readonly spec: TrackSpec;
  private readonly board: TrackBoard;
  private readonly totalSalt: number;
  /** Programa encaixado em "ao começar", copiado do editor a cada mudança. */
  private program: TrackCmd[] = [];
  private editor: TrackEditor | null = null;
  private disposed = false;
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
    host.innerHTML = this.template();
    this.board = createTrackBoard($('#lt-svg', host), this.spec, boardLabel(this.spec));
    this.renderHints();
    this.updateScore(0);
    this.say(trackMsg.loading, undefined, false);
    this.bind();
    this.updateCount();
    void this.loadEditor();
  }

  /** O Blockly só é baixado aqui, na Fase 3, para não pesar nas outras fases. */
  private async loadEditor(): Promise<void> {
    try {
      const { createTrackEditor } = await import('./blockly-editor');
      if (this.disposed) return;
      const box = $('#lt-blocks', this.host);
      box.innerHTML = '';
      this.editor = createTrackEditor(box, this.level.allowedBlocks, this.level.maxRepeat);
      this.editor.onChange(() => this.syncFromEditor());
      this.syncFromEditor();
      this.say(trackMsg.hello);
    } catch {
      this.say(trackMsg.loadError, 'warn');
    }
  }

  dispose(): void {
    this.disposed = true;
    this.token++;
    this.busy = false;
    this.editor?.dispose();
    this.editor = null;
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
          <p class="count"><b id="count"></b></p>
          <p class="tip" id="where" role="status" aria-live="polite"></p>
          <div class="blockly-host" id="lt-blocks"><p class="muted">${esc(trackMsg.loading)}</p></div>
          <details class="kbd-help">
            <summary>Como montar só com o teclado</summary>
            <ul>
              <li><kbd>Tab</kbd> chega à caixa de blocos. As <kbd>setas</kbd> escolhem um bloco.</li>
              <li><kbd>Enter</kbd> pega o bloco. As <kbd>setas</kbd> mudam o lugar onde ele vai entrar.</li>
              <li><kbd>Enter</kbd> solta o bloco. <kbd>Esc</kbd> desiste.</li>
              <li><kbd>T</kbd> volta para a caixa de blocos. <kbd>Delete</kbd> apaga o bloco escolhido.</li>
              <li>Para mudar o número de "repita", chegue ao número com as <kbd>setas</kbd>, aperte <kbd>Enter</kbd> e digite.</li>
            </ul>
          </details>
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
      this.mark(null);
      this.stepper = null;
      this.updateScore(0);
      this.updateButtons();
      this.say(trackMsg.reset);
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
    const blocks = countBlocks(this.program);
    const work = unrolledSize(this.program);
    if (work > blocks) this.say(trackMsg.work(blocks, work), undefined, false);
  }

  /* ---------- programa (vem do editor de blocos) ---------- */
  private syncFromEditor(): void {
    if (!this.editor) return;
    this.program = this.editor.program();
    this.edited();
    this.updateCount();
    this.announceWork();
  }

  private updateCount(): void {
    const n = countBlocks(this.program);
    const el = $('#count', this.host);
    el.textContent = `${n} de ${this.level.maxBlocks} blocos`;
    el.classList.toggle('over', n > this.level.maxBlocks);
    const loose = this.editor?.looseCount() ?? 0;
    $('#where', this.host).textContent = loose > 0 ? trackMsg.loose(loose) : '';
  }

  /** Pode executar? Se não, Seu Salino explica por quê. */
  private canRun(): boolean {
    if (this.program.length === 0) {
      this.say(trackMsg.empty, 'warn');
      return false;
    }
    const n = countBlocks(this.program);
    if (n > this.level.maxBlocks) {
      this.say(trackMsg.tooMany(n, this.level.maxBlocks), 'warn');
      return false;
    }
    return true;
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
    this.mark(null);
    this.stepper = null;
    this.updateScore(0);
    this.updateButtons();
    $('#win', this.host).hidden = true;
  }

  /** Destaca no editor o bloco que está rodando (ou que deu erro). */
  private mark(path: readonly number[] | null): void {
    this.editor?.highlight(path);
  }

  /* ---------- execução ---------- */
  private cmds(): TrackCmd[] {
    return this.program;
  }

  private stopRun(): void {
    this.token++;
    this.busy = false;
  }

  private playEntry(e: TrackTraceEntry): void {
    this.mark(e.path);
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
      this.mark(result.trace[n - 1]?.path ?? null);
    }
  }

  private async runProgram(): Promise<void> {
    if (!this.canRun()) return;
    this.stopRun();
    this.board.reset();
    this.mark(null);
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
    if (!this.stepper && !this.canRun()) return;
    this.startedAt ??= Date.now();
    if (!this.stepper) {
      this.board.reset();
      this.mark(null);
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
    use.disabled = !this.editor;
    use.onclick = () => {
      this.usedSolution = true;
      this.editor?.load(this.level.solution);
      this.syncFromEditor();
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
      blocksUsed: countBlocks(this.program),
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
