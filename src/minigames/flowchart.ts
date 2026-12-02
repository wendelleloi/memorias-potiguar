import type { FlowchartMinigame } from '../content/types';
import { inOrder, wrongPositions } from '../core';
import { flowText as T } from '../i18n/pt-BR';
import { $, esc } from '../ui/dom';
import { mountOrderList } from '../ui/order-list';
import type { MinigameContext } from './types';

/**
 * Minijogo "monte o fluxograma": etapas embaralhadas entre Início e Fim. O aluno usa Subir e Descer e confere.
 * Uma etapa pode ser uma pergunta (losango), com a saída "não" escrita. Sem tempo e sem contar erros.
 */
export function mountFlowchart(host: HTMLElement, spec: FlowchartMinigame, ctx: MinigameContext): void {
  host.innerHTML = `
    <section class="card panel fc" aria-labelledby="t-fc">
      <h2 id="t-fc" tabindex="-1">${esc(T.title)}</h2>
      <p>${esc(spec.instruction)}</p>
      <div class="fc-chart">
        <p class="fc-end"><b>${esc(T.start)}:</b> ${esc(spec.start)}</p>
        <ol class="ord-list fc-steps" id="fcSteps" aria-label="Etapas do fluxograma, em ordem"></ol>
        <p class="fc-end"><b>${esc(T.end)}:</b> ${esc(spec.end)}</p>
      </div>
      <div class="row"><button class="btn go" id="fcCheck" type="button">${esc(T.check)}</button></div>
      <p class="status" id="fcMsg" role="status" aria-live="polite"></p>
      <div class="row">
        <button class="btn alt" id="fcPrint" type="button">${esc(T.print)}</button>
        <button class="btn go" id="fcNext" type="button" hidden>${esc(T.next)}</button>
      </div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  const texts = spec.steps.map((s) => s.text);
  const list = mountOrderList($('#fcSteps', host), {
    texts,
    order: spec.shuffle,
    content: (i) => {
      const s = spec.steps[i];
      if (!s?.decision) return `<span class="fc-box">${esc(s?.text ?? '')}</span>`;
      return `<span class="fc-box fc-dec"><span>${esc(s.text)}</span></span>
        <small class="fc-branch">Sim: siga para baixo. ${esc(s.decision.no)}</small>`;
    },
    onMove: (text, pos) => ctx.voice.speak(T.moved(text, pos)),
  });

  const msg = $('#fcMsg', host);
  const say = (t: string, ok: boolean) => {
    msg.textContent = `${ok ? '✓ ' : ''}${t}`;
    msg.className = `status ${ok ? 'ok' : 'warn'}`;
    ctx.voice.speak(t);
  };

  $('#fcCheck', host).onclick = () => {
    const order = list.order();
    if (!inOrder(order)) {
      const wrong = wrongPositions(order);
      list.mark(wrong);
      return say(T.wrong(wrong.length), false);
    }
    list.lock();
    $('#fcCheck', host).hidden = true;
    say(T.done, true);
    const next = $<HTMLButtonElement>('#fcNext', host);
    next.hidden = false;
    next.focus();
  };
  $('#fcPrint', host).onclick = () => window.print();
  $('#fcNext', host).onclick = () => ctx.onDone();
}
