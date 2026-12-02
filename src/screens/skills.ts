import type { SkillEntry } from '../core';
import { menuText, skillsText } from '../i18n/pt-BR';
import { $, esc } from '../ui/dom';

/** Todas as habilidades do jogo: conquistadas e a conquistar, em texto. Sem nota nem pontos. */
export function renderSkills(host: HTMLElement, entries: SkillEntry[], ctx: { onMap(): void; onBack(): void }): void {
  const won = entries.filter((e) => e.conquered).length;
  const items = entries
    .map(
      (e) => `
      <li class="skill ${e.conquered ? 'won' : 'todo'}">
        <span class="ic" aria-hidden="true">${e.conquered ? '⭐' : '○'}</span>
        <div>
          <p class="state"><b>${esc(e.conquered ? skillsText.conquered : skillsText.todo)}</b></p>
          <h3>${esc(e.label)}</h3>
          <p class="muted">${esc(skillsText.phase(e.order, e.city))} · ${esc(e.title)}</p>
          <p class="muted">${esc(e.code)}${e.verify ? ` (${esc(skillsText.verify)})` : ''}${
            e.interdisciplinary.length ? ` · ${esc(skillsText.also)}: ${esc(e.interdisciplinary.join(', '))}` : ''
          }</p>
        </div>
      </li>`,
    )
    .join('');
  host.innerHTML = `
    <section class="card skills-page" aria-labelledby="t-skills">
      <h2 id="t-skills" tabindex="-1">${esc(skillsText.title)}</h2>
      <p>${esc(skillsText.intro)}</p>
      <p class="summary" role="status">${esc(skillsText.summary(won, entries.length))}</p>
      <ul class="skill-list">${items}</ul>
      <div class="row">
        <button class="btn go" id="toMap" type="button">${esc(skillsText.toMap)}</button>
        <button class="btn alt" id="back" type="button">${esc(menuText.back)}</button>
      </div>
    </section>`;
  $('#toMap', host).onclick = ctx.onMap;
  $('#back', host).onclick = ctx.onBack;
}
