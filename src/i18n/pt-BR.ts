/**
 * Textos de interface que professores podem querer ajustar. Mantenha frases curtas (leitura em voz alta).
 * Textos de cada fase ficam no level.json; aqui ficam só os textos comuns a todas.
 */
import type { Op, TrackBlockKind } from '../core';

export const BLOCKS: Record<Op, { label: string; short: string; cls: 'move' | 'turn' | 'act' }> = {
  forward: { label: 'Andar', short: 'Andar', cls: 'move' },
  turnLeft: { label: 'Virar à esquerda', short: 'Esquerda', cls: 'turn' },
  turnRight: { label: 'Virar à direita', short: 'Direita', cls: 'turn' },
  pickKey: { label: 'Pegar chave', short: 'Chave', cls: 'act' },
};

export const HINT_TITLES = {
  concept: 'Dica 1 · ideia',
  visual: 'Dica 2 · no mapa',
  solution: 'Dica 3 · solução comentada',
} as const;

export const STEP_TITLES = ['História', 'Puzzle', 'Atividade', 'Reflexão'] as const;

export const MINIGAME_STEP_TITLE = {
  timeline: 'Linha do tempo',
  truefalse: 'Verdadeiro ou falso',
  math: 'Matemática',
} as const;

/** Blocos do carrinho de sal (motor loop-track), com a categoria da paleta e a classe de cor. */
export const TRACK_BLOCKS_INFO: Record<
  TrackBlockKind,
  { label: string; category: 'move' | 'loop' | 'cond' | 'act'; cls: 'move' | 'loop' | 'cond' | 'act' }
> = {
  forward: { label: 'andar 1 tanque', category: 'move', cls: 'move' },
  repeat: { label: 'repita', category: 'loop', cls: 'loop' },
  ifSalt: { label: 'se houver sal, então', category: 'cond', cls: 'cond' },
  collect: { label: 'coletar', category: 'act', cls: 'act' },
};

export const TRACK_CATEGORIES = [
  { id: 'move', label: 'Movimento' },
  { id: 'loop', label: 'Repetição' },
  { id: 'cond', label: 'Condição' },
  { id: 'act', label: 'Ações' },
] as const;

/** Nome falado de um bloco do carrinho. */
export const trackBlockName = (cmd: { op: TrackBlockKind; times?: number }): string =>
  cmd.op === 'repeat' ? `repita ${cmd.times ?? 1} ${cmd.times === 1 ? 'vez' : 'vezes'}` : TRACK_BLOCKS_INFO[cmd.op].label;

export const trackMsg = {
  hello: 'Oi! Eu sou o Seu Salino. Monte o programa do carrinho e aperte Executar.',
  loading: 'Preparando os blocos…',
  loadError: 'Os blocos não carregaram. Recarregue a página.',
  empty: 'Me dê pelo menos um bloco. Encaixe embaixo de “ao começar”.',
  tooMany: (n: number, max: number) => `Seu programa tem ${n} blocos, e o limite é ${max}. Use o “repita” para economizar.`,
  loose: (n: number) =>
    n === 1
      ? 'Há 1 grupo de blocos solto. Ele só roda se estiver encaixado em “ao começar”.'
      : `Há ${n} grupos de blocos soltos. Eles só rodam se estiverem encaixados em “ao começar”.`,
  reset: 'Voltei o carrinho ao primeiro tanque.',
  work: (blocks: number, work: number) => `Com ${blocks} blocos você faz o trabalho de ${work}. Experimente!`,
  forward: 'Andando um tanque…',
  collect: 'Coletei o sal!',
  checkYes: 'Tem sal aqui.',
  checkNo: 'Não tem sal aqui. Passo adiante.',
  win: 'Consegui! Todo o sal foi coletado e o fragmento do mapa apareceu.',
  bump: (n: number) => `O carrinho passou do último tanque no passo ${n}. Repita menos vezes.`,
  empty_tank: (tank: number) =>
    `Não há sal no tanque ${tank}. Use “se houver sal” para coletar só onde tem.`,
  limit: 'Foram passos demais. Tente repetir menos vezes.',
  incomplete: (taken: number, total: number) =>
    `Terminei os blocos, mas só coletei ${taken} de ${total}. Falta sal. Será que repetiu vezes suficientes?`,
  experimentSame: 'Dessa vez também deu certo, mesmo sem a condição.',
  experimentEmpty: (tank: number) =>
    `Sem o “se houver sal”, o carrinho tentou coletar no tanque ${tank}, onde não há sal. A condição escolhe quando coletar.`,
  experimentOther: 'O resultado mudou: o carrinho não coletou todo o sal.',
  experimentNone: 'Seu programa não tinha “se houver sal”. Tente de novo com a condição para ver a diferença.',
};

