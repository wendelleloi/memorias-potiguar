import type { Voice } from '../a11y/voice';
import type { Level } from '../content/types';
import { AVATARS, heroCaju } from '../ui/art';
import { $, esc } from '../ui/dom';
import { photoFigure } from '../ui/photo';

export function renderStory(host: HTMLElement, level: Level, ctx: { voice: Voice; onStart(): void }): void {
  const dialogue = level.story.dialogue;
  host.innerHTML = `
    <section class="card story" aria-labelledby="t-story">
      <div class="txt">
        <span class="kick">Fase ${level.order} · ${esc(level.city)}</span>
        <h2 id="t-story" tabindex="-1">${esc(level.title)}</h2>
        <div class="intro">${level.story.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        ${dialogue ? `<div class="say"><span class="face">${AVATARS[dialogue.avatar]()}</span><div><b>${esc(dialogue.who)}</b><p>${esc(dialogue.text)}</p></div></div>` : ''}
        <div class="place">${level.photo ? photoFigure(level.photo) : ''}<p>${esc(level.story.place)}</p></div>
        <div class="row">
          <button class="btn go" id="start" type="button">Começar a missão</button>
          <button class="btn alt" id="listen" type="button">Ouvir a história</button>
        </div>
      </div>
      ${heroCaju()}
    </section>`;
  $('#start', host).onclick = ctx.onStart;
  $('#listen', host).onclick = () =>
    ctx.voice.speak(
      [...level.story.intro, ...(dialogue ? [`${dialogue.who} diz: ${dialogue.text}`] : []), level.story.place].join(' '),
      true,
    );
}
