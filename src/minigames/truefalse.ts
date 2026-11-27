import type { TrueFalseMinigame } from '../content/types';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

/** Minijogo "verdadeiro ou falso": verificar afirmações históricas. Sem nota, tentativas ilimitadas. */
export function mountTrueFalse(host: HTMLElement, spec: TrueFalseMinigame, ctx: MinigameContext): void {
  const answers: (boolean | null)[] = spec.statements.map(() => null);
  let checked = false;
  let solved = false;

  host.innerHTML = `
    <section class="card panel" aria-labelledby="t-tf">
      <h2 id="t-tf" tabindex="-1">Verdadeiro ou falso</h2>
      <p>${esc(spec.instruction)}</p>
      <ol class="tf" id="tf"></ol>
      <p class="status" id="tfMsg" role="status" aria-live="polite"></p>
      <div class="row">
        <button class="btn" id="tfCheck" type="button">Conferir respostas</button>
        <button class="btn go" id="tfNext" type="button" hidden>Continuar</button>
      </div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  const list = $('#tf', host);
  const message = $('#tfMsg', host);

  function render(focus?: { idx: number; val: boolean }): void {
    list.innerHTML = '';
    spec.statements.forEach((st, idx) => {
      const choice = answers[idx];
      const right = choice === st.answer;
      const li = document.createElement('li');
      if (checked && choice !== null) li.className = right ? 'ok' : 'no';

      const note =
        checked && choice !== null
          ? right
            ? `<span class="mark">✓ Correto! ${esc(st.explanation)}</span>`
            : `<span class="mark">✗ Ainda não. Pense de novo e tente outra opção.</span>`
          : '';

      li.innerHTML = `<div class="tf-txt"><span>${esc(st.text)}</span>${note}</div>`;

      const btns = document.createElement('div');
      btns.className = 'tf-btns';
      (
        [
          [true, 'Verdadeiro'],
          [false, 'Falso'],
        ] as const
      ).forEach(([val, label]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'tf-opt' + (choice === val ? ' sel' : '');
        b.textContent = label;
        b.setAttribute('aria-pressed', String(choice === val));
        b.setAttribute('aria-label', `${label}: ${st.text}`);
        b.disabled = solved;
        b.onclick = () => {
          answers[idx] = val;
          checked = false;
          message.textContent = '';
          render({ idx, val });
        };
        btns.append(b);
      });

      li.append(btns);
      list.append(li);
    });

    if (focus) {
      const li = list.children[focus.idx];
      const target = li?.querySelectorAll<HTMLButtonElement>('.tf-opt')[focus.val ? 0 : 1];
      target?.focus();
    }
  }

  $('#tfCheck', host).onclick = () => {
    if (answers.some((a) => a === null)) {
      message.textContent = 'Responda todas as afirmações antes de conferir.';
      ctx.voice.speak(message.textContent);
      return;
    }
    checked = true;
    const rightCount = spec.statements.filter((st, i) => answers[i] === st.answer).length;
    solved = rightCount === spec.statements.length;
    message.textContent = solved
      ? 'Isso! Você acertou todas as afirmações.'
      : `${rightCount} de ${spec.statements.length} respostas estão certas. Pode mudar e conferir de novo.`;
    $('#tfNext', host).hidden = !solved;
    $('#tfCheck', host).hidden = solved;
    render();
    ctx.voice.speak(message.textContent);
  };

  $('#tfNext', host).onclick = () => ctx.onDone();
  render();
}
