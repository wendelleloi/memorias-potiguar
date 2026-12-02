import { gridSpec } from '../../content/spec';
import type { Level, ProgramGridLevel } from '../../content/types';
import { parseGrid, run, type GridSpec, type Op, type Point, type RunResult, type TraceEntry } from '../../core';
import { BLOCKS, HINT_TITLES, msg } from '../../i18n/pt-BR';
import { BLOCK_ICON, bubbleIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';
import { createBoard, type Board } from './board';

interface Block {
  id: number;
  op: Op;
}

/** Tela do puzzle "programar o Caju na grade". Guarda o estado do aluno e anima o filme do núcleo. */
class ProgramGridView {
  private readonly spec: GridSpec;
  private readonly board: Board;
  private program: Block[] = [];
  private selected: number | null = null;
  private nextId = 0;
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  private token = 0; // muda para cancelar uma animação em andamento
  private busy = false;
  private stepper: { result: RunResult; k: number } | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: ProgramGridLevel,
    private readonly ctx: EngineContext,
  ) {
    this.spec = gridSpec(level);
    host.innerHTML = this.template();
    this.board = createBoard($('#pg-svg', host), this.spec, 'Mapa do forte em grade. Caju começa no círculo tracejado.');
    this.renderPalette();
    this.renderProgram();
    this.renderHints();
    this.say(msg.hello);
    this.bind();
  }

  dispose(): void {
    this.token++;
    this.busy = false;
  }

  /* ---------- estrutura ---------- */
  private template(): string {
    return `
    <div class="play">
      <div class="board">
        <div id="pg-svg"></div>
        <div class="bubble" id="bubble"><span>${bubbleIcon()}</span><p id="bubble-txt" role="status" aria-live="polite"></p></div>
      </div>
      <div class="panel">
        <h2 id="t-puzzle" tabindex="-1">Programe o Caju</h2>
        <p>${esc(this.level.goal)}</p>
        <div>
          <h3>Blocos <small>clique para adicionar</small></h3>
          <div class="palette" id="palette"></div>
        </div>
        <div>
          <h3>Seu programa <small id="count"></small></h3>
          <ol class="prog" id="prog" aria-label="Sequência de comandos"></ol>
          <p class="tip">Dica: clique num bloco do programa para escolher o ponto onde os próximos entram.</p>
          <div class="row tools">
            <button class="btn alt" id="mvL" type="button">← Mover</button>
            <button class="btn alt" id="mvR" type="button">Mover →</button>
            <button class="btn alt" id="rm" type="button">Remover</button>
            <button class="btn alt" id="clr" type="button">Limpar tudo</button>
          </div>
        </div>
        <div class="row">
          <button class="btn go" id="run" type="button">▶ Executar</button>
          <button class="btn" id="stepBtn" type="button">Passo a passo</button>
          <button class="btn alt" id="reset" type="button">Reiniciar Caju</button>
        </div>
        <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
        <div class="hints" id="hints"></div>
        <div class="card win" id="win" hidden>
          <h3>Fragmento recuperado!</h3>
          <p>Você montou a sequência certa. Agora, uma atividade sobre a história do lugar.</p>
          <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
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
      this.markChip(null);
      this.stepper = null;
      this.updateButtons();
      this.say(msg.reset);
    };
    $('#mvL', h).onclick = () => this.editSelected((i) => this.swap(i, i - 1));
    $('#mvR', h).onclick = () => this.editSelected((i) => this.swap(i, i + 1));
    $('#rm', h).onclick = () =>
      this.editSelected((i) => {
        this.program.splice(i, 1);
        this.selected = this.program[Math.max(0, i - 1)]?.id ?? null;
      });
    $('#clr', h).onclick = () => {
      this.edited();
      this.program = [];
      this.selected = null;
      $('#win', h).hidden = true;
      this.renderProgram();
    };
    $('#hintBtn', h).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.renderHints();
    };
    $('#done', h).onclick = () => this.ctx.onComplete(this.result());
  }

  /* ---------- mensagens do Caju ---------- */
  private say(text: string, mood?: 'good' | 'warn'): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    this.ctx.voice.speak(text);
  }

  /* ---------- programa ---------- */
  private renderPalette(): void {
    const box = $('#palette', this.host);
    box.innerHTML = '';
    for (const op of this.level.allowedBlocks) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `blk ${BLOCKS[op].cls}`;
      b.innerHTML = `${BLOCK_ICON[op]}<span>${BLOCKS[op].label}</span>`;
      b.onclick = () => this.addBlock(op);
      box.append(b);
    }
  }

  private renderProgram(focusSelected = false): void {
    const ul = $('#prog', this.host);
    ul.innerHTML = this.program.length ? '' : '<li class="empty">Clique nos blocos para montar a sequência.</li>';
    this.program.forEach((b, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.id = String(b.id);
      btn.className = `blk ${BLOCKS[b.op].cls}` + (b.id === this.selected ? ' sel' : '');
      btn.setAttribute('aria-pressed', String(b.id === this.selected));
      btn.setAttribute('aria-label', `Passo ${i + 1}: ${BLOCKS[b.op].label}`);
      btn.innerHTML = `<span class="n">${i + 1}</span>${BLOCK_ICON[b.op]}<span>${BLOCKS[b.op].short}</span>`;
      btn.onclick = () => {
        this.selected = this.selected === b.id ? null : b.id;
        this.renderProgram(true);
      };
      li.append(btn);
      ul.append(li);
    });
    if (focusSelected) ul.querySelector<HTMLElement>('.sel')?.focus();
    $('#count', this.host).textContent = `${this.program.length} de ${this.level.maxBlocks} blocos`;
    const i = this.selectedIndex();
    ($('#mvL', this.host) as HTMLButtonElement).disabled = i <= 0;
    ($('#mvR', this.host) as HTMLButtonElement).disabled = i < 0 || i === this.program.length - 1;
    ($('#rm', this.host) as HTMLButtonElement).disabled = i < 0;
    ($('#clr', this.host) as HTMLButtonElement).disabled = this.program.length === 0;
    this.updateButtons();
  }

  private selectedIndex(): number {
    return this.program.findIndex((b) => b.id === this.selected);
  }

  private swap(a: number, b: number): void {
    const A = this.program[a];
    const B = this.program[b];
    if (A && B) [this.program[a], this.program[b]] = [B, A];
  }

  private updateButtons(): void {
    ($('#run', this.host) as HTMLButtonElement).disabled = this.busy;
    const sb = $('#stepBtn', this.host) as HTMLButtonElement;
    sb.disabled = this.busy;
    sb.textContent = this.stepper ? `Próximo passo (${this.stepper.k}/${this.stepper.result.trace.length})` : 'Passo a passo';
  }

  /** Qualquer edição cancela a execução e volta Caju ao início. */
  private edited(): void {
    this.stopRun();
    this.board.reset();
    this.markChip(null);
    this.stepper = null;
    this.updateButtons();
  }

  private addBlock(op: Op): void {
    if (this.program.length >= this.level.maxBlocks) {
      this.say(msg.full, 'warn');
      return;
    }
    this.edited();
    const block: Block = { id: ++this.nextId, op };
    const at = this.selected === null ? this.program.length : this.selectedIndex() + 1;
    this.program.splice(at, 0, block);
    this.selected = block.id;
    $('#win', this.host).hidden = true;
    this.renderProgram();
  }

  private editSelected(fn: (index: number) => void): void {
    this.edited();
    const i = this.selectedIndex();
    if (i < 0) return;
    fn(i);
    this.renderProgram(true);
  }

  private markChip(id: number | null, cls: 'run' | 'err' = 'run'): void {
    this.host.querySelectorAll('#prog .blk').forEach((el) => el.classList.remove('run', 'err'));
    if (id === null) return;
    const el = this.host.querySelector<HTMLElement>(`#prog .blk[data-id="${id}"]`);
    if (!el) return;
    el.classList.add(cls);
    el.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- execução ---------- */
  private ops(): Op[] {
    return this.program.map((b) => b.op);
  }

  private stopRun(): void {
    this.token++;
    this.busy = false;
  }

  /** Mostra um passo no tabuleiro. `narrate` só no passo a passo: na execução contínua o Caju fala só no fim. */
  private playEntry(e: TraceEntry, narrate: boolean): void {
    const block = this.program[e.i];
    if (block) this.markChip(block.id, 'run');
    this.board.apply(e);
    if (!narrate) return;
    if (e.ev.type === 'pick') this.say(msg.pick);
    else if (e.ev.type === 'nothing') this.say(msg.nothing);
    else if (e.ev.type !== 'bump') this.say(msg.running(BLOCKS[e.op].label));
  }

  private finish(result: RunResult): void {
    this.busy = false;
    this.updateButtons();
    if (result.status === 'success') {
      this.say(msg.win, 'good');
      $('#win', this.host).hidden = false;
      return;
    }
    this.errors++;
    const n = result.trace.length;
    const r = result.reason;
    if (r?.type === 'bump' && r.what === 'wall') this.say(msg.wall(n), 'warn');
    else if (r?.type === 'bump' && r.what === 'door') this.say(msg.door(n), 'warn');
    else if (r?.type === 'limit') this.say(msg.limit, 'warn');
    else this.say(msg.incomplete, 'warn');
    if (r?.type === 'bump') {
      const last = this.program[result.trace[n - 1]?.i ?? -1];
      if (last) this.markChip(last.id, 'err');
    }
  }

  private async runProgram(): Promise<void> {
    if (this.program.length === 0) return this.say(msg.empty, 'warn');
    this.stopRun();
    this.board.reset();
    this.markChip(null);
    this.stepper = null;
    const token = this.token;
    const result = run(this.spec, this.ops());
    this.attempts++;
    this.busy = true;
    this.startedAt ??= Date.now();
    // Sem narração durante a execução contínua: limpa a fala anterior e o Caju só fala no fim.
    $('#bubble-txt', this.host).textContent = '';
    $('#bubble', this.host).className = 'bubble';
    this.updateButtons();
    for (const e of result.trace) {
      if (token !== this.token) return;
      this.playEntry(e, false);
      await sleep(prefersReducedMotion() ? 150 : 520);
    }
    if (token === this.token) this.finish(result);
  }

  private stepProgram(): void {
    if (this.program.length === 0) return void this.say(msg.empty, 'warn');
    this.startedAt ??= Date.now();
    if (!this.stepper) {
      this.board.reset();
      this.markChip(null);
      this.stepper = { result: run(this.spec, this.ops()), k: 0 };
      this.attempts++;
    }
    const st = this.stepper;
    const entry = st.result.trace[st.k];
    if (entry) {
      this.playEntry(entry, true);
      st.k++;
    }
    if (st.k >= st.result.trace.length) {
      this.stepper = null;
      this.finish(st.result);
    }
    this.updateButtons();
  }

  /* ---------- dicas em 3 níveis ---------- */
  private solutionPath(): Point[] {
    const r = run(this.spec, this.level.solution);
    return [parseGrid(this.spec).start, ...r.trace.map((t) => ({ x: t.after.x, y: t.after.y }))];
  }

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
    this.board.setPath(this.hint >= 2 ? this.solutionPath() : null);
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent = this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3;
  }

  private solutionNodes(): HTMLElement[] {
    const sol = document.createElement('div');
    sol.className = 'sol';
    for (const n of this.level.solutionNotes) {
      const row = document.createElement('div');
      for (const op of this.level.solution.slice(n.from, n.to + 1)) {
        const chip = document.createElement('span');
        chip.className = `blk ${BLOCKS[op].cls}`;
        chip.innerHTML = `${BLOCK_ICON[op]}${BLOCKS[op].short}`;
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
      this.program = this.level.solution.map((op) => ({ id: ++this.nextId, op }));
      this.selected = null;
      this.usedSolution = true;
      this.renderProgram();
    };
    return [sol, use];
  }

  /* ---------- resultado ---------- */
  private result(): PuzzleResult {
    return {
      engine: 'program-grid',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: this.ops(),
      minBlocks: this.level.solution.length,
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

let current: ProgramGridView | null = null;

function asGrid(level: Level): ProgramGridLevel {
  if (level.engine !== 'program-grid') throw new Error(`Fase ${level.id} não usa o motor program-grid.`);
  return level;
}

export const programGridEngine: PuzzleEngine = {
  id: 'program-grid',

  mount(host, level, ctx) {
    current?.dispose();
    current = new ProgramGridView(host, asGrid(level), ctx);
  },

  unmount() {
    current?.dispose();
    current = null;
  },

  experiment: {
    buttonLabel(level) {
      const exp = level.reflection.experiment;
      return exp?.type === 'moveOpToEnd' ? `Mover "${BLOCKS[exp.op].label}" para o fim e executar` : 'Testar';
    },

    /** Move o comando do experimento para o fim do programa do aluno e roda de novo. */
    async run(host, level, result) {
      const lvl = asGrid(level);
      const exp = lvl.reflection.experiment;
      if (exp?.type !== 'moveOpToEnd') return '';
      const ops = [...result.program];
      const i = ops.indexOf(exp.op);
      if (i >= 0) ops.splice(i, 1);
      ops.push(exp.op);

      const spec = gridSpec(lvl);
      const board = createBoard(host, spec, 'Teste com a ordem trocada');
      const out = run(spec, ops);
      for (const e of out.trace) {
        board.apply(e);
        await sleep(prefersReducedMotion() ? 100 : 380);
      }
      if (out.status === 'success') return msg.experimentSameResult;
      return out.reason?.type === 'bump' && out.reason.what === 'door' ? msg.experimentDoor : msg.experimentOther;
    },
  },
};
