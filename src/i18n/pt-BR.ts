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
