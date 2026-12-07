import type { Level, LogicLocksLevel } from '../../content/types';
import {
  LOGIC_OP_LABEL,
  evalSentenceLock,
  formatSentenceLock,
  truthTableForOp,
  type LogicOp,
  type LogicSentenceLock,
} from '../../core';
import { HINT_TITLES, logicMsg } from '../../i18n/pt-BR';
import { AVATARS, bubbleIcon } from '../../ui/art';
import { $, esc } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';

const LOCK_ICON_OPEN =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>';

const LOCK_ICON_CLOSED =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>';

const SPEAKER_ICON =
  '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7.5h3.5L11 4v12l-4.5-3.5H3z" fill="currentColor"/><path d="M14 7a4.5 4.5 0 0 1 0 6M16.2 4.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

type Mark = '?' | 'V' | 'F';

function nextMark(m: Mark): Mark {
  return m === '?' ? 'V' : m === 'V' ? 'F' : '?';
}

function renderSentenceHtml(lock: LogicSentenceLock): string {
  const op = `<strong class="logic-op">${LOGIC_OP_LABEL[lock.op]}</strong>`;
  if (lock.op === 'not') {
    const prefix = lock.prefix ? ` <span class="ll-prefix">${esc(lock.prefix)}</span>` : '';
    return `${op}${prefix} <span class="ll-part">${esc(lock.parts[0]?.text ?? '')}</span>`;
  }
  return `<span class="ll-part">${esc(lock.parts[0]?.text ?? '')}</span> ${op} <span class="ll-part">${esc(lock.parts[1]?.text ?? '')}</span>`;
}

function renderTruthTable(op: LogicOp, marks: Mark[]): string {
  const rows = truthTableForOp(op);
  const opLabel = LOGIC_OP_LABEL[op];
  const cls = op === 'not' ? 'll-tt one' : 'll-tt two';

  return `<div class="${cls}" role="list" aria-label="Tabela do operador ${opLabel}">${rows
    .map((row) => {
      const matched =
        marks.length === row.inputs.length &&
        marks.every((m, idx) => (m === 'V' && row.inputs[idx] === true) || (m === 'F' && row.inputs[idx] === false));
      const resLabel = row.result ? 'V' : 'F';
      const resCls = row.result ? 'tt-v' : 'tt-f';
      const expr =
        op === 'not'
          ? `<span class="logic-op sm">${opLabel}</span> <span class="tt-in">${row.inputs[0] ? 'V' : 'F'}</span>`
          : `<span class="tt-in">${row.inputs[0] ? 'V' : 'F'}</span> <span class="logic-op sm">${opLabel}</span> <span class="tt-in">${row.inputs[1] ? 'V' : 'F'}</span>`;
      return `<div class="ll-tt-row${matched ? ' match' : ''}" role="listitem"><span class="tt-expr">${expr}</span><strong class="${resCls}">${resLabel}</strong></div>`;
    })
    .join('')}</div>`;
}

function wrongMessage(op: LogicOp): string {
  if (op === 'not') return logicMsg.wrongNot;
  if (op === 'and') return logicMsg.wrongAnd;
  return logicMsg.wrongOr;
}

/** Tela do puzzle "cadeados lógicos" (NÃO / E / OU com frases sobre a cidade). */
class LogicLocksView {
  private readonly locks: LogicSentenceLock[];
  private readonly answers: boolean[];
  private currentIdx = 0;
  private solved = false;
  private partMarks: Mark[][] = [];
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  private feedbackText = '';
  private feedbackMood: '' | 'good' | 'warn' = '';

  constructor(
    private readonly host: HTMLElement,
    private readonly level: LogicLocksLevel,
    private readonly ctx: EngineContext,
  ) {
    this.locks = level.locks;
    this.answers = level.locks.map((lk) => evalSentenceLock(lk));
    this.partMarks = level.locks.map((lk) => lk.parts.map(() => '?'));
    this.feedbackText = logicMsg.hello;
    this.render();
    this.ctx.voice.speak(logicMsg.hello);
  }

  dispose(): void {
    // Sem timers ativos neste motor.
  }

  private guideAvatar(): string {
    return this.level.guide ? AVATARS[this.level.guide.avatar]() : bubbleIcon();
  }

  private guideName(): string {
    return this.level.guide?.who ?? 'Caju';
  }

