import { Voice } from './a11y/voice';
import type { Level } from './content/types';
import { getEngine, type PuzzleResult } from './engines';
import { MINIGAME_STEP_TITLE, STEP_TITLES } from './i18n/pt-BR';
import { mountMinigame } from './minigames';
import { renderFinal } from './screens/final';
import { renderStory } from './screens/story';
import { $ } from './ui/dom';

type Screen = 'story' | 'puzzle' | 'timeline' | 'final';
const SCREENS: Screen[] = ['story', 'puzzle', 'timeline', 'final'];

/**
 * Casca do jogo: cabeçalho, etapas e a troca de telas de uma fase.
 * Fluxo de cada fase: história → puzzle (motor) → minijogo → reflexão.
 */
export function startApp(root: HTMLElement, levels: Level[]): void {
  const voice = new Voice();
  let levelIndex = 0;
  let result: PuzzleResult | null = null;

  root.innerHTML = `
    <div class="wrap">
      <header class="top">
        <div class="brand"><b>Memórias do Potiguar</b><span class="tag">Protótipo</span></div>
        <nav aria-label="Etapas da fase"><ol class="steps" id="steps"></ol></nav>
        <button class="voice" id="voice" type="button" aria-pressed="false">Voz: desligada</button>
      </header>
      <main id="screen"></main>
      <footer>
        Datas históricas conforme fontes citadas em cada fase; o conteúdo deve ser revisado por professor ou historiador.
        Códigos da BNCC a conferir antes da publicação. Código MIT; conteúdo CC BY-SA 4.0.
      </footer>
    </div>`;

  const screen = $('#screen', root);
  const voiceButton = $('#voice', root);
  voiceButton.onclick = () => {
    const on = voice.toggle();
    voiceButton.setAttribute('aria-pressed', String(on));
    voiceButton.textContent = `Voz: ${on ? 'ligada' : 'desligada'}`;
    if (on) voice.speak('Voz ligada.');
  };

  const level = (): Level => levels[levelIndex] as Level;

  function enter(name: Screen): void {
    const current = SCREENS.indexOf(name);
    const titles = [STEP_TITLES[0], STEP_TITLES[1], MINIGAME_STEP_TITLE[level().minigame.type], STEP_TITLES[3]];
    $('#steps', root).innerHTML = titles.map(
      (title, i) => `<li class="${i < current ? 'done' : ''}" ${i === current ? 'aria-current="step"' : ''}>${title}</li>`,
    ).join('');
    getEngine(level().engine).unmount();
    screen.innerHTML = '';
    window.scrollTo({ top: 0 });
  }
  const focusHeading = () => screen.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });

  function showStory(): void {
    enter('story');
    renderStory(screen, level(), { voice, onStart: showPuzzle });
    focusHeading();
  }

  function showPuzzle(): void {
    enter('puzzle');
    getEngine(level().engine).mount(screen, level(), {
      voice,
      onComplete: (r) => {
        result = r;
        showTimeline();
      },
    });
    focusHeading();
  }

  function showTimeline(): void {
    enter('timeline');
    mountMinigame(screen, level().minigame, { voice, onDone: showFinal });
    focusHeading();
  }

  function showFinal(): void {
    if (!result) return showStory();
    enter('final');
    const hasNext = levelIndex + 1 < levels.length;
    renderFinal(screen, {
      level: level(),
      result,
      engine: getEngine(level().engine),
      voice,
      onAgain: showStory,
      onNext: hasNext
        ? () => {
            levelIndex++;
            result = null;
            showStory();
          }
        : null,
    });
    focusHeading();
  }

  showStory();
}
