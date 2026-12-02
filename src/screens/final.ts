import type { Voice } from '../a11y/voice';
import type { Level } from '../content/types';
import type { PuzzleEngine, PuzzleResult } from '../engines/types';
import { albumArt } from '../ui/art';
import { $, esc } from '../ui/dom';
import { photoFigure } from '../ui/photo';

const HINT_NAMES = ['nenhuma', 'ideia', 'ideia e mapa', 'ideia, mapa e solução'];

interface FinalContext {
  level: Level;
  result: PuzzleResult;
  engine: PuzzleEngine;
  voice: Voice;
  onAgain(): void;
  onMap(): void;
  onAlbum(): void;
  /** null quando não há próxima fase. */
  onNext: (() => void) | null;
}

/** Reflexão, habilidades conquistadas (em vez de nota), cartão do álbum e painel do professor. */
export function renderFinal(host: HTMLElement, ctx: FinalContext): void {
  const { level, result, engine } = ctx;
  const exp = level.reflection.experiment && engine.experiment ? engine.experiment : null;
  const skills = [...level.skills.map((s) => s.label), ...level.interdisciplinary.map((a) => `${a}: atividade da fase`)];
  const mm = Math.floor(result.seconds / 60);
  const ss = result.seconds % 60;

  host.innerHTML = `
    <section class="final" aria-labelledby="t-final">
      <article class="card album">
        ${level.photo ? photoFigure(level.photo) : albumArt(level.album.art)}
        <div class="cap">
          <span class="tag" style="justify-self:start">Cartão do álbum</span>
          <h3>${esc(level.album.title)}</h3>
          <p>${esc(level.album.text)}</p>
        </div>
      </article>
      <div class="panel">
        <h2 id="t-final" tabindex="-1">Habilidades conquistadas</h2>
        <ul class="skills">${skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <div class="card panel">
          <h3>${esc(level.reflection.question)}</h3>
          ${
            exp
              ? `<p>Antes de responder, faça um teste com a sua própria solução.</p>
                 <div class="row"><button class="btn" id="exp" type="button">${esc(exp.buttonLabel(level))}</button></div>
                 <div class="board" id="expBoard" hidden><div id="expSvg"></div><p class="status" id="expTxt" role="status" aria-live="polite"></p></div>`
              : ''
          }
          <p class="muted">${esc(level.reflection.prompt)}</p>
        </div>
        <details>
          <summary>Para o professor</summary>
          <dl>
            <dt>Execuções</dt><dd>${result.attempts}</dd>
            <dt>Execuções com erro</dt><dd>${result.errors}</dd>
            <dt>Dicas abertas</dt><dd>${HINT_NAMES[result.hintLevel]}</dd>
            <dt>Copiou a solução</dt><dd>${result.usedSolution ? 'sim' : 'não'}</dd>
            ${result.minBlocks > 0 ? `<dt>Blocos usados</dt><dd>${result.blocksUsed ?? result.program.length} (mínimo ${result.minBlocks})</dd>` : ''}
            <dt>Tempo no puzzle</dt><dd>${mm} min ${ss} s</dd>
          </dl>
          <div style="margin-top:12px">
            <b>Rubrica</b><ul>${level.assessment.rubric.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
            <b>Para debater</b><ul>${level.assessment.discussion.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
          </div>
        </details>
        <div class="row">
          <button class="btn alt" id="again" type="button">Jogar de novo</button>
          <button class="btn alt" id="toMap" type="button">Ver no mapa</button>
          <button class="btn ${ctx.onNext ? 'alt' : 'go'}" id="toAlbum" type="button">Álbum e trajeto</button>
          ${ctx.onNext ? '<button class="btn go" id="next" type="button">Próxima fase</button>' : ''}
        </div>
      </div>
    </section>`;

  if (exp) {
    const button = $<HTMLButtonElement>('#exp', host);
    button.onclick = async () => {
      button.disabled = true;
      $('#expBoard', host).hidden = false;
      $('#expTxt', host).textContent = 'Executando…';
      const text = await exp.run($('#expSvg', host), level, result);
      $('#expTxt', host).textContent = text;
      ctx.voice.speak(text);
      button.disabled = false;
    };
  }
  $('#again', host).onclick = ctx.onAgain;
  $('#toMap', host).onclick = ctx.onMap;
  $('#toAlbum', host).onclick = ctx.onAlbum;
  if (ctx.onNext) $('#next', host).onclick = ctx.onNext;
}
