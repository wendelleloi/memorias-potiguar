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
  memory: 'Memória',
  'graph-count': 'Contar o grafo',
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
  empty: 'Me dê pelo menos um bloco.',
  full: 'O programa já está cheio. Tente usar menos blocos.',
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
  kicker: 'Um jogo do Rio Grande do Norte',
  intro: ['Ajude o Caju a encontrar os seis fragmentos do Mapa-Memória e reacender o Farol antes do Natal.'],
  hello: 'Oi! Eu sou o Caju. Vamos andar pelo RN juntos?',
  play: 'Jogar',
  skills: 'Minhas habilidades',
  credits: 'Créditos das fotos',
  listen: 'Ouvir',
  menu: 'Menu',
  creditsTitle: 'Créditos das fotos',
  creditsIntro: 'Fotos de lugares reais do RN, todas com licença aberta. Obrigado a quem fotografou!',
  creditsEmpty: 'Ainda não há fotos no jogo.',
  creditsOthers:
    'Ilustrações e o Caju são arte original da equipe (CC BY-SA 4.0). Fontes Fredoka e Atkinson Hyperlegible (OFL). Lista completa no CREDITS.md do repositório.',
  back: 'Voltar ao menu',
  leaveTitle: 'Voltar ao menu?',
  leaveText: 'Seu programa deste puzzle não fica salvo. Você pode continuar de onde parou se ficar aqui.',
  leaveYes: 'Ir ao menu',
  leaveNo: 'Continuar jogando',
};

export const mapText = {
  title: 'Mapa do Rio Grande do Norte',
  intro: 'Escolha uma cidade para jogar. Ao terminar uma fase, a próxima cidade se abre.',
  note: 'Desenho simplificado, fora de escala.',
  listTitle: 'Fases',
  status: { done: 'Concluída', open: 'Aberta', locked: 'Trancada' },
  lockedHelp: (order: number) => `Termine a Fase ${order - 1} para abrir.`,
  play: (order: number, city: string) => `Jogar a Fase ${order}, ${city}`,
  summary: (done: number, total: number) => `Você concluiu ${done} de ${total} fases.`,
  next: 'Próximas fases chegam em breve.',
  reset: 'Apagar meu progresso',
  resetTitle: 'Apagar o progresso?',
  resetText: 'O mapa volta ao começo, só com a Fase 1 aberta. Isso não pode ser desfeito.',
  resetYes: 'Sim, apagar',
  resetNo: 'Não, manter',
  resetDone: 'Progresso apagado. A Fase 1 está aberta.',
  imgLabel: (n: number) => `Mapa simplificado do Rio Grande do Norte com ${n} cidades marcadas.`,
};

export const skillsText = {
  title: 'Minhas habilidades',
  intro: 'Aqui estão as habilidades que o jogo ensina. Cada fase concluída conquista as suas.',
  summary: (n: number, total: number) => `Você conquistou ${n} de ${total} habilidades.`,
  conquered: 'Conquistada',
  todo: 'A conquistar',
  phase: (order: number, city: string) => `Fase ${order} · ${city}`,
  also: 'Também trabalha',
  verify: 'código da BNCC a conferir',
  toMap: 'Ir para o mapa',
};

/** Motor list-fair (Fase 4): falas de Dona Linha. */
export const listMsg = {
  hello: 'Oi! Sou Dona Linha. Leia a missão e use Inserir, Remover ou Buscar.',
  insert: (item: string, at: number) => `Coloquei ${item} na posição ${at}. As peças depois andaram uma casa.`,
  remove: (item: string, at: number) => `Tirei ${item} da posição ${at}. As peças depois voltaram uma casa.`,
  looking: (at: number) => `Olhando a posição ${at}…`,
  found: (item: string, at: number, looked: number) =>
    `Achei ${item} na posição ${at}. Olhei ${looked} ${looked === 1 ? 'posição' : 'posições'}.`,
  notFound: (item: string, looked: number) => `Olhei as ${looked} posições e não achei ${item}.`,
  badInsert: (at: number, max: number) => `Não dá para colocar na posição ${at}. Escolha de 1 a ${max}, sem deixar buraco.`,
  badRemove: (at: number, max: number) =>
    max === 0 ? 'A barraca está vazia. Não há o que tirar.' : `Não há peça na posição ${at}. Escolha de 1 a ${max}.`,
  full: (max: number) => `A barraca está cheia: cabem ${max} peças. Tire uma antes de colocar outra.`,
  missionDone: 'Missão cumprida!',
  notYet: 'Ainda não ficou como a missão pede. Confira as posições.',
  wrongFind: (item: string) => `Busca feita, mas a missão pede outra peça, não ${item}. Leia a missão de novo.`,
  undo: 'Desfiz a última operação.',
  restart: 'Voltei a barraca para o começo desta missão.',
  win: 'Barraca arrumada! O fragmento do mapa estava embaixo da toalha bordada.',
};

/** Falas da Capitã Brisa no motor route-graph (Fase 5). */
export const routeMsg = {
  hello: (from: string, to: string) => `Oi! Sou a Capitã Brisa. Vamos de ${from} até ${to} pela rota mais curta?`,
  go: (city: string, km: number, total: number) => `Fomos até ${city} por uma estrada de ${km}. Total até aqui: ${total}.`,
  back: (city: string) => `Voltamos para ${city}.`,
  restart: 'Recomeçamos do ponto de partida.',
  arrived: (total: number) => `Chegamos! A rota soma ${total}.`,
  longer: (total: number) =>
    `Chegamos com ${total}, mas existe uma rota mais curta. Volte e teste outro caminho.`,
  shortest: 'Essa é a rota mais curta! Agora, uma pergunta.',
  edgeQuestion: 'Quantas estradas (arestas) a sua rota usou?',
  edgeRight: (n: number) => `Isso! A rota usou ${n} estradas. Cada estrada é uma aresta do grafo.`,
  edgeWrong: 'Ainda não. Conte as estradas tracejadas, uma por uma, da partida até a chegada.',
  win: 'Rota encontrada! O quinto pedaço do mapa está salvo.',
  experimentButton: (a: string, b: string) => `Fechar a estrada ${a}–${b}`,
  experiment: (total: number, route: string, ties: number) =>
    ties > 1
      ? `Sem essa estrada, a menor rota soma ${total}. Agora há ${ties} rotas empatadas. Uma delas: ${route}.`
      : `Sem essa estrada, a menor rota soma ${total} e passa por ${route}.`,
};

/** Textos do minijogo graph-count. */
export const graphCountText = {
  title: 'Conte o grafo das praias',
  vertices: 'Quantos vértices (pontos) o grafo tem?',
  edges: 'Quantas arestas (ligações) o grafo tem?',
  hub: 'Qual lugar tem mais ligações?',
  check: 'Conferir',
  right: 'Certo!',
  wrong: 'Ainda não. Conte de novo, marcando com o dedo cada um que já contou.',
  done: 'Você contou o grafo inteiro! Agora, faça a atividade no caderno.',
  unpluggedTitle: 'Atividade desplugada',
  print: 'Imprimir atividade',
  next: 'Continuar',
};
