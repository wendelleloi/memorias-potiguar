import type { DecomposeLevel, DecomposePart, Level } from '../../content/types';
import { SKILL_KINDS, inOrder, wrongClassifications, wrongPositions, type SkillKind } from '../../core';
import { HINT_TITLES, SKILL_KIND_LABEL, decomposeMsg as M } from '../../i18n/pt-BR';
import { lumeIcon } from '../../ui/art';
import { $, esc } from '../../ui/dom';
import { mountOrderList, type OrderList } from '../../ui/order-list';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';

/**
 * Tela do puzzle "Farol da Memória": o problema grande é quebrado em partes.
 * Passo 1: o aluno diz qual habilidade cada parte usa. Passo 2: resolve cada parte (ordenar ou escolher).
 */
class DecomposeView {
  private stage: 'classify' | 'solve' | 'won' = 'classify';
  private readonly answers: Record<string, SkillKind | ''> = {};
  private readonly solved = new Set<string>();
  private readonly lists = new Map<string, OrderList>();
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: DecomposeLevel,
    private readonly ctx: EngineContext,
  ) {
    for (const p of level.parts) this.answers[p.id] = '';
    host.innerHTML = this.template();
    this.bindClassify();
    this.renderTree();
    this.renderHints();
    this.say(M.hello);
  }

  private template(): string {
    const options = [`<option value="">${esc(M.choose)}</option>`]
      .concat(SKILL_KINDS.map((k) => `<option value="${k}">${esc(SKILL_KIND_LABEL[k])}</option>`))
      .join('');
    const parts = this.level.parts
      .map(
        (p) => `
        <li class="card dc-part" id="part-${esc(p.id)}">
          <h4>${esc(p.title)}</h4>
          <p>${esc(p.text)}</p>
          <label class="dc-pick">Habilidade: <select data-part="${esc(p.id)}">${options}</select></label>
          <p class="status" role="status" aria-live="polite"></p>
          <div class="dc-task" hidden></div>
        </li>`,
      )
      .join('');
    return `
    <div class="play dc">
      <div class="board">
        <h3 class="dc-title">O problema grande</h3>
        <div class="dc-tree" id="tree" aria-label="Problema quebrado em partes"></div>
        <div class="bubble" id="bubble"><span>${lumeIcon()}</span><div><b class="who">Vigia Lume</b><p id="bubble-txt" role="status" aria-live="polite"></p></div></div>
      </div>
      <div class="panel">
        <h2 id="t-puzzle" tabindex="-1">Reacenda o Farol</h2>
        <p>${esc(this.level.goal)}</p>
        <div class="card mission" id="stage"></div>
        <ol class="dc-parts">${parts}</ol>
        <div class="row"><button class="btn go" id="classify" type="button">${esc(M.classifyCheck)}</button></div>
        <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
        <div class="hints" id="hints"></div>
        <div class="card win" id="win" hidden>
          <h3>O Farol acendeu!</h3>
          <p>Você quebrou um problema grande em partes e usou tudo o que aprendeu. Agora, monte o fluxograma.</p>
          <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
        </div>
      </div>
    </div>`;
  }

  private say(text: string, mood?: 'good' | 'warn'): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    this.ctx.voice.speak(text);
  }

  private part = (id: string): DecomposePart | undefined => this.level.parts.find((p) => p.id === id);
  private box = (id: string): HTMLElement => $(`#part-${CSS.escape(id)}`, this.host);

  /* ---------- árvore do problema (desenho) ---------- */
  private renderTree(): void {
    const leaves = this.level.parts
      .map((p) => {
        const known = this.stage !== 'classify';
        const done = this.solved.has(p.id);
        return `<li class="${done ? 'done' : ''}"><b>${esc(p.title)}</b>
          <span class="tag">${known ? esc(SKILL_KIND_LABEL[p.skill]) : '?'}</span>
          ${done ? '<span class="tag ok">✓ resolvida</span>' : ''}</li>`;
      })
      .join('');
    $('#tree', this.host).innerHTML =
      `<p class="root ${this.stage === 'won' ? 'lit' : ''}">${esc(this.level.problem)}${this.stage === 'won' ? ' <span class="tag ok">✓ aceso</span>' : ''}</p>
       <ul>${leaves}</ul>`;
    $('#stage', this.host).innerHTML =
      this.stage === 'classify'
        ? `<p class="kick">${esc(M.classifyTitle)}</p><p><b>${esc(M.classifyHelp)}</b></p>`
        : `<p class="kick">${esc(M.solveTitle)}</p><p><b>${this.solved.size} de ${this.level.parts.length} partes resolvidas.</b></p>`;
  }

  /* ---------- passo 1: classificar ---------- */
  private bindClassify(): void {
    this.host.querySelectorAll<HTMLSelectElement>('select[data-part]').forEach((s) => {
      s.onchange = () => {
        this.answers[s.dataset.part ?? ''] = (s.value as SkillKind | '') || '';
      };
    });
    $('#classify', this.host).onclick = () => this.checkClassify();
    $('#hintBtn', this.host).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.renderHints();
    };
    $('#done', this.host).onclick = () => this.ctx.onComplete(this.result());
  }

  private checkClassify(): void {
    if (this.stage !== 'classify') return;
    this.startedAt ??= Date.now();
    if (Object.values(this.answers).some((a) => a === '')) return this.say(M.classifyMissing, 'warn');
    this.attempts++;
    const wrong = wrongClassifications(this.level.parts, this.answers);
    for (const p of this.level.parts) {
      const st = $('.status', this.box(p.id));
      const bad = wrong.includes(p.id);
      st.textContent = bad ? '✗ Ainda não. Leia de novo o que a parte pede.' : `✓ ${p.why}`;
      st.className = `status ${bad ? 'warn' : 'ok'}`;
    }
    if (wrong.length) {
      this.errors++;
      this.say(M.classifyWrong(wrong.length), 'warn');
      this.host.querySelector<HTMLSelectElement>(`select[data-part="${CSS.escape(wrong[0] ?? '')}"]`)?.focus();
      return;
    }
    this.startSolve();
    this.say(M.classifyOk, 'good');
  }

  /* ---------- passo 2: resolver cada parte ---------- */
  private startSolve(): void {
    this.stage = 'solve';
    $('#classify', this.host).hidden = true;
    for (const p of this.level.parts) {
      const box = this.box(p.id);
      const sel = $<HTMLSelectElement>('select', box);
      sel.disabled = true;
      sel.value = p.skill;
      this.mountTask(p, $('.dc-task', box));
    }
    this.hint = 0;
    this.renderTree();
    this.renderHints();
    this.host.querySelector<HTMLElement>('.dc-task button')?.focus();
  }

  private mountTask(p: DecomposePart, host: HTMLElement): void {
    host.hidden = false;
    const t = p.task;
    if (t.type === 'choice') {
      host.innerHTML = `<p><b>${esc(t.question)}</b></p>
        <div class="dc-options">${t.options
          .map((o, i) => `<button class="btn alt" type="button" data-opt="${i}">${esc(o.text)}</button>`)
          .join('')}</div>
        <p class="status" role="status" aria-live="polite"></p>`;
      host.querySelectorAll<HTMLButtonElement>('[data-opt]').forEach((b) => {
        b.onclick = () => this.choose(p, Number(b.dataset.opt));
      });
      return;
    }
    host.innerHTML = `<p><b>${esc(t.question)}</b></p><ol class="ord-list"></ol>
      <div class="row"><button class="btn" type="button" data-check>${esc(M.orderCheck)}</button></div>
      <p class="status" role="status" aria-live="polite"></p>`;
    const list = mountOrderList($('.ord-list', host), {
      texts: t.items,
      order: t.shuffle,
      onMove: (text, pos) => this.ctx.voice.speak(`${text}: posição ${pos}.`),
    });
    this.lists.set(p.id, list);
    $('[data-check]', host).onclick = () => this.checkOrder(p);
  }

  private taskStatus(p: DecomposePart, text: string, ok: boolean): void {
    const st = $('.dc-task .status', this.box(p.id));
    st.textContent = `${ok ? '✓ ' : ''}${text}`;
    st.className = `status ${ok ? 'ok' : 'warn'}`;
  }

  private choose(p: DecomposePart, i: number): void {
    if (p.task.type !== 'choice' || this.solved.has(p.id)) return;
    this.attempts++;
    const o = p.task.options[i];
    if (!o) return;
    if (!o.correct) {
      this.errors++;
      this.taskStatus(p, o.feedback, false);
      this.say(o.feedback, 'warn');
      return;
    }
    const box = this.box(p.id);
    box.querySelectorAll<HTMLButtonElement>('[data-opt]').forEach((b) => {
      b.disabled = Number(b.dataset.opt) !== i;
      if (Number(b.dataset.opt) === i) b.setAttribute('aria-pressed', 'true');
    });
    this.taskStatus(p, o.feedback, true);
    this.solve(p, o.feedback);
  }

  private checkOrder(p: DecomposePart): void {
    const list = this.lists.get(p.id);
    if (!list || this.solved.has(p.id)) return;
    this.attempts++;
    const order = list.order();
    if (!inOrder(order)) {
      this.errors++;
      const wrong = wrongPositions(order);
      list.mark(wrong);
      this.taskStatus(p, M.orderWrong(wrong.length), false);
      this.say(M.orderWrong(wrong.length), 'warn');
      return;
    }
    list.lock();
    $<HTMLButtonElement>('[data-check]', this.box(p.id)).hidden = true;
    this.taskStatus(p, M.partDone(p.title), true);
    this.solve(p, M.partDone(p.title));
  }

  private solve(p: DecomposePart, text: string): void {
    this.solved.add(p.id);
    this.box(p.id).classList.add('solved');
    if (this.solved.size < this.level.parts.length) {
      this.renderTree();
      this.say(text, 'good');
      const next = this.level.parts.find((x) => !this.solved.has(x.id));
      if (next) this.box(next.id).querySelector<HTMLElement>('.dc-task button:not([disabled])')?.focus();
      return;
    }
    this.stage = 'won';
    this.renderTree();
    this.renderHints();
    this.say(`${text} ${M.win}`, 'good');
    $('#win', this.host).hidden = false;
    $<HTMLButtonElement>('#done', this.host).focus();
  }

  /* ---------- dicas em 3 níveis (do passo atual) ---------- */
  private renderHints(): void {
    const box = $('#hints', this.host);
    box.innerHTML = '';
    for (const h of this.level.hints.slice(0, this.hint)) {
      const d = document.createElement('div');
      d.className = 'hint';
      d.innerHTML = `<b>${HINT_TITLES[h.type]}</b><span>${esc(h.text)}</span>`;
      if (h.type === 'solution' && this.stage !== 'won') {
        const p = document.createElement('p');
        p.textContent =
          this.stage === 'classify'
            ? this.level.parts.map((x) => `${x.title}: ${SKILL_KIND_LABEL[x.skill]}.`).join(' ')
            : this.level.solutionNotes.join(' ');
        const use = document.createElement('button');
        use.type = 'button';
        use.className = 'btn alt';
        use.textContent = this.stage === 'classify' ? 'Classificar por mim' : 'Resolver as partes por mim';
        use.onclick = () => this.useSolution();
        d.append(p, use);
      }
      box.append(d);
    }
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent =
      this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3 || this.stage === 'won';
  }

  private useSolution(): void {
    this.usedSolution = true;
    if (this.stage === 'classify') {
      for (const p of this.level.parts) {
        this.answers[p.id] = p.skill;
        $<HTMLSelectElement>('select', this.box(p.id)).value = p.skill;
      }
      this.checkClassify();
      return;
    }
    for (const p of this.level.parts) {
      if (this.solved.has(p.id)) continue;
      if (p.task.type === 'choice')
        this.choose(
          p,
          p.task.options.findIndex((o) => o.correct),
        );
      else {
        this.lists.get(p.id)?.setOrder(p.task.items.map((_, i) => i));
        this.checkOrder(p);
      }
    }
  }

  private result(): PuzzleResult {
    return {
      engine: 'decompose',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: [],
      minBlocks: 0,
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

function asDecompose(level: Level): DecomposeLevel {
  if (level.engine !== 'decompose') throw new Error(`Fase ${level.id} não usa o motor decompose.`);
  return level;
}

export const decomposeEngine: PuzzleEngine = {
  id: 'decompose',
  mount(host, level, ctx) {
    new DecomposeView(host, asDecompose(level), ctx);
  },
  unmount() {
    /* Sem animações nem timers. */
  },
};
