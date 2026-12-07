import type { Voice } from '../a11y/voice';
import type { Level } from '../content/types';
import { AVATARS, bubbleIcon, heroCaju } from '../ui/art';
import { $, esc } from '../ui/dom';
import { photoFigure } from '../ui/photo';

const SPEAKER_ICON =
  '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 7.5h3.5L11 4v12l-4.5-3.5H3z" fill="currentColor"/><path d="M14 7a4.5 4.5 0 0 1 0 6M16.2 4.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function renderStory(host: HTMLElement, level: Level, ctx: { voice: Voice; onStart(): void }): void {
  const dialogue = level.story.dialogue;
  const dialogueHtml = dialogue
    ? `<div class="say"><span class="face">${AVATARS[dialogue.avatar]()}</span><div><b>${esc(dialogue.who)}</b><p>${esc(dialogue.text)}</p></div></div>`
    : '';

  const asideHtml = level.photo
    ? `<aside class="story-aside">
        <div class="story-media">
          ${photoFigure(level.photo)}
          <span class="story-caju" aria-hidden="true">${bubbleIcon()}</span>
        </div>
        <div class="place"><p>${esc(level.story.place)}</p></div>
      </aside>`
    : heroCaju();

  host.innerHTML = `
    <section class="card story${level.photo ? ' has-photo' : ''}" aria-labelledby="t-story">
      <div class="txt">
        <span class="kick">Fase ${level.order} · ${esc(level.city)}</span>
        <h2 id="t-story" tabindex="-1">${esc(level.title)}</h2>
        <div class="intro">${level.story.intro.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        ${dialogueHtml}
        ${!level.photo ? `<div class="place"><p>${esc(level.story.place)}</p></div>` : ''}
        <div class="row">
          <button class="btn go" id="start" type="button">Começar a missão</button>
          <button class="btn alt btn-icon" id="listen" type="button">${SPEAKER_ICON}<span>Ouvir a história</span></button>
        </div>
      </div>
      ${asideHtml}
    </section>`;
  $('#start', host).onclick = ctx.onStart;
  $('#listen', host).onclick = () =>
    ctx.voice.speak(
      [...level.story.intro, ...(dialogue ? [`${dialogue.who} diz: ${dialogue.text}`] : []), level.story.place].join(' '),
      true,
    );
}
