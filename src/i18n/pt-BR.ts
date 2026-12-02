/**
 * Textos de interface que professores podem querer ajustar. Mantenha frases curtas (leitura em voz alta).
 * Textos de cada fase ficam no level.json; aqui ficam só os textos comuns a todas.
 */
import type { Op } from '../core';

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
  math: 'Contas do carregamento',
} as const;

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

/** Mensagens do Caju no carrinho de sal (Fase 3). */
export const cartMsg = {
  loading: 'Carregando os blocos…',
  loadError: 'Não consegui abrir os blocos. Recarregue a página.',
  hello: 'Oi! Encaixe os blocos embaixo de "quando começar" e aperte Executar.',
  empty: 'Encaixe pelo menos um bloco embaixo de "quando começar".',
  loose: (n: number) =>
    n === 1 ? 'Tem 1 bloco solto. Ele não roda.' : `Tem ${n} blocos soltos. Eles não rodam.`,
  tooMany: (n: number, max: number) => `Seu programa tem ${n} blocos. O limite é ${max}. Use "repita" para economizar.`,
  reset: 'Voltei o carrinho para o início.',
  running: (label: string) => `Agora: ${label}.`,
  checkYes: 'Tem sal aqui? Sim!',
  checkNo: 'Tem sal aqui? Não.',
  collect: 'Coletei um monte de sal!',
  nothing: 'Não tem sal aqui para coletar.',
  bump: (n: number) => `Ops! No passo ${n} o trilho acabou. Veja o bloco destacado.`,
  limit: 'Passos demais! Confira os números dentro de "repita".',
  incomplete: 'O programa acabou, mas o carrinho não chegou ao depósito.',
  leftSalt: (falta: number) =>
    falta === 1 ? 'Cheguei ao depósito, mas ficou 1 monte de sal para trás.' : `Cheguei ao depósito, mas ficaram ${falta} montes de sal para trás.`,
  win: 'Consegui! Todo o sal chegou ao depósito.',
};