export const mathMsg = {
  hello: 'Conte as linhas do desenho. Cada linha é uma viagem.',
  keypad: 'Teclado numérico',
  erase: 'Apagar',
  check: 'Conferir',
  needNumber: 'Digite um número antes de conferir.',
  wrongDivide: 'Ainda não. Conte quantas linhas aparecem no desenho.',
  wrongMultiply: 'Quase. Some o total de cada linha, ou use a tabuada.',
  closeTheBill: (groups: number, groupPlural: string, size: number, items: string) =>
    `Isso! Agora feche a conta: ${groups} ${groupPlural} × ${size} ${items} = ?`,
  done: (groups: number, size: number, total: number) =>
    `Fechou! ${groups} × ${size} = ${total}. A multiplicação confere a divisão.`,
  caption: (group: string, size: number, items: string) => `Cada linha mostra 1 ${group} com ${size} ${items}.`,
};

export const logicMsg = {
  hello: 'Oi! Leia as regras de cada tranca, ajuste as alavancas e aperte Testar trancas.',
  reset: 'Voltei as alavancas para o começo.',
  win: 'Consegui! Todas as trancas abriram e o fragmento do mapa é nosso.',
  stillClosed: (open: number, total: number, closed: string[]) =>
    `${open} de ${total} trancas abriram. Ainda falta abrir: ${closed.join(', ')}.`,
  experimentSameResult: 'Mesmo mudando essa alavanca, todas as trancas continuaram abertas.',
  experimentClosed: (swLabel: string, nowOn: boolean, closed: string[]) =>
    `Com "${swLabel}" ${nowOn ? 'ligada' : 'desligada'}, fechou: ${closed.join(', ')}. Todas as regras precisam valer juntas.`,
};

export const msg = {
  hello: 'Oi! Eu sou o Caju. Monte os comandos e aperte Executar.',
  empty: 'Me dê pelo menos um comando.',
  full: 'O programa já está cheio. Tente usar menos blocos.',
  pick: 'Peguei a chave!',
  nothing: 'Aqui não tem chave para pegar.',
  reset: 'Voltei ao começo.',
  win: 'Consegui! A porta abriu e o fragmento do mapa é nosso.',
  running: (label: string) => `${label}…`,
  wall: (n: number) => `Ai! Bati na parede no passo ${n}. Vamos olhar a sequência com calma.`,
  door: (n: number) => `A porta está trancada no passo ${n}. Eu preciso estar com a chave antes de passar.`,
  limit: 'Foram passos demais. Tente um programa mais curto.',
  incomplete: 'Terminei os comandos, mas ainda não cheguei ao fragmento. Falta alguma coisa?',
  experimentRunning: (label: string) => `Executando com "${label}" no fim…`,
  experimentSameResult: 'Dessa vez também deu certo.',
  experimentDoor: 'Caju chegou à porta sem a chave e ela não abriu. Mudar a ordem mudou o resultado.',
  experimentOther: 'O resultado mudou: Caju não chegou ao fragmento.',
};

/** Menu inicial e créditos. */
export const menuText = {
  title: 'Memórias do Potiguar',
  intro: [
    'O Mapa-Memória do Rio Grande do Norte se partiu em pedaços.',
    'Ajude Tica e o Caju a recuperar cada pedaço, de cidade em cidade.',
  ],
  play: 'Jogar',
  credits: 'Créditos das fotos',
  listen: 'Ouvir',
  menu: 'Menu',
  creditsTitle: 'Créditos das fotos',
  creditsIntro: 'As fotos dos lugares vêm do Wikimedia Commons, com licença aberta. Obrigado a quem fotografou!',
  creditsEmpty: 'Ainda não há fotos no jogo.',
  creditsOthers:
    'Ilustrações e o Caju são da equipe do projeto, com licença CC BY-SA 4.0. As fontes Atkinson Hyperlegible e Fredoka usam a licença SIL OFL 1.1. A lista completa está no arquivo CREDITS.md do projeto.',
  back: 'Voltar ao menu',
  leaveTitle: 'Voltar ao menu?',
  leaveText: 'Você vai sair desta fase. O que fez aqui não fica guardado.',
  leaveYes: 'Sim, ir ao menu',
  leaveNo: 'Continuar jogando',
};
