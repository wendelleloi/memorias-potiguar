import type { MemoryMinigame } from '../content/types';
import { flip, memoryDone, newMemory, shuffleCards, type MemoryState } from '../core';
import { BORDADO_ART } from '../ui/art';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

/** Jogo da memória com padrões de bordado. Sem tempo e sem contar erros; cada par formado explica o padrão. */
export function mountMemory(host: HTMLElement, spec: MemoryMinigame, ctx: MinigameContext): void {
  const byId = new Map(spec.pairs.map((p) => [p.id, p]));
  let state: MemoryState = newMemory(
    shuffleCards(
      spec.pairs.map((p) => p.id),
      Math.floor(Math.random() * 1e9),
    ),
  );

  host.innerHTML = `
    <section class="card panel" aria-labelledby="t-mem">
      <h2 id="t-mem" tabindex="-1">Memória dos bordados</h2>
      <p>${esc(spec.instruction)}</p>
      <div class="mem-grid" id="mem" role="group" aria-label="Cartas da memória"></div>
      <p class="status" id="memMsg" role="status" aria-live="polite"></p>
      <h3>Pares formados</h3>
      <ul class="mem-found" id="memFound"><li class="muted">Nenhum ainda.</li></ul>
      <div class="row"><button class="btn go" id="memNext" type="button" hidden>Continuar</button></div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  const grid = $('#mem', host);
  const msg = $('#memMsg', host);
  const say = (t: string) => {
    msg.textContent = t;
    ctx.voice.speak(t);
  };

  function render(focus?: number): void {
    grid.innerHTML = state.cards
      .map((id, i) => {
        const pair = byId.get(id);
        const matched = state.matched.includes(id);
        const open = matched || state.open.includes(i);
        const label = open
          ? `Carta ${i + 1}: ${pair?.label ?? id}${matched ? ', par formado' : ''}`
          : `Carta ${i + 1}, virada para baixo`;
        const face = open
          ? `${(BORDADO_ART[pair?.pattern ?? ''] ?? (() => ''))()}<span class="nm">${esc(pair?.label ?? id)}</span>${matched ? '<span class="tag ok">✓ par</span>' : ''}`
          : '<span class="back" aria-hidden="true">?</span>';
        return `<button type="button" class="mem-card ${open ? 'open' : ''} ${matched ? 'matched' : ''}" data-i="${i}"
          aria-label="${esc(label)}" ${matched ? 'aria-disabled="true"' : ''}>${face}</button>`;
      })
      .join('');
    grid.querySelectorAll<HTMLButtonElement>('.mem-card').forEach((b) => {
      b.onclick = () => play(Number(b.dataset.i));
    });
    if (focus !== undefined) grid.querySelector<HTMLElement>(`[data-i="${focus}"]`)?.focus();

    const found = $('#memFound', host);
    found.innerHTML = state.matched.length
      ? state.matched
          .map((id) => byId.get(id))
          .map((p) => `<li><b>${esc(p?.label ?? '')}</b>: ${esc(p?.explanation ?? '')}</li>`)
          .join('')
      : '<li class="muted">Nenhum ainda.</li>';
  }

  function play(i: number): void {
    const r = flip(state, i);
    state = r.state;
    const ev = r.ev;
    if (ev.type === 'first') say(`Você virou ${byId.get(ev.id)?.label ?? ''}. Agora ache o par.`);
    else if (ev.type === 'miss')
      say(`Não é par: ${byId.get(ev.a)?.label ?? ''} e ${byId.get(ev.b)?.label ?? ''}. Escolha outra carta.`);
    else if (ev.type === 'match') {
      const p = byId.get(ev.id);
      say(`Par formado: ${p?.label ?? ''}! ${p?.explanation ?? ''}`);
    }
    render(i);
    if (memoryDone(state)) {
      say('Você formou todos os pares! Repetição e simetria estão em todo bordado.');
      const next = $<HTMLButtonElement>('#memNext', host);
      next.hidden = false;
      next.focus();
    }
  }

  $('#memNext', host).onclick = () => ctx.onDone();
  render();
}
