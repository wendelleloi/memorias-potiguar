import { Voice } from './a11y/voice';
import { photoCredits } from './content/credits';
import type { Level } from './content/types';
import { getEngine, type PuzzleResult } from './engines';
import { MINIGAME_STEP_TITLE, STEP_TITLES, menuText } from './i18n/pt-BR';
import { mountMinigame } from './minigames';
import { renderAlbum } from './screens/album';
import { renderCredits } from './screens/credits';
import { renderFinal } from './screens/final';
import { renderMap } from './screens/map';
import { renderMenu } from './screens/menu';
import { renderSkills } from './screens/skills';
import { renderStory } from './screens/story';
import { $, esc } from './ui/dom';
import { clearProgress, loadProgress, saveProgress } from './ui/storage';
import { journey, levelStatuses, markDone, skillEntries } from './core';

type Screen = 'story' | 'puzzle' | 'timeline' | 'final';
const SCREENS: Screen[] = ['story', 'puzzle', 'timeline', 'final'];
/** Etapas em que sair da fase perde o que o aluno fez: pedem confirmação antes de ir ao menu. */
const CONFIRM_LEAVE: Screen[] = ['puzzle', 'timeline'];

/**
 * Casca do jogo: cabeçalho, menu, mapa, habilidades, créditos e a troca de telas de uma fase.
 * Fluxo de cada fase: história → puzzle (motor) → minijogo → reflexão. O jogo abre no menu; Jogar abre o mapa do RN.
 */
export function startApp(root: HTMLElement, levels: Level[]): void {
  const voice = new Voice();
  let levelIndex = 0;
  let result: PuzzleResult | null = null;
  /** Etapa atual da fase, ou null no menu e nos créditos. */
  let current: Screen | null = null;
  /** Fases concluídas, guardadas só neste navegador. */
  let progress = loadProgress();

  root.innerHTML = `
    <div class="wrap">
      <header class="top">
        <div class="brand"><b>Memórias do Potiguar</b><span class="tag">Protótipo</span></div>
        <nav aria-label="Etapas da fase" id="stepsNav" hidden><ol class="steps" id="steps"></ol></nav>
        <div class="row">
          <button class="voice" id="toMenu" type="button" hidden>${esc(menuText.menu)}</button>
          <button class="voice" id="voice" type="button" aria-pressed="false">Voz: desligada</button>
        </div>
      </header>
      <div id="leave"></div>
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

  const stepsNav = $('#stepsNav', root);
  const menuButton = $('#toMenu', root);
  const leaveHost = $('#leave', root);

  /** Troca de tela: desmonta o motor, limpa a tela e a confirmação de saída. */
  function clear(): void {
    getEngine(level().engine).unmount();
    leaveHost.innerHTML = '';
    screen.innerHTML = '';
    window.scrollTo({ top: 0 });
  }

  function showMenu(): void {
    current = null;
    clear();
    stepsNav.hidden = true;
    menuButton.hidden = true;
    renderMenu(screen, {
      voice,
      onPlay: showMap,
      onSkills: showSkills,
      onAlbum: showAlbum,
      onCredits: showCredits,
      // `import.meta.env.DEV` é false no `npm run build`: o atalho não vai para a versão publicada.
      dev: import.meta.env.DEV
        ? {
            levels: levels.map((l) => ({ title: l.title, order: l.order })),
            onPick: (i) => {
              levelIndex = i;
              result = null;
              showStory();
            },
          }
        : undefined,
    });
    focusHeading();
  }

  /** Telas fora de uma fase: sem etapas no topo, com o botão Menu. */
  function outside(): void {
    current = null;
    clear();
    stepsNav.hidden = true;
    menuButton.hidden = false;
  }

  function showMap(): void {
    outside();
    renderMap(screen, levels, {
      voice,
      statuses: levelStatuses(levels, progress),
      onPick: (i) => {
        levelIndex = i;
        result = null;
        showStory();
      },
      onSkills: showSkills,
      onAlbum: showAlbum,
      onBack: showMenu,
      onReset: () => {
        clearProgress();
        progress = loadProgress();
        showMap();
      },
    });
    focusHeading();
  }

  function showSkills(): void {
    outside();
    renderSkills(screen, skillEntries(levels, progress), { onMap: showMap, onBack: showMenu });
    focusHeading();
  }

  /** Fechamento: trajeto como grafo e álbum com os cartões conquistados. */
  function showAlbum(): void {
    outside();
    renderAlbum(screen, { levels, journey: journey(levels, progress), onMap: showMap, onBack: showMenu });
    focusHeading();
  }

  function showCredits(): void {
    current = null;
    clear();
    stepsNav.hidden = true;
    menuButton.hidden = false;
    renderCredits(screen, photoCredits(levels), { onBack: showMenu });
    focusHeading();
  }

  /** No meio do puzzle ou do minijogo, pergunta na própria página antes de sair (sem caixa do navegador). */
  menuButton.onclick = () => {
    if (!current || !CONFIRM_LEAVE.includes(current)) return showMenu();
    leaveHost.innerHTML = `
      <section class="card leave" role="alertdialog" aria-labelledby="t-leave" aria-describedby="d-leave">
        <h2 id="t-leave">${esc(menuText.leaveTitle)}</h2>
        <p id="d-leave">${esc(menuText.leaveText)}</p>
        <div class="row">
          <button class="btn alt" id="leaveNo" type="button">${esc(menuText.leaveNo)}</button>
          <button class="btn go" id="leaveYes" type="button">${esc(menuText.leaveYes)}</button>
        </div>
      </section>`;
    voice.speak(`${menuText.leaveTitle} ${menuText.leaveText}`);
    $('#leaveYes', leaveHost).onclick = showMenu;
    const stay = () => {
      leaveHost.innerHTML = '';
      menuButton.focus();
    };
    $('#leaveNo', leaveHost).onclick = stay;
    $('.leave', leaveHost).addEventListener('keydown', (e) => {
      if (e.key === 'Escape') stay();
    });
    $<HTMLButtonElement>('#leaveNo', leaveHost).focus();
  };

  function enter(name: Screen): void {
    current = name;
    stepsNav.hidden = false;
    menuButton.hidden = false;
    const step = SCREENS.indexOf(name);
    const titles = [STEP_TITLES[0], STEP_TITLES[1], MINIGAME_STEP_TITLE[level().minigame.type], STEP_TITLES[3]];
    $('#steps', root).innerHTML = titles.map(
      (title, i) => `<li class="${i < step ? 'done' : ''}" ${i === step ? 'aria-current="step"' : ''}>${title}</li>`,
    ).join('');
    clear();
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
    // Chegar à reflexão conclui a fase: o mapa abre a próxima e a habilidade conta como conquistada.
    progress = markDone(progress, level().id);
    saveProgress(progress);
    const hasNext = levelIndex + 1 < levels.length;
    renderFinal(screen, {
      level: level(),
      result,
      engine: getEngine(level().engine),
      voice,
      onAgain: showStory,
      onMap: showMap,
      onAlbum: showAlbum,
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

  showMenu();
}
