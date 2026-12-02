import type { MathMinigame } from '../content/types';
import { mathMsg } from '../i18n/pt-BR';
import { bubbleIcon } from '../ui/art';
import { $, esc } from '../ui/dom';
import type { MinigameContext } from './types';

const BAG_W = 52;
const BAG_H = 58;
const LABEL_W = 26;

/** Desenho em grupos: uma linha por grupo, um saco por item. Os números das linhas aparecem depois do 1º acerto. */
function groupsFigure(spec: MathMinigame, groups: number): string {
  const W = LABEL_W + spec.groupSize * BAG_W;
  const H = groups * BAG_H;
  let bags = '';
  for (let r = 0; r < groups; r++) {
    bags += `<text class="row-n" x="${LABEL_W - 8}" y="${r * BAG_H + BAG_H / 2 + 6}" text-anchor="end">${r + 1}</text>`;
    for (let c = 0; c < spec.groupSize; c++) {
      const x = LABEL_W + c * BAG_W + 2;
      const y = r * BAG_H + 4;
      bags += `<path d="M${x + 8} ${y + 10} Q${x + 24} ${y} ${x + 40} ${y + 10} L${x + 45} ${y + 46} H${x + 3}Z" fill="#F5EFE0" stroke="#8A5A33" stroke-width="4" stroke-linejoin="round"/>`;
    }
  }
  const label = `${spec.total} ${spec.itemName} em ${groups} linhas, com ${spec.groupSize} em cada linha.`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${bags}</svg>`;
}

/**
 * Minijogo de matemática: divide o total em grupos (desenho + teclado numérico) e confere com a multiplicação.
 * Sem nota e com tentativas ilimitadas.
 */
export function mountMath(host: HTMLElement, spec: MathMinigame, ctx: MinigameContext): void {
  const groups = spec.total / spec.groupSize;
  let stage: 'divide' | 'multiply' | 'done' = 'divide';

  host.innerHTML = `
    <section class="card math" aria-labelledby="t-math">
      <div class="math-left">
        <span class="kick">Minijogo · Matemática</span>
        <h2 id="t-math" tabindex="-1">${esc(spec.instruction)}</h2>
        <figure class="math-fig" id="fig">
          ${groupsFigure(spec, groups)}
          <figcaption>${esc(mathMsg.caption(spec.groupName, spec.groupSize, spec.itemName))}</figcaption>
        </figure>
      </div>
      <div class="math-right">
        <div class="eq">
          <label id="eqL" for="ans">${spec.total} ÷ ${spec.groupSize} =</label>
          <input id="ans" class="ans" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" />
        </div>
        <div class="keys" id="keys" role="group" aria-label="${esc(mathMsg.keypad)}"></div>
        <div class="row">
          <button class="btn" id="chk" type="button">${esc(mathMsg.check)}</button>
          <button class="btn go" id="next" type="button" hidden>Continuar</button>
        </div>
        <div class="bubble" id="bubble"><span>${bubbleIcon()}</span><p id="bm" role="status" aria-live="polite"></p></div>
        <p class="muted">Fonte: ${esc(spec.source)}</p>
      </div>
    </section>`;

  const ans = $<HTMLInputElement>('#ans', host);
  const eqL = $('#eqL', host);
  const bubble = $('#bubble', host);
  const keys = $('#keys', host);

  const say = (text: string, mood?: 'good' | 'warn') => {
    $('#bm', host).textContent = text;
    bubble.className = 'bubble' + (mood ? ` ${mood}` : '');
    ctx.voice.speak(text);
  };

  const press = (label: string, aria: string, onClick: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key';
    b.textContent = label;
    b.setAttribute('aria-label', aria);
    b.onclick = () => {
      onClick();
      ans.focus();
    };
    keys.append(b);
  };
  for (const d of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']) {
    press(d, d, () => {
      if (stage !== 'done' && ans.value.length < 3) ans.value += d;
    });
  }
  press('⌫', mathMsg.erase, () => {
    if (stage !== 'done') ans.value = ans.value.slice(0, -1);
  });

  ans.oninput = () => {
    ans.value = ans.value.replace(/\D/g, '');
  };
  ans.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    // Sem isto, o Enter também "aperta" o botão Continuar que recebe o foco em check().
    e.preventDefault();
    check();
  };

  function check(): void {
    if (stage === 'done') return;
    if (ans.value === '') return say(mathMsg.needNumber, 'warn');
    const value = Number(ans.value);
    if (stage === 'divide') {
      if (value !== groups) return say(mathMsg.wrongDivide, 'warn');
      stage = 'multiply';
      $('#fig', host).classList.add('numbered');
      eqL.textContent = `${groups} × ${spec.groupSize} =`;
      ans.value = '';
      say(mathMsg.closeTheBill(groups, spec.groupNamePlural, spec.groupSize, spec.itemName), 'good');
      return;
    }
    if (value !== spec.total) return say(mathMsg.wrongMultiply, 'warn');
    stage = 'done';
    ans.readOnly = true;
    keys.querySelectorAll('button').forEach((b) => (b.disabled = true));
    $('#chk', host).hidden = true;
    $('#next', host).hidden = false;
    say(mathMsg.done(groups, spec.groupSize, spec.total), 'good');
    $<HTMLButtonElement>('#next', host).focus();
  }

  $('#chk', host).onclick = check;
  $('#next', host).onclick = () => ctx.onDone();
  say(mathMsg.hello);
}
