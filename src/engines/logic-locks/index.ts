import { logicLocksSpec } from '../../content/spec';
import type { Level, LogicLocksLevel } from '../../content/types';
import {
  collectVars,
  evaluateLocks,
  formatExpr,
  initialSwitchState,
  toggleSwitch,
  type LogicEvalResult,
  type LogicLocksSpec,
  type SwitchState,
} from '../../core';
import { HINT_TITLES, logicMsg } from '../../i18n/pt-BR';
import { bubbleIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';

const LOCK_ICON_OPEN =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>';

const LOCK_ICON_CLOSED =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 11V7a4 4 0 0 1 8 0v4" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="16" r="1.5" fill="currentColor"/></svg>';

function renderFormulaHtml(text: string): string {
  return esc(text).replace(/\b(NÃO|E|OU)\b/g, '<strong class="logic-op">$1</strong>');
}

function renderLocksList(
  spec: LogicLocksSpec,
  evaluation: LogicEvalResult,
  labels: Record<string, string>,
  showStatus: boolean,
  showSwitchBadges = false,
): string {
  const symbols = Object.fromEntries(spec.switches.map((s) => [s.id, s.symbol]));
  const isOpen = showStatus && evaluation.allOpen;
  const vaultClass = isOpen ? 'vault open' : 'vault closed';
  const vaultTitle = isOpen
    ? '✓ Cofre aberto! Fragmento liberado!'
    : showStatus
      ? `Cofre trancado (${evaluation.openCount} de ${spec.locks.length} trancas abertas)`
      : 'Cofre trancado · ajuste as alavancas e teste';

  const items = spec.locks
    .map((lock, i) => {
      const res = evaluation.locks[i];
      const open = showStatus && Boolean(res?.open);
      const cls = showStatus ? (open ? 'lock-item open' : 'lock-item closed') : 'lock-item pending';
      const badge = showStatus ? (open ? '✓ Aberta' : '✗ Trancada') : '? Aguardando teste';
      const icon = open ? LOCK_ICON_OPEN : LOCK_ICON_CLOSED;
      const formula = formatExpr(lock.expr, labels);
      const refs = showSwitchBadges
        ? [...new Set(collectVars(lock.expr))]
            .map((id) => `<span class="sw-sym" aria-hidden="true">${esc(symbols[id] ?? id)}</span>`)
            .join('')
        : '';
      return `
        <li class="${cls}">
          <div class="lock-head">
            <span class="lock-icon">${icon}</span>
            <strong>${esc(lock.label)}</strong>
            ${refs}
            <span class="lock-badge">${badge}</span>
          </div>
          <p class="lock-formula">${renderFormulaHtml(formula)}</p>
          <p class="lock-rule">${esc(lock.ruleText)}</p>
        </li>`;
    })
    .join('');

  return `
    <div class="${vaultClass}">
      <div class="vault-status">${esc(vaultTitle)}</div>
      <ul class="lock-list">${items}</ul>
    </div>`;
}

/** Tela do puzzle "trancas lógicas" (NÃO / E / OU). */
class LogicLocksView {
  private readonly spec: LogicLocksSpec;
  private readonly labels: Record<string, string>;
  private state: SwitchState;
  private evaluated = false;
  private solved = false;
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: LogicLocksLevel,
    private readonly ctx: EngineContext,
  ) {
    this.spec = logicLocksSpec(level);
    this.labels = Object.fromEntries(level.switches.map((s) => [s.id, s.label]));
    this.state = initialSwitchState(this.spec);
    host.innerHTML = this.template();
    this.renderBoard();
    this.renderSwitches();
    this.renderHints();
    this.say(logicMsg.hello);
    this.bind();
  }

  dispose(): void {
    // Sem timers ativos neste motor.
  }

  private template(): string {
    return `
    <div class="play">
      <div class="board">
        <div id="ll-vault"></div>
        <div class="bubble" id="bubble"><span>${bubbleIcon()}</span><p id="bubble-txt" role="status" aria-live="polite"></p></div>
      </div>
      <div class="panel">
        <h2 id="t-puzzle" tabindex="-1">Abra as trancas lógicas</h2>
        <p>${esc(this.level.goal)}</p>
        <div>
          <h3>Alavancas <small>clique para ligar ou desligar</small></h3>
          <div class="switch-list" id="switches"></div>
        </div>
        <div class="row">
          <button class="btn go" id="testBtn" type="button">▶ Testar trancas</button>
          <button class="btn alt" id="resetBtn" type="button">Reiniciar alavancas</button>
        </div>
        <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
        <div class="hints" id="hints"></div>
        <div class="card win" id="win" hidden>
          <h3>Fragmento recuperado!</h3>
          <p>Você abriu todas as trancas usando lógica. Agora, uma atividade sobre a história de ${esc(this.level.city)}.</p>
          <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
        </div>
      </div>
    </div>`;
  }

  private bind(): void {
    const h = this.host;
    $('#testBtn', h).onclick = () => this.testLocks();
    $('#resetBtn', h).onclick = () => {
      this.state = initialSwitchState(this.spec);
      this.evaluated = false;
      this.solved = false;
      $('#win', h).hidden = true;
      this.renderBoard();
      this.renderSwitches();
      this.say(logicMsg.reset);
    };
    $('#hintBtn', h).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.renderHints();
      this.renderBoard();
    };
    $('#done', h).onclick = () => this.ctx.onComplete(this.result());
  }

  private say(text: string, mood?: 'good' | 'warn'): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    this.ctx.voice.speak(text);
  }

  private renderBoard(): void {
    const evaluation = evaluateLocks(this.spec, this.state);
    $('#ll-vault', this.host).innerHTML = renderLocksList(
      this.spec,
      evaluation,
      this.labels,
      this.evaluated,
      this.hint >= 2,
    );
  }

  private renderSwitches(focusId?: string): void {
    const box = $('#switches', this.host);
    box.innerHTML = '';
    for (const sw of this.level.switches) {
      const on = Boolean(this.state[sw.id]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'switch';
      btn.dataset.id = sw.id;
      btn.className = `sw-btn ${on ? 'on' : 'off'}`;
      btn.setAttribute('aria-checked', String(on));
      btn.innerHTML = `
        <span class="sw-sym">${esc(sw.symbol)}</span>
        <span class="sw-name">${esc(sw.label)}</span>
        <span class="sw-state">${on ? '✓ LIGADA (V)' : '○ DESLIGADA (F)'}</span>`;
      btn.onclick = () => {
        this.startedAt ??= Date.now();
        this.state = toggleSwitch(this.state, sw.id);
        this.solved = false;
        this.evaluated = false;
        $('#win', this.host).hidden = true;
        this.renderSwitches(sw.id);
        this.renderBoard();
      };
      box.append(btn);
    }
    if (focusId) box.querySelector<HTMLElement>(`[data-id="${focusId}"]`)?.focus();
  }

  private testLocks(): void {
    this.startedAt ??= Date.now();
    this.attempts++;
    this.evaluated = true;
    const evaluation = evaluateLocks(this.spec, this.state);
    this.renderBoard();

    if (evaluation.allOpen) {
      this.solved = true;
      $('#win', this.host).hidden = false;
      this.say(logicMsg.win, 'good');
      return;
    }

    this.errors++;
    const closed = evaluation.locks.filter((l) => !l.open).map((l) => l.label);
    this.say(logicMsg.stillClosed(evaluation.openCount, this.spec.locks.length, closed), 'warn');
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
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent = this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3;
  }

  private solutionNodes(): HTMLElement[] {
    const sol = document.createElement('div');
    sol.className = 'sol';
    for (const note of this.level.solutionNotes) {
      const row = document.createElement('div');
      const sw = this.level.switches.find((s) => s.id === note.switchId);
      const chip = document.createElement('span');
      chip.className = `sw-chip ${note.value ? 'on' : 'off'}`;
      chip.textContent = `${sw?.label ?? note.switchId}: ${note.value ? 'LIGADA' : 'DESLIGADA'}`;
      const text = document.createElement('span');
      text.textContent = note.text;
      row.append(chip, text);
      sol.append(row);
    }
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn alt';
    use.textContent = 'Aplicar nas alavancas';
    use.onclick = () => {
      this.state = { ...this.level.solution };
      this.usedSolution = true;
      this.evaluated = false;
      this.solved = false;
      $('#win', this.host).hidden = true;
      this.renderSwitches();
      this.renderBoard();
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
      switchState: { ...this.state },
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

  experiment: {
    buttonLabel(level) {
      const lvl = asLogic(level);
      const exp = lvl.reflection.experiment;
      if (exp?.type !== 'flipSwitch') return 'Testar';
      const sw = lvl.switches.find((s) => s.id === exp.switchId);
      const label = sw?.label ?? exp.switchId;
      const action = lvl.solution[exp.switchId] ? 'Desligar' : 'Ligar';
      return `${action} "${label}" e testar as trancas`;
    },

    async run(host, level, result) {
      const lvl = asLogic(level);
      const exp = lvl.reflection.experiment;
      if (exp?.type !== 'flipSwitch') return '';
      const spec = logicLocksSpec(lvl);
      const labels = Object.fromEntries(lvl.switches.map((s) => [s.id, s.label]));
      const base = result.switchState ?? lvl.solution;
      const flipped = toggleSwitch(base, exp.switchId);

      host.innerHTML = renderLocksList(spec, evaluateLocks(spec, base), labels, true);
      await sleep(prefersReducedMotion() ? 120 : 450);

      const after = evaluateLocks(spec, flipped);
      host.innerHTML = renderLocksList(spec, after, labels, true);

      if (after.allOpen) return logicMsg.experimentSameResult;
      const closed = after.locks.filter((l) => !l.open).map((l) => l.label);
      const swLabel = labels[exp.switchId] ?? exp.switchId;
      return logicMsg.experimentClosed(swLabel, Boolean(flipped[exp.switchId]), closed);
    },
  },
};
