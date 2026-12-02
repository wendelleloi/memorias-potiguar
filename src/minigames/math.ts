import type { MathMinigame } from '../content/types';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

/** Minijogo de contas: o aluno digita o resultado e confere cada conta. Sem nota, tentativas ilimitadas. */
export function mountMath(host: HTMLElement, spec: MathMinigame, ctx: MinigameContext): void {
  const solved = spec.questions.map(() => false);

  host.innerHTML = `
    <section class="card panel" aria-labelledby="t-math">
      <h2 id="t-math" tabindex="-1">Contas do carregamento</h2>
      <p>${esc(spec.instruction)}</p>
      <ol class="math" id="math">
        ${spec.questions
          .map(
            (q, i) => `
          <li id="q${i}">
            <p>${esc(q.text)}</p>
            <form class="row" data-i="${i}" novalidate>
              <label class="sr-only" for="a${i}">Resposta da conta ${i + 1}</label>
              <input id="a${i}" type="text" inputmode="numeric" autocomplete="off" pattern="[0-9]*" size="5" />
              <span>${esc(q.unit)}</span>
              <button class="btn" type="submit">Conferir</button>
            </form>
            <p class="mark" id="m${i}" role="status" aria-live="polite"></p>
          </li>`,
          )
          .join('')}
      </ol>
      <p class="status" id="mathMsg" role="status" aria-live="polite"></p>
      <div class="row"><button class="btn go" id="mathNext" type="button" hidden>Continuar</button></div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  host.querySelectorAll<HTMLFormElement>('#math form').forEach((form) => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const i = Number(form.dataset.i);
      const q = spec.questions[i];
      if (!q) return;
      const input = $<HTMLInputElement>(`#a${i}`, host);
      const mark = $(`#m${i}`, host);
      const li = $(`#q${i}`, host);
      const value = input.value.trim();
      if (!/^\d+$/.test(value)) {
        mark.textContent = 'Digite só números.';
        ctx.voice.speak(mark.textContent);
        return;
      }
      const right = Number(value) === q.answer;
      li.className = right ? 'ok' : 'no';
      mark.textContent = right ? `✓ Isso! ${q.explanation}` : `✗ Ainda não. ${q.hint}`;
      ctx.voice.speak(mark.textContent);
      if (!right) return;
      solved[i] = true;
      input.readOnly = true;
      $<HTMLButtonElement>('button', form).disabled = true;
      if (solved.every(Boolean)) {
        $('#mathMsg', host).textContent = 'Carregamento fechado! Todas as contas estão certas.';
        const next = $<HTMLButtonElement>('#mathNext', host);
        next.hidden = false;
        next.focus();
      } else {
        const nextOpen = solved.indexOf(false);
        $<HTMLInputElement>(`#a${nextOpen}`, host).focus();
      }
    };
  });
  $('#mathNext', host).onclick = () => ctx.onDone();
}
