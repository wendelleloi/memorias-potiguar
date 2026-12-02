import { graphSpec } from '../../content/spec';
import type { Level, RouteGraphLevel } from '../../content/types';
import {
  countShortest,
  distancesFrom,
  edgeBetween,
  neighbors,
  routeInfo,
  shortestPath,
  withoutEdge,
  type GraphSpec,
} from '../../core';
import { HINT_TITLES, routeMsg } from '../../i18n/pt-BR';
import { brisaIcon } from '../../ui/art';
import { $, esc, prefersReducedMotion, sleep } from '../../ui/dom';
import { graphSvg } from '../../ui/graph';
import type { EngineContext, PuzzleEngine, PuzzleResult } from '../types';

/** Maior resposta oferecida na pergunta "quantas estradas?". */
const MAX_EDGE_ANSWER = 6;

/** Tela do puzzle "rotas do litoral": o aluno anda de cidade em cidade e procura a rota mais curta. */
class RouteGraphView {
  private readonly g: GraphSpec;
  private readonly label: Record<string, string>;
  private readonly best: number;
  private route: string[];
  private hint: 0 | 1 | 2 | 3 = 0;
  private attempts = 0;
  private errors = 0;
  private usedSolution = false;
  private startedAt: number | null = null;
  /** 'walk' andando; 'question' achou a menor rota e responde quantas arestas; 'won' terminou. */
  private phase: 'walk' | 'question' | 'won' = 'walk';
  private token = 0;

  constructor(
    private readonly host: HTMLElement,
    private readonly level: RouteGraphLevel,
    private readonly ctx: EngineContext,
  ) {
    this.g = graphSpec(level);
    this.label = Object.fromEntries(level.graph.vertices.map((v) => [v.id, v.label]));
    this.best = shortestPath(this.g, level.from, level.to)?.total ?? 0;
    this.route = [level.from];
    host.innerHTML = this.template();
    this.bind();
    this.render();
    this.say(routeMsg.hello(this.name(level.from), this.name(level.to)));
  }

  dispose(): void {
    this.token++;
  }

  private name = (id: string): string => this.label[id] ?? id;

  private template(): string {
    const roads = this.level.graph.edges
      .map((e) => `<li>${esc(this.name(e.a))} – ${esc(this.name(e.b))}: ${e.km}</li>`)
      .join('');
    const answers = Array.from(
      { length: MAX_EDGE_ANSWER },
      (_, i) => `<button class="btn alt" type="button" data-edges="${i + 1}">${i + 1}</button>`,
    ).join('');
    return `
    <div class="play rg">
      <div class="board">
        <h3 class="rg-title">Mapa de rotas</h3>
        <div id="rg-svg"></div>
        <p class="muted rg-note">Os números são do jogo, não as distâncias reais.</p>
        <details class="rg-roads"><summary>Ver as estradas em lista</summary><ul>${roads}</ul></details>
        <div class="bubble" id="bubble"><span>${brisaIcon()}</span><div><b class="who">Capitã Brisa</b><p id="bubble-txt" role="status" aria-live="polite"></p></div></div>
      </div>
      <div class="panel">
        <h2 id="t-puzzle" tabindex="-1">Ache a rota mais curta</h2>
        <p>${esc(this.level.goal)}</p>
        <div class="card mission" id="where"></div>
        <div class="rg-go" id="rg-go" role="group" aria-label="Estradas a partir daqui"></div>
        <div>
          <h3>Sua rota</h3>
          <ol class="rg-log" id="rg-log"></ol>
        </div>
        <div class="row">
          <button class="btn alt" id="back" type="button">Voltar uma cidade</button>
          <button class="btn alt" id="restart" type="button">Recomeçar</button>
        </div>
        <div class="card" id="question" hidden>
          <h3>${esc(routeMsg.edgeQuestion)}</h3>
          <div class="row rg-answers">${answers}</div>
        </div>
        <div class="row"><button class="btn alt" id="hintBtn" type="button">Preciso de uma dica</button></div>
        <div class="hints" id="hints"></div>
        <div class="card win" id="win" hidden>
          <h3>Fragmento recuperado!</h3>
          <p>Você achou a rota mais curta num grafo. Agora, conte um grafo das praias.</p>
          <div class="row"><button class="btn go" id="done" type="button">Continuar</button></div>
        </div>
      </div>
    </div>`;
  }

