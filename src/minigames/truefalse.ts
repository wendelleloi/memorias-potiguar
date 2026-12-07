import type { TrueFalseMinigame } from '../content/types';
import { AVATARS, bubbleIcon } from '../ui/art';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

const SPEAKER_ICON =
  '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7.5h3.5L11 4v12l-4.5-3.5H3z" fill="currentColor"/><path d="M14 7a4.5 4.5 0 0 1 0 6M16.2 4.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

/** Minijogo "verdadeiro ou falso": uma frase por vez, em letra grande, com explicação e barra de progresso. */
export function mountTrueFalse(host: HTMLElement, spec: TrueFalseMinigame, ctx: MinigameContext): void {
  const total = spec.statements.length;
  let index = 0;
  let choice: boolean | null = null;
  let right = false;

  const title = spec.title ?? 'Verdadeiro ou falso';
  const speaker = spec.who ?? 'Caju';
  const avatar = spec.avatar ? AVATARS[spec.avatar]() : bubbleIcon();

  function render(focusSelector?: string): void {
    const st = spec.statements[index]!;
    const isLast = index === total - 1;

    const segments = spec.statements
      .map((_, i) => `<span class="quiz-seg${i <= index ? ' filled' : ''}"></span>`)
      .join('');

    const trueCls = choice === true ? (right ? 'quiz-opt ok' : 'quiz-opt no') : 'quiz-opt';
    const falseCls = choice === false ? (right ? 'quiz-opt ok' : 'quiz-opt no') : 'quiz-opt';

    const feedback =
      choice !== null
        ? `
      <div class="quiz-feedback ${right ? 'ok' : 'no'}" role="status" aria-live="polite">
        <span class="face">${avatar}</span>
        <div>
          <b>${esc(speaker)}</b>
          <p>${right ? `Isso! ${esc(st.explanation)}` : 'Ainda não. Pense com calma e tente a outra opção.'}</p>
        </div>
      </div>`
        : '';

    const nextRow = right
      ? `<div class="quiz-next"><button class="btn sun" id="quizNext" type="button">${isLast ? 'Continuar' : 'Próxima pergunta'}</button></div>`
      : '';

    host.innerHTML = `
      <section class="quiz" aria-labelledby="t-tf">
        <div class="quiz-top">
          <h2 id="t-tf" class="quiz-kick" tabindex="-1">${esc(title)}</h2>
          <div class="quiz-bar" role="progressbar" aria-label="Progresso do quiz" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${index + 1}">
            ${segments}
            <span class="sr-only">Pergunta ${index + 1} de ${total}</span>
          </div>
        </div>
        <article class="card quiz-card">
          <blockquote class="quiz-quote">“${esc(st.text)}”</blockquote>
          <div class="quiz-actions">
            <button type="button" id="optTrue" class="${trueCls}" aria-pressed="${choice === true}" ${right ? 'disabled' : ''}>
              Verdadeiro${choice === true && right ? ' ✓' : ''}
            </button>
            <button type="button" id="optFalse" class="${falseCls}" aria-pressed="${choice === false}" ${right ? 'disabled' : ''}>
              Falso${choice === false && right ? ' ✓' : ''}
            </button>
            <button type="button" id="optListen" class="btn alt sm quiz-listen">
              ${SPEAKER_ICON}<span>Ouvir</span>
            </button>
          </div>
        </article>
        ${feedback}
        ${nextRow}
        <p class="muted">Fonte: ${esc(spec.source)}</p>
      </section>`;

    const choose = (val: boolean) => {
      choice = val;
      right = val === st.answer;
      const spoken = right ? `Isso! ${st.explanation}` : 'Ainda não. Pense com calma e tente a outra opção.';
      render(right ? '#quizNext' : val ? '#optTrue' : '#optFalse');
      ctx.voice.speak(spoken);
    };

    $('#optTrue', host).onclick = () => choose(true);
    $('#optFalse', host).onclick = () => choose(false);
    $('#optListen', host).onclick = () => ctx.voice.speak(st.text, true);

    const nextBtn = host.querySelector<HTMLButtonElement>('#quizNext');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (isLast) {
          ctx.onDone();
          return;
        }
        index++;
        choice = null;
        right = false;
        render('#t-tf');
        ctx.voice.speak(spec.statements[index]!.text);
      };
    }

    if (focusSelector) {
      host.querySelector<HTMLElement>(focusSelector)?.focus();
    }
  }

  render();
}