  private render(focusSelector?: string): void {
    const active = this.locks[this.currentIdx];
    const lockCards = this.locks
      .map((lk, i) => {
        const isOpen = this.solved || i < this.currentIdx;
        const isCurrent = !this.solved && i === this.currentIdx;
        const stateCls = isOpen ? 'open' : isCurrent ? 'current' : 'locked';
        const icon = isOpen ? LOCK_ICON_OPEN : LOCK_ICON_CLOSED;
        const headText = isOpen ? `${esc(lk.label)} · aberto` : esc(lk.label);
        const answer = this.answers[i];

        let footer = '';
        if (isOpen) {
          footer = `<div class="ll-chips"><span class="ll-badge ok">${answer ? 'Verdadeiro' : 'Falso'} ✓</span></div>`;
        } else if (isCurrent) {
          const marks = this.partMarks[i] ?? [];
          footer = `<div class="ll-chips">${marks
            .map(
              (m, pIdx) =>
                `<button type="button" class="ll-part-chip ${m === 'V' ? 'is-v' : m === 'F' ? 'is-f' : ''}" data-part="${pIdx}" aria-label="Marcar parte ${pIdx + 1}: atual ${m === '?' ? 'não marcada' : m === 'V' ? 'verdadeira' : 'falsa'}">parte ${pIdx + 1}: <b>${m}</b></button>`,
            )
            .join('')}</div>`;
        }

        return `
          <article class="ll-card ${stateCls}" ${isCurrent ? 'aria-current="step"' : ''}>
            <div class="ll-head">
              <span class="lock-icon">${icon}</span>
              <strong>${headText}</strong>
            </div>
            <p class="ll-sentence">${renderSentenceHtml(lk)}</p>
            ${footer}
          </article>`;
      })
      .join('');

    const bottomSection =
      !this.solved && active
        ? `
      <div class="ll-bottom">
        <section class="card ll-ask" aria-labelledby="t-ask">
          <h3 id="t-ask">${esc(logicMsg.ask(active.label))}</h3>
          <div class="row">
            <button class="btn" id="ansTrue" type="button">Verdadeira</button>
            <button class="btn alt" id="ansFalse" type="button">Falsa</button>
            <button class="btn alt sm btn-icon" id="listenLock" type="button">${SPEAKER_ICON}<span>Ouvir frase</span></button>
          </div>
          <div class="bubble ${this.feedbackMood}" id="bubble">
            <span>${this.guideAvatar()}</span>
            <div>
              <b>${esc(this.guideName())}</b>
              <p id="bubble-txt" role="status" aria-live="polite">${esc(this.feedbackText)}</p>
            </div>
          </div>
        </section>
        <aside class="card ll-table" aria-labelledby="t-table">
          <h3 id="t-table">${esc(logicMsg.tableTitle(this.currentIdx + 1, this.locks.length, LOGIC_OP_LABEL[active.op]))}</h3>
          ${renderTruthTable(active.op, this.partMarks[this.currentIdx] ?? [])}
        </aside>
      </div>`
        : `
      <section class="card win" id="win">
        <div class="bubble good">
          <span>${this.guideAvatar()}</span>
          <div>
            <b>${esc(this.guideName())}</b>
            <p role="status" aria-live="polite">${esc(logicMsg.win)}</p>
          </div>
        </div>
        <h3>Fragmento recuperado!</h3>
        <p>Você abriu os três cadeados usando lógica. Agora, uma atividade sobre ${esc(this.level.city)}.</p>
        <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
      </section>`;

    this.host.innerHTML = `
      <section class="ll-wrap" aria-labelledby="t-puzzle">
        <h2 id="t-puzzle" class="sr-only" tabindex="-1">Cadeados lógicos</h2>
        <div class="ll-locks">${lockCards}</div>
        ${bottomSection}
        ${
          !this.solved
            ? `<div class="ll-hints-bar">
                <div class="row">
                  <button class="btn alt sm" id="hintBtn" type="button" ${this.hint >= 3 ? 'disabled' : ''}>
                    ${this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas'}
                  </button>
                </div>
                <div class="hints" id="hints"></div>
              </div>`
            : ''
        }
      </section>`;

    this.bind();
    if (!this.solved) this.renderHints();
    if (focusSelector) {
      this.host.querySelector<HTMLElement>(focusSelector)?.focus();
    }
  }

  private bind(): void {
    const h = this.host;
    if (this.solved) {
      $('#done', h).onclick = () => this.ctx.onComplete(this.result());
      return;
    }

    $('#ansTrue', h).onclick = () => this.answer(true);
    $('#ansFalse', h).onclick = () => this.answer(false);
    $('#listenLock', h).onclick = () => {
      const active = this.locks[this.currentIdx];
      if (active) this.ctx.voice.speak(`${active.label}. ${formatSentenceLock(active)}`, true);
    };

    h.querySelectorAll<HTMLButtonElement>('.ll-part-chip').forEach((btn) => {
      btn.onclick = () => {
        const pIdx = Number(btn.dataset.part);
        const marks = this.partMarks[this.currentIdx];
        if (!marks || Number.isNaN(pIdx)) return;
        marks[pIdx] = nextMark(marks[pIdx] ?? '?');
        this.render(`.ll-part-chip[data-part="${pIdx}"]`);
      };
    });

    const hintBtn = h.querySelector<HTMLButtonElement>('#hintBtn');
    if (hintBtn) {
      hintBtn.onclick = () => {
        if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
        this.render('#hintBtn');
      };
    }
  }

  private answer(choice: boolean): void {
    const active = this.locks[this.currentIdx];
    if (!active) return;
    this.startedAt ??= Date.now();
    this.attempts++;

    const expected = this.answers[this.currentIdx];
    if (choice === expected) {
      const openedMsg = logicMsg.opened(active.label, expected);
      if (this.currentIdx + 1 < this.locks.length) {
        this.currentIdx++;
        this.feedbackText = openedMsg;
        this.feedbackMood = 'good';
        this.render('#ansTrue');
        this.ctx.voice.speak(`${openedMsg} ${logicMsg.ask(this.locks[this.currentIdx]!.label)}`);
      } else {
        this.solved = true;
        this.feedbackText = logicMsg.win;
        this.feedbackMood = 'good';
        this.render('#done');
        this.ctx.voice.speak(logicMsg.win);
      }
      return;
    }

    this.errors++;
    this.feedbackText = wrongMessage(active.op);
    this.feedbackMood = 'warn';
    this.render(choice ? '#ansTrue' : '#ansFalse');
    this.ctx.voice.speak(this.feedbackText);
  }

  private renderHints(): void {
    const box = this.host.querySelector<HTMLElement>('#hints');
    if (!box) return;
    box.innerHTML = '';
    for (const h of this.level.hints.slice(0, this.hint)) {
      const d = document.createElement('div');
      d.className = 'hint';
      d.innerHTML = `<b>${HINT_TITLES[h.type]}</b><span>${esc(h.text)}</span>`;
      if (h.type === 'solution') d.append(...this.solutionNodes());
      box.append(d);
    }
  }

  private solutionNodes(): HTMLElement[] {
    const sol = document.createElement('div');
    sol.className = 'sol';
    for (const note of this.level.solutionNotes) {
      const row = document.createElement('div');
      const lk = this.locks.find((item) => item.id === note.lockId);
      const chip = document.createElement('span');
      chip.className = `sw-chip ${note.answer ? 'on' : 'off'}`;
      chip.textContent = `${lk?.label ?? note.lockId}: ${note.answer ? 'Verdadeira' : 'Falsa'}`;
      const text = document.createElement('span');
      text.textContent = note.text;
      row.append(chip, text);
      sol.append(row);
    }
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn alt sm';
    use.textContent = 'Marcar V/F das partes do cadeado atual';
    use.onclick = () => {
      const active = this.locks[this.currentIdx];
      if (!active) return;
      this.usedSolution = true;
      this.partMarks[this.currentIdx] = active.parts.map((p) => (p.value ? 'V' : 'F'));
      this.render('#ansTrue');
    };
    return [sol, use];
  }

  private result(): PuzzleResult {
    return {
      engine: 'logic-locks',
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

let current: LogicLocksView | null = null;

function asLogic(level: Level): LogicLocksLevel {
  if (level.engine !== 'logic-locks') throw new Error(`Fase ${level.id} não usa o motor logic-locks.`);
  return level;
}

export const logicLocksEngine: PuzzleEngine = {
  id: 'logic-locks',

  mount(host, level, ctx) {
    current?.dispose();
    current = new LogicLocksView(host, asLogic(level), ctx);
  },

  unmount() {
    current?.dispose();
    current = null;
  },
};
