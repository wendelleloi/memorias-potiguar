import type { TimelineMinigame } from '../content/types';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

/** Minijogo "linha do tempo": ordenar acontecimentos pelo ano. Sem pontuação, tentativas ilimitadas. */
export function mountTimeline(host: HTMLElement, spec: TimelineMinigame, ctx: MinigameContext): void {
  let order = spec.shuffle.slice();
  let checked = false;
  let solved = false;

  host.innerHTML = `
    <section class="card panel" aria-labelledby="t-tl">
      <h2 id="t-tl" tabindex="-1">Linha do tempo</h2>
      <p>${esc(spec.instruction)}</p>
      <ol class="tl" id="tl"></ol>
      <p class="status" id="tlMsg" role="status" aria-live="polite"></p>
      <div class="row">
        <button class="btn" id="tlCheck" type="button">Conferir ordem</button>
        <button class="btn go" id="tlNext" type="button" hidden>Continuar</button>
      </div>
      <p class="muted">Fonte: ${esc(spec.source)}</p>
    </section>`;

  const list = $('#tl', host);
  const message = $('#tlMsg', host);

  function render(focus?: { pos: number; dir: -1 | 1 }): void {
    list.innerHTML = '';
    order.forEach((idx, pos) => {
      const e = spec.events[idx];
      if (!e) return;
      const li = document.createElement('li');
      if (checked) li.className = idx === pos ? 'ok' : 'no';
      const note = solved
        ? `<span class="mark">${esc(e.date)}</span>`
        : checked
          ? `<span class="mark">${idx === pos ? '✓ No lugar certo' : '✗ Ainda não'}</span>`
          : '';
      li.innerHTML = `<span class="yr">${e.year}</span><div><span>${esc(e.text)}</span>${note}</div>`;
      const mv = document.createElement('div');
      mv.className = 'mv';
      (
        [
          ['↑', -1, 'para cima'],
          ['↓', 1, 'para baixo'],
        ] as const
      ).forEach(([symbol, d, label]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = symbol;
        b.setAttribute('aria-label', `Mover ${label}: ${e.text}`);
        b.disabled = solved || pos + d < 0 || pos + d >= order.length;
        b.onclick = () => {
          const other = order[pos + d] as number;
          order[pos + d] = idx;
          order[pos] = other;
          checked = false;
          message.textContent = '';
          render({ pos: pos + d, dir: d });
        };
        mv.append(b);
      });
      li.append(mv);
      list.append(li);
    });
    // Mantém o foco no botão que o aluno usou (importante para quem navega por teclado).
    if (focus) {
      const li = list.children[focus.pos];
      const btns = li ? [...li.querySelectorAll<HTMLButtonElement>('.mv button')] : [];
      (btns.find((b) => !b.disabled && b.textContent === (focus.dir === -1 ? '↑' : '↓')) ?? btns.find((b) => !b.disabled))?.focus();
    }
  }

  $('#tlCheck', host).onclick = () => {
    checked = true;
    const right = order.filter((idx, pos) => idx === pos).length;
    solved = right === order.length;
    message.textContent = solved
      ? 'Isso! Os acontecimentos estão na ordem certa.'
      : `${right} de ${order.length} acontecimentos estão no lugar certo. Pode mexer e conferir de novo.`;
    $('#tlNext', host).hidden = !solved;
    $('#tlCheck', host).hidden = solved;
    render();
    ctx.voice.speak(message.textContent);
  };
  $('#tlNext', host).onclick = () => ctx.onDone();

  render();
}