  private bind(): void {
    const h = this.host;
    $('#back', h).onclick = () => {
      if (this.route.length <= 1 || this.phase !== 'walk') return;
      this.route.pop();
      this.render();
      this.say(routeMsg.back(this.name(this.here())));
    };
    $('#restart', h).onclick = () => {
      if (this.phase !== 'walk') return;
      this.token++;
      this.route = [this.level.from];
      this.render();
      this.say(routeMsg.restart);
    };
    $('#hintBtn', h).onclick = () => {
      if (this.hint < 3) this.hint = (this.hint + 1) as 1 | 2 | 3;
      this.render();
    };
    h.querySelectorAll<HTMLButtonElement>('[data-edges]').forEach((b) => {
      b.onclick = () => this.answer(Number(b.dataset.edges));
    });
    $('#done', h).onclick = () => this.ctx.onComplete(this.result());
  }

  private say(text: string, mood?: 'good' | 'warn'): void {
    $('#bubble-txt', this.host).textContent = text;
    $('#bubble', this.host).className = 'bubble' + (mood ? ` ${mood}` : '');
    this.ctx.voice.speak(text);
  }

  private here(): string {
    return this.route[this.route.length - 1] ?? this.level.from;
  }

  /* ---------- desenho ---------- */
  private render(): void {
    const info = routeInfo(this.g, this.route);
    const notes =
      this.hint >= 2
        ? new Map(
            [...distancesFrom(this.g, this.level.from)].map(([id, d]) => [
              id,
              id === this.level.from ? 'partida' : `menor: ${d}`,
            ]),
          )
        : undefined;
    const svgHost = $('#rg-svg', this.host);
    svgHost.innerHTML = graphSvg({
      vertices: this.level.graph.vertices,
      edges: this.level.graph.edges,
      route: this.route,
      current: this.here(),
      goal: this.level.to,
      notes,
      label: `Grafo com ${this.g.vertices.length} cidades. Você está em ${this.name(this.here())}. Rota até aqui: ${this.route.map(this.name).join(', ')}.`,
    });
    // Clique nas cidades vizinhas (o teclado usa os botões do painel).
    svgHost.querySelectorAll<SVGGElement>('.g-v').forEach((el) => {
      const id = el.dataset.v ?? '';
      if (this.phase === 'walk' && edgeBetween(this.g, this.here(), id)) {
        el.classList.add('can');
        el.onclick = () => void this.go(id);
      }
    });

    $('#where', this.host).innerHTML =
      `<p class="kick">De ${esc(this.name(this.level.from))} até ${esc(this.name(this.level.to))}</p>
       <p><b>Você está em ${esc(this.name(this.here()))}.</b> Total até aqui: <b>${info.total}</b>.</p>`;

    const go = $('#rg-go', this.host);
    go.innerHTML =
      this.phase === 'walk'
        ? neighbors(this.g, this.here())
            .map(
              (n) =>
                `<button class="btn" type="button" data-go="${esc(n.id)}">Ir para ${esc(this.name(n.id))} <small>(${n.km})</small></button>`,
            )
            .join('')
        : '';
    go.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => {
      b.onclick = () => void this.go(b.dataset.go ?? '');
    });

