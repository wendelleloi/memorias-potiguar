import type { GraphCountMinigame } from '../content/types';
import { degree } from '../core';
import { graphCountText as T } from '../i18n/pt-BR';
import { $, esc } from '../ui/dom';
import { graphSvg } from '../ui/graph';
import type { MinigameContext } from './types';

/**
 * Minijogo "contar o grafo": quantos vértices, quantas arestas e qual vértice tem mais ligações.
 * Termina com uma atividade desplugada, que pode ser impressa. Sem tempo e sem contar erros.
 */
export function mountGraphCount(host: HTMLElement, spec: GraphCountMinigame, ctx: MinigameContext): void {
  const g = { vertices: spec.graph.vertices.map((v) => v.id), edges: spec.graph.edges.map((e) => ({ ...e, km: 1 })) };
  const hub = g.vertices.reduce((best, v) => (degree(g, v) > degree(g, best) ? v : best), g.vertices[0] ?? '');
  const answers = { vertices: g.vertices.length, edges: g.edges.length };
  const done = { vertices: false, edges: false, hub: false };
  const max = Math.max(answers.vertices, answers.edges) + 4;
  const options = Array.from({ length: max }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');

  host.innerHTML = `
    <section class="card panel gc" aria-labelledby="t-gc">
      <h2 id="t-gc" tabindex="-1">${esc(T.title)}</h2>
      <p>${esc(spec.instruction)}</p>
      <div class="gc-board">${graphSvg({
        vertices: spec.graph.vertices,
        edges: spec.graph.edges,
        label: `Grafo com lugares de ${spec.graph.vertices.map((v) => v.label).join(', ')}.`,
      })}</div>
      <details class="rg-roads"><summary>Ver as ligações em lista</summary><ul>${spec.graph.edges
        .map((e) => `<li>${esc(label(e.a))} – ${esc(label(e.b))}</li>`)
        .join('')}</ul></details>
      <form class="gc-q" id="q-vertices">
        <label>${esc(T.vertices)} <select>${options}</select></label>
        <button class="btn" type="submit">${esc(T.check)}</button>
        <p class="status" role="status" aria-live="polite"></p>
      </form>
      <form class="gc-q" id="q-edges">
        <label>${esc(T.edges)} <select>${options}</select></label>
        <button class="btn" type="submit">${esc(T.check)}</button>
        <p class="status" role="status" aria-live="polite"></p>
      </form>
      <div class="gc-q" id="q-hub">
        <p><b>${esc(T.hub)}</b></p>
        <div class="row">${spec.graph.vertices
          .map((v) => `<button class="btn alt" type="button" data-hub="${esc(v.id)}">${esc(v.label)}</button>`)
          .join('')}</div>
        <p class="status" role="status" aria-live="polite"></p>
      </div>
      <div class="card gc-unplugged" id="unplugged" hidden>
        <h3>${esc(T.unpluggedTitle)}</h3>
        <p>${esc(spec.unplugged)}</p>
        <div class="row">
          <button class="btn alt" id="gcPrint" type="button">${esc(T.print)}</button>
          <button class="btn go" id="gcNext" type="button">${esc(T.next)}</button>
        </div>
      </div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  function label(id: string): string {
    return spec.graph.vertices.find((v) => v.id === id)?.label ?? id;
  }

  const say = (box: Element, text: string, ok: boolean) => {
    const st = box.querySelector('.status');
    if (st) {
      st.textContent = `${ok ? '✓ ' : ''}${text}`;
      st.className = `status ${ok ? 'ok' : 'warn'}`;
    }
    ctx.voice.speak(text);
  };

  function finishIfDone(): void {
    if (!done.vertices || !done.edges || !done.hub) return;
    const box = $('#unplugged', host);
    box.hidden = false;
    ctx.voice.speak(`${T.done} ${spec.unplugged}`);
    $<HTMLButtonElement>('#gcNext', host).focus();
  }

  (['vertices', 'edges'] as const).forEach((key) => {
    const form = $<HTMLFormElement>(`#q-${key}`, host);
    form.onsubmit = (e) => {
      e.preventDefault();
      const n = Number(form.querySelector('select')?.value);
      const ok = n === answers[key];
      if (ok) {
        done[key] = true;
        form
          .querySelectorAll<HTMLButtonElement | HTMLSelectElement>('button, select')
          .forEach((el) => (el.disabled = true));
        const text = key === 'vertices' ? `${n} vértices.` : `${n} arestas.`;
        say(form, `${T.right} ${text}`, true);
      } else say(form, T.wrong, false);
      finishIfDone();
    };
  });

  const hubBox = $('#q-hub', host);
  hubBox.querySelectorAll<HTMLButtonElement>('[data-hub]').forEach((b) => {
    b.onclick = () => {
      if (done.hub) return;
      const id = b.dataset.hub ?? '';
      if (id === hub) {
        done.hub = true;
        hubBox.querySelectorAll<HTMLButtonElement>('[data-hub]').forEach((x) => (x.disabled = x !== b));
        b.setAttribute('aria-pressed', 'true');
        say(hubBox, `${T.right} ${label(hub)} tem ${degree(g, hub)} ligações.`, true);
      } else say(hubBox, `${label(id)} tem ${degree(g, id)} ligações. ${T.wrong}`, false);
      finishIfDone();
    };
  });

  $('#gcPrint', host).onclick = () => window.print();
  $('#gcNext', host).onclick = () => ctx.onDone();
}
