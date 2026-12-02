import { listSpec } from '../../content/spec';
import type { Level, ListFairLevel } from '../../content/types';
import { applyOp, missionDone, type ApplyResult, type ListOp, type ListSpec } from '../../core';
import { HINT_TITLES, listMsg } from '../../i18n/pt-BR';
import { linhaIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';

/** Tela do puzzle "lista da feira": missões com inserir, remover e buscar numa lista de posições numeradas. */
class ListFairView {
  private readonly spec: ListSpec;
  private readonly label: Record<string, string>;
  private readonly icon: Record<string, string>;
  private mission = 0;
  /** Lista no começo da missão atual (para "Recomeçar a missão"). */
  private missionStart: string[];
  private list: string[];
  /** Operações feitas nesta missão, com a lista de antes de cada uma (para desfazer). */
  private history: { op: ListOp; before: string[] }[] = [];
  private totalOps = 0;
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  private busy = false;
  private token = 0;
  private finished = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: ListFairLevel,
    private readonly ctx: EngineContext,
  ) {
    this.spec = listSpec(level);
    this.label = Object.fromEntries(level.items.map((i) => [i.id, i.label]));
    this.icon = Object.fromEntries(level.items.map((i) => [i.id, i.icon]));
    this.list = [...level.initial];
    this.missionStart = [...level.initial];
    host.innerHTML = this.template();
    this.bind();
    this.render();
    this.say(listMsg.hello);
  }

  dispose(): void {
    this.token++;
  }

  private template(): string {
    const itemOptions = this.level.items.map((i) => `<option value="${esc(i.id)}">${esc(i.label)}</option>`).join('');
    return `
    <div class="play lf">
      <div class="board">
        <h3 class="lf-title">Barraca de Dona Linha <small id="lf-size"></small></h3>
        <ol class="lf-list" id="lf-list" aria-label="Peças da barraca, pela posição"></ol>
        <div class="bubble" id="bubble"><span>${linhaIcon()}</span><div><b class="who">Dona Linha</b><p id="bubble-txt" role="status" aria-live="polite"></p></div></div>
      </div>
      <div class="panel">
        <h2 id="t-puzzle" tabindex="-1">Organize a barraca da feira</h2>
        <p>${esc(this.level.goal)}</p>
        <div class="card mission" id="mission"></div>
        <div class="lf-ops">
          <form class="lf-op" id="f-insert">
            <b>Inserir</b>
            <label>peça <select id="ins-item">${itemOptions}</select></label>
            <label>na posição <select id="ins-at"></select></label>
            <button class="btn" type="submit">Inserir</button>
          </form>
          <form class="lf-op" id="f-remove">
            <b>Remover</b>
            <label>da posição <select id="rem-at"></select></label>
            <button class="btn" type="submit">Remover</button>
          </form>
          <form class="lf-op" id="f-find">
            <b>Buscar</b>
            <label>peça <select id="find-item">${itemOptions}</select></label>
            <button class="btn" type="submit">Buscar</button>
          </form>
        </div>
        <div>
          <h3>Operações desta missão</h3>
          <ol class="lf-log" id="lf-log"></ol>
        </div>
        <div class="row">
          <button class="btn alt" id="undo" type="button">Desfazer</button>
          <button class="btn alt" id="restart" type="button">Recomeçar a missão</button>
        </div>
        <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
        <div class="hints" id="hints"></div>
        <div class="card win" id="win" hidden>
          <h3>Fragmento recuperado!</h3>
          <p>Você inseriu, removeu e buscou numa lista. Agora, a memória dos bordados.</p>
          <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
        </div>
      </div>
    </div>`;
  }

  private bind(): void {
    const h = this.host;
    const num = (id: string) => Number(($(id, h) as HTMLSelectElement).value);
    const val = (id: string) => ($(id, h) as HTMLSelectElement).value;
    $('#f-insert', h).onsubmit = (e) => {
      e.preventDefault();
      void this.doOp({ op: 'insert', item: val('#ins-item'), at: num('#ins-at') });
    };
    $('#f-remove', h).onsubmit = (e) => {
      e.preventDefault();
      void this.doOp({ op: 'remove', at: num('#rem-at') });
    };
    $('#f-find', h).onsubmit = (e) => {
      e.preventDefault();
      void this.doOp({ op: 'find', item: val('#find-item') });
    };
    $('#undo', h).onclick = () => {
      const last = this.history.pop();
      if (!last) return;
      this.token++;
      this.list = last.before;
      this.render();
      this.say(listMsg.undo);
    };
    $('#restart', h).onclick = () => {
      this.token++;
      this.list = [...this.missionStart];
      this.history = [];
      this.render();
      this.say(listMsg.restart);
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

  private name = (id: string): string => this.label[id] ?? id;

  /* ---------- desenho ---------- */
  private render(mark?: { at: number; kind: 'look' | 'found' | 'new' }): void {
    const ol = $('#lf-list', this.host);
    const slots: string[] = [];
    for (let i = 0; i < this.spec.maxLength; i++) {
      const id = this.list[i];
      const pos = i + 1;
      const tag =
        mark?.at === pos
          ? mark.kind === 'look'
            ? '<span class="tag look">👀 olhando</span>'
            : mark.kind === 'found'
              ? '<span class="tag ok">✓ achei</span>'
              : '<span class="tag ok">novo</span>'
          : '';
      slots.push(
        id
          ? `<li class="slot ${mark?.at === pos ? mark.kind : ''}"><span class="pos">${pos}</span><span class="ic" aria-hidden="true">${esc(this.icon[id] ?? '')}</span><span class="nm">${esc(this.name(id))}</span>${tag}</li>`
          : `<li class="slot empty"><span class="pos">${pos}</span><span class="nm">vazio</span></li>`,
      );
    }
    ol.innerHTML = slots.join('');
    $('#lf-size', this.host).textContent = `(${this.list.length} de ${this.spec.maxLength} lugares)`;

    const fill = (sel: string, max: number) => {
      const s = $(sel, this.host) as HTMLSelectElement;
      const keep = s.value;
      s.innerHTML = Array.from({ length: max }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
      if (Number(keep) >= 1 && Number(keep) <= max) s.value = keep;
    };
    // Posições válidas: inserir vai até o fim + 1; remover, até o fim. O motor ainda confere tudo no núcleo.
    fill('#ins-at', Math.min(this.list.length + 1, this.spec.maxLength));
    fill('#rem-at', Math.max(this.list.length, 1));

    const m = this.spec.missions[this.mission];
    $('#mission', this.host).innerHTML = this.finished
      ? `<p class="kick">Todas as missões</p><p><b>✓ Cumpridas!</b></p>`
      : `<p class="kick">Missão ${this.mission + 1} de ${this.spec.missions.length}</p><p><b>${esc(m?.text ?? '')}</b></p>`;
    $('#lf-log', this.host).innerHTML = this.history.length
      ? this.history.map((h) => `<li>${esc(this.describe(h.op))}</li>`).join('')
      : '<li class="muted">Nenhuma ainda.</li>';
    ($('#undo', this.host) as HTMLButtonElement).disabled = this.history.length === 0 || this.finished;
    ($('#restart', this.host) as HTMLButtonElement).disabled = this.finished;
    this.host
      .querySelectorAll<HTMLButtonElement>('.lf-op button')
      .forEach((b) => (b.disabled = this.finished || this.busy));
    this.renderHints();
  }

  private describe(op: ListOp): string {
    if (op.op === 'insert') return `inserir ${this.name(op.item)} na posição ${op.at}`;
    if (op.op === 'remove') return `remover da posição ${op.at}`;
    return `buscar ${this.name(op.item)}`;
  }

  /* ---------- operações ---------- */
  private async doOp(op: ListOp): Promise<void> {
    if (this.busy || this.finished) return;
    this.startedAt ??= Date.now();
    this.attempts++;
    const before = [...this.list];
    const r = applyOp(this.list, op, this.spec.maxLength);
    if (r.error) {
      this.errors++;
      const e = r.error;
      if (e.type === 'full') this.say(listMsg.full(e.max), 'warn');
      else if (e.type === 'badPosition')
        this.say(op.op === 'insert' ? listMsg.badInsert(e.at, e.max) : listMsg.badRemove(e.at, e.max), 'warn');
      else if (e.type === 'notFound') {
        await this.animateFind(r);
        this.say(listMsg.notFound(this.name(e.item), e.looked), 'warn');
      }
      return;
    }
    this.history.push({ op, before });
    this.totalOps++;
    if (op.op === 'find') {
      await this.animateFind(r);
      if (r.found !== null) this.say(listMsg.found(this.name(op.item), r.found, r.looked.length));
    } else {
      this.list = r.list;
      this.render(op.op === 'insert' ? { at: op.at, kind: 'new' } : undefined);
      this.say(
        op.op === 'insert'
          ? listMsg.insert(this.name(op.item), op.at)
          : listMsg.remove(this.name(before[op.at - 1] ?? ''), op.at),
      );
    }
    this.check(r, op);
  }

  private async animateFind(r: ApplyResult): Promise<void> {
    const token = ++this.token;
    this.busy = true;
    this.render();
    const wait = prefersReducedMotion() ? 120 : 450;
    for (const at of r.looked) {
      if (token !== this.token) break;
      const last = at === r.found;
      this.render({ at, kind: last ? 'found' : 'look' });
      if (!last) $('#bubble-txt', this.host).textContent = listMsg.looking(at);
      await sleep(wait);
    }
    this.busy = false;
    this.render(r.found !== null ? { at: r.found, kind: 'found' } : undefined);
  }

  private check(r: ApplyResult, op: ListOp): void {
    const m = this.spec.missions[this.mission];
    if (!m) return;
    if (missionDone(m, this.list, r, op)) {
      const next = this.mission + 1;
      const text = `${$('#bubble-txt', this.host).textContent ?? ''} ${listMsg.missionDone}`;
      if (next >= this.spec.missions.length) {
        this.finished = true;
        this.render();
        this.say(`${text} ${listMsg.win}`, 'good');
        $('#win', this.host).hidden = false;
        $<HTMLButtonElement>('#done', this.host).focus();
        return;
      }
      this.mission = next;
      this.missionStart = [...this.list];
      this.history = [];
      this.hint = 0;
      this.render();
      this.say(text, 'good');
      return;
    }
    if (m.type === 'find' && op.op === 'find') this.say(listMsg.wrongFind(this.name(op.item)), 'warn');
    // Mesmo tamanho da lista pedida, mas peças fora do lugar: avisa sem dar a resposta.
    if (m.type === 'edit' && op.op !== 'find' && this.list.length === m.target.length) {
      this.say(`${$('#bubble-txt', this.host).textContent ?? ''} ${listMsg.notYet}`, 'warn');
    }
  }

  /* ---------- dicas em 3 níveis (da missão atual) ---------- */
  private renderHints(): void {
    const box = $('#hints', this.host);
    box.innerHTML = '';
    const m = this.spec.missions[this.mission];
    for (const h of this.level.hints.slice(0, this.hint)) {
      const d = document.createElement('div');
      d.className = 'hint';
      d.innerHTML = `<b>${HINT_TITLES[h.type]}</b><span>${esc(h.text)}</span>`;
      if (h.type === 'visual' && m?.type === 'edit') {
        const target = document.createElement('ol');
        target.className = 'lf-target';
        target.setAttribute('aria-label', 'Como a barraca deve ficar');
        target.innerHTML = m.target
          .map((id, i) => `<li><span class="pos">${i + 1}</span> ${esc(this.name(id))}</li>`)
          .join('');
        d.append(target);
      }
      if (h.type === 'solution' && !this.finished) {
        const ops = this.level.solution[this.mission] ?? [];
        const p = document.createElement('p');
        p.textContent = `${this.level.solutionNotes[this.mission] ?? ''} Operações: ${ops.map((o) => this.describe(o)).join('; ')}.`;
        const use = document.createElement('button');
        use.type = 'button';
        use.className = 'btn alt';
        use.textContent = 'Fazer esta missão por mim';
        use.onclick = () => void this.useSolution();
        d.append(p, use);
      }
      box.append(d);
    }
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent =
      this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3 || this.finished;
  }

  private async useSolution(): Promise<void> {
    this.usedSolution = true;
    this.token++;
    this.list = [...this.missionStart];
    this.history = [];
    for (const op of this.level.solution[this.mission] ?? []) await this.doOp(op);
  }

  private result(): PuzzleResult {
    return {
      engine: 'list-fair',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: [],
      blocksUsed: this.totalOps,
      minBlocks: this.level.solution.reduce((n, ops) => n + ops.length, 0),
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

let current: ListFairView | null = null;

function asList(level: Level): ListFairLevel {
  if (level.engine !== 'list-fair') throw new Error(`Fase ${level.id} não usa o motor list-fair.`);
  return level;
}

export const listFairEngine: PuzzleEngine = {
  id: 'list-fair',
  mount(host, level, ctx) {
    current?.dispose();
    current = new ListFairView(host, asList(level), ctx);
  },
  unmount() {
    current?.dispose();
    current = null;
  },
};