    $('#rg-log', this.host).innerHTML = this.route
      .map((id, i) => {
        if (i === 0) return `<li>${esc(this.name(id))} (partida)</li>`;
        const km = edgeBetween(this.g, this.route[i - 1]!, id)?.km ?? 0;
        return `<li>${esc(this.name(id))} <small>(+${km})</small></li>`;
      })
      .join('');
    ($('#back', this.host) as HTMLButtonElement).disabled = this.route.length <= 1 || this.phase !== 'walk';
    ($('#restart', this.host) as HTMLButtonElement).disabled = this.route.length <= 1 || this.phase !== 'walk';
    $('#question', this.host).hidden = this.phase !== 'question';
    this.renderHints();
  }

  /* ---------- andar ---------- */
  private async go(id: string, focusNext = true): Promise<void> {
    if (this.phase !== 'walk') return;
    const e = edgeBetween(this.g, this.here(), id);
    if (!e) return;
    this.startedAt ??= Date.now();
    this.route.push(id);
    const info = routeInfo(this.g, this.route);
    this.render();
    if (id !== this.level.to) {
      this.say(routeMsg.go(this.name(id), e.km, info.total));
      if (focusNext) this.host.querySelector<HTMLButtonElement>('[data-go]')?.focus();
      return;
    }
    this.attempts++;
    if (info.total > this.best) {
      this.errors++;
      this.say(`${routeMsg.arrived(info.total)} ${routeMsg.longer(info.total)}`, 'warn');
      $<HTMLButtonElement>('#back', this.host).focus();
      return;
    }
    this.phase = 'question';
    this.render();
    this.say(`${routeMsg.arrived(info.total)} ${routeMsg.shortest} ${routeMsg.edgeQuestion}`, 'good');
    this.host.querySelector<HTMLButtonElement>('[data-edges]')?.focus();
  }

  private answer(n: number): void {
    if (this.phase !== 'question') return;
    const edges = this.route.length - 1;
    if (n !== edges) {
      this.errors++;
      this.say(routeMsg.edgeWrong, 'warn');
      return;
    }
    this.phase = 'won';
    this.render();
    this.say(`${routeMsg.edgeRight(edges)} ${routeMsg.win}`, 'good');
    $('#win', this.host).hidden = false;
    $<HTMLButtonElement>('#done', this.host).focus();
  }

  /* ---------- dicas em 3 níveis ---------- */
  private renderHints(): void {
    const box = $('#hints', this.host);
    box.innerHTML = '';
    for (const h of this.level.hints.slice(0, this.hint)) {
      const d = document.createElement('div');
      d.className = 'hint';
      d.innerHTML = `<b>${HINT_TITLES[h.type]}</b><span>${esc(h.text)}</span>`;
      if (h.type === 'solution' && this.phase === 'walk') {
        const p = document.createElement('p');
        p.textContent = `${this.level.solutionNotes.join(' ')} Rota: ${this.level.solution.map(this.name).join(', ')}.`;
        const use = document.createElement('button');
        use.type = 'button';
        use.className = 'btn alt';
        use.textContent = 'Fazer a rota por mim';
        use.onclick = () => void this.useSolution();
        d.append(p, use);
      }
      box.append(d);
    }
    const b = $('#hintBtn', this.host) as HTMLButtonElement;
    b.textContent =
      this.hint === 0 ? 'Preciso de uma dica' : this.hint < 3 ? 'Mais uma dica' : 'Todas as dicas abertas';
    b.disabled = this.hint >= 3 || this.phase === 'won';
  }

  private async useSolution(): Promise<void> {
    this.usedSolution = true;
    const token = ++this.token;
    this.route = [this.level.from];
    this.render();
    for (const id of this.level.solution.slice(1)) {
      await sleep(prefersReducedMotion() ? 100 : 500);
      if (token !== this.token) return;
      await this.go(id, false);
    }
  }

  private result(): PuzzleResult {
    return {
      engine: 'route-graph',
      attempts: this.attempts,
      errors: this.errors,
      hintLevel: this.hint,
      usedSolution: this.usedSolution,
      program: [],
      blocksUsed: this.route.length - 1,
      minBlocks: this.level.solution.length - 1,
      seconds: this.startedAt ? Math.round((Date.now() - this.startedAt) / 1000) : 0,
    };
  }
}

let current: RouteGraphView | null = null;

function asRoute(level: Level): RouteGraphLevel {
  if (level.engine !== 'route-graph') throw new Error(`Fase ${level.id} não usa o motor route-graph.`);
  return level;
}

export const routeGraphEngine: PuzzleEngine = {
  id: 'route-graph',
  mount(host, level, ctx) {
    current?.dispose();
    current = new RouteGraphView(host, asRoute(level), ctx);
  },
  unmount() {
    current?.dispose();
    current = null;
  },
  experiment: {
    buttonLabel(level) {
      const lvl = asRoute(level);
      const exp = lvl.reflection.experiment;
      if (exp?.type !== 'closeRoad') return '';
      const name = (id: string) => lvl.graph.vertices.find((v) => v.id === id)?.label ?? id;
      return routeMsg.experimentButton(name(exp.a), name(exp.b));
    },

    /** Fecha uma estrada e mostra a nova menor rota. */
    async run(host, level) {
      const lvl = asRoute(level);
      const exp = lvl.reflection.experiment;
      if (exp?.type !== 'closeRoad') return '';
      const name = (id: string) => lvl.graph.vertices.find((v) => v.id === id)?.label ?? id;
      const g = withoutEdge(graphSpec(lvl), exp.a, exp.b);
      const best = shortestPath(g, lvl.from, lvl.to);
      if (!best) return '';
      const draw = (route: string[]) => {
        host.innerHTML = graphSvg({
          vertices: lvl.graph.vertices,
          edges: lvl.graph.edges,
          route,
          goal: lvl.to,
          closed: exp,
          label: `Grafo com a estrada ${name(exp.a)}–${name(exp.b)} fechada.`,
        });
      };
      for (let i = 1; i <= best.path.length; i++) {
        draw(best.path.slice(0, i));
        await sleep(prefersReducedMotion() ? 100 : 450);
      }
      return routeMsg.experiment(best.total, best.path.map(name).join(', '), countShortest(g, lvl.from, lvl.to));
    },
  },
};
