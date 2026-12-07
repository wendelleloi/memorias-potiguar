import type { Dir, GraphEdge, SkillKind, ListMission, ListOp, LogicSentenceLock, Op, TrackBlockKind, TrackCmd } from '../core';

/**
 * Motores de puzzle. Para criar um novo (ex.: 'list-sorter'):
 * 1) acrescente o id aqui; 2) crie o tipo da fase (como ProgramGridLevel); 3) acrescente ao union `Level`;
 * 4) implemente em src/engines e registre em src/engines/index.ts; 5) estenda src/content/validate.ts.
 * Veja docs/ARCHITECTURE.md.
 */
export type EngineId = 'program-grid' | 'logic-locks' | 'loop-track' | 'list-fair' | 'route-graph' | 'decompose';

export interface SkillRef {
  /** Código da BNCC Computação. Mantenha verify: true até alguém conferir. */
  code: string;
  label: string;
  verify: boolean;
}

export interface Hint {
  level: 1 | 2 | 3;
  type: 'concept' | 'visual' | 'solution';
  text: string;
}

export interface TimelineEvent {
  text: string;
  year: number;
  date: string;
}

export interface TimelineMinigame {
  type: 'timeline';
  instruction: string;
  /** Fonte aberta dos fatos. Obrigatória. */
  source: string;
  /** Já na ordem cronológica correta. */
  events: TimelineEvent[];
  /** Ordem inicial embaralhada: permutação dos índices de events, nunca igual à correta. */
  shuffle: number[];
}

export interface TrueFalseStatement {
  text: string;
  answer: boolean;
  explanation: string;
}

export interface TrueFalseMinigame {
  type: 'truefalse';
  /** Rótulo curto no topo do quiz (ex.: "Quiz · direitos e cidadania"). */
  title?: string;
  instruction: string;
  /** Fonte aberta dos fatos. Obrigatória. */
  source: string;
  /** Personagem que comenta cada resposta (opcional). */
  who?: string;
  avatar?: AvatarId;
  statements: TrueFalseStatement[];
}

/** Problema de divisão com desenho em grupos. A conferência é feita pela multiplicação. */
export interface MathMinigame {
  type: 'math';
  /** Enunciado completo, lido em voz alta. */
  instruction: string;
  /** Fonte aberta dos fatos da fase (os números do problema são inventados). Obrigatória. */
  source: string;
  /** Total de itens (dividendo). Precisa ser divisível por groupSize. */
  total: number;
  /** Itens por grupo (divisor). */
  groupSize: number;
  /** Nome dos itens no plural, ex.: `sacas`. */
  itemName: string;
  /** Nome do grupo no singular, ex.: `viagem`. */
  groupName: string;
  /** Nome do grupo no plural, ex.: `viagens`. */
  groupNamePlural: string;
}

/** Acrescente aqui novos tipos de minijogo (memory...). */
/** Par de cartas da memória de bordados. `pattern` é a chave do desenho em src/ui/art.ts (BORDADO_ART). */
export interface MemoryPair {
  id: string;
  pattern: string;
  label: string;
  /** Frase sobre repetição ou simetria, mostrada ao formar o par. */
  explanation: string;
}

/** Jogo da memória com padrões. Sem limite de tempo nem contagem de erros. */
export interface MemoryMinigame {
  type: 'memory';
  instruction: string;
  /** Fonte aberta dos fatos citados. Obrigatória. */
  source: string;
  pairs: MemoryPair[];
}

/** Cidade ou lugar desenhado num grafo. `x` (0 a 400) e `y` (0 a 300) são a posição no desenho, não no mapa. */
export interface GraphVertex {
  id: string;
  label: string;
  x: number;
  y: number;
}

/** Grafo para contar: o aluno responde quantos vértices e arestas há e qual vértice tem mais ligações. */
export interface GraphCountMinigame {
  type: 'graph-count';
  instruction: string;
  /** Fonte aberta dos lugares citados. Obrigatória. */
  source: string;
  graph: { vertices: GraphVertex[]; edges: { a: string; b: string }[] };
  /** Atividade desplugada para fazer no caderno ou no pátio. Aparece também na versão para imprimir. */
  unplugged: string;
}

/** Etapa do fluxograma. Com `decision`, vira um losango de pergunta, com a saída "não" escrita. */
export interface FlowStep {
  text: string;
  decision?: { no: string };
}

/** Monte o fluxograma: as etapas começam embaralhadas e o aluno as coloca em ordem entre o início e o fim. */
export interface FlowchartMinigame {
  type: 'flowchart';
  instruction: string;
  /** Fonte dos fatos citados (ou de onde vêm as etapas). Obrigatória. */
  source: string;
  start: string;
  end: string;
  /** Já na ordem correta. */
  steps: FlowStep[];
  /** Ordem inicial embaralhada: permutação dos índices de steps, nunca igual à correta. */
  shuffle: number[];
}

export type Minigame =
  | TimelineMinigame
  | TrueFalseMinigame
  | MathMinigame
  | MemoryMinigame
  | GraphCountMinigame
  | FlowchartMinigame;

export type Experiment =
  | { type: 'moveOpToEnd'; op: Op }
  | { type: 'flipSwitch'; switchId: string }
  /** Roda o programa do aluno sem os blocos "se houver sal" (motor loop-track). */
  | { type: 'removeCondition' }
  /** Fecha uma estrada e mostra a nova menor rota (motor route-graph). */
  | { type: 'closeRoad'; a: string; b: string };

/**
 * Foto real do lugar, com crédito. O arquivo fica em public/fotos/ e é servido pelo próprio jogo (funciona offline).
 * Licenças aceitas: CC0, Domínio público, CC BY e CC BY-SA (veja CREDITS.md).
 */
export interface Photo {
  /** Nome do arquivo em public/fotos/, ex.: "01-natal-forte.jpg". Até 1280 px de largura e cerca de 200 KB. */
  file: string;
  /** Texto alternativo: descreve o lugar para quem usa leitor de tela. */
  alt: string;
  author: string;
  /** Ex.: "CC0", "Domínio público", "CC BY 2.0", "CC BY-SA 4.0". */
  license: string;
  /** Página do arquivo na fonte (ex.: Wikimedia Commons). */
  url: string;
}

/** Rostos disponíveis na tela de história (veja AVATARS em src/ui/art.ts). */
export type AvatarId = 'caju' | 'salino' | 'linha' | 'brisa' | 'lume' | 'aurora';

/** Fala de um personagem na tela de história. */
export interface StoryDialogue {
  who: string;
  /** Qual rosto aparece (veja AVATARS em src/ui/art.ts). */
  avatar: AvatarId;
  text: string;
}

export interface LevelBase {
  schemaVersion: 1;
  /** NN-cidade-tema, igual ao nome da pasta. */
  id: string;
  engine: EngineId;
  order: number;
  title: string;
  city: string;
  /** Posição da cidade no mapa do RN (graus, sede do município, aproximada). */
  map: { lat: number; lon: number };
  skills: SkillRef[];
  interdisciplinary: string[];
  story: { intro: string[]; place: string; dialogue?: StoryDialogue };
  goal: string;
  hints: [Hint, Hint, Hint];
  minigame: Minigame;
  reflection: { question: string; prompt: string; experiment?: Experiment };
  album: { title: string; text: string; /** chave em src/ui/art.ts */ art: string };
  /** Opcional. Aparece na história e substitui a ilustração no álbum. */
  photo?: Photo;
  assessment: { rubric: string[]; discussion: string[] };
}

export interface SolutionNote {
  from: number;
  to: number;
  text: string;
}

export interface ProgramGridLevel extends LevelBase {
  engine: 'program-grid';
  grid: { rows: string[] };
  legend: Record<string, string>;
  startDir: Dir;
  allowedBlocks: Op[];
  maxBlocks: number;
  maxSteps: number;
  goalCondition: { type: 'reach'; target: 'E' };
  /** Obrigatória e verificada nos testes: precisa vencer a fase. */
  solution: Op[];
  solutionNotes: SolutionNote[];
}

export interface LogicSolutionNote {
  lockId: string;
  answer: boolean;
  text: string;
}

export interface LogicLocksLevel extends LevelBase {
  engine: 'logic-locks';
  /** Personagem que orienta o aluno no puzzle (opcional). */
  guide?: { who: string; avatar: AvatarId };
  locks: LogicSentenceLock[];
  /** Obrigatória e verificada nos testes: precisa bater com a avaliação de cada cadeado. */
  solution: Record<string, boolean>;
  solutionNotes: LogicSolutionNote[];
}

export interface LoopTrackLevel extends LevelBase {
  engine: 'loop-track';
  /** Um caractere por tanque: "." vazio, "T" com sal. O carrinho começa no primeiro tanque. */
  track: { tanks: string };
  legend: Record<string, string>;
  allowedBlocks: TrackBlockKind[];
  /** Limite de blocos, contando os que ficam dentro de outros. */
  maxBlocks: number;
  /** Maior número aceito no bloco "repita". */
  maxRepeat: number;
  maxSteps: number;
  goalCondition: { type: 'collectAll' };
  /** Obrigatória e verificada nos testes: precisa vencer a fase. */
  solution: TrackCmd[];
  /** `from` e `to` contam os blocos da solution em pré-ordem (o bloco, depois os filhos). */
  solutionNotes: SolutionNote[];
}

/** Peça da barraca da feira (motor list-fair). */
export interface FairItem {
  id: string;
  label: string;
  /** Emoji decorativo; o nome é a informação. */
  icon: string;
}

export interface ListFairLevel extends LevelBase {
  engine: 'list-fair';
  items: FairItem[];
  /** Lista inicial da barraca (ids de `items`), posição 1 primeiro. */
  initial: string[];
  maxLength: number;
  /** Missões em ordem. Uma só aparece depois da anterior cumprida. */
  missions: ListMission[];
  /** Uma lista de operações por missão. Executada nos testes: precisa cumprir todas. */
  solution: ListOp[][];
  /** Uma frase por missão, explicando a solução (dica 3). */
  solutionNotes: string[];
}

export interface RouteGraphLevel extends LevelBase {
  engine: 'route-graph';
  /** Cidades (vértices) e estradas (arestas). `km` são números do jogo, não distâncias reais. */
  graph: { vertices: GraphVertex[]; edges: GraphEdge[] };
  /** Cidade de partida e de chegada (ids de vértices). */
  from: string;
  to: string;
  /** A rota mais curta, de `from` até `to`. Verificada nos testes: precisa ser a única mais curta. */
  solution: string[];
  /** Frases da solução comentada (dica 3). */
  solutionNotes: string[];
}

/** Tarefa de uma parte do problema (motor decompose). */
export type DecomposeTask =
  /** Colocar em ordem. `items` já está na ordem certa; `shuffle` é a ordem inicial. */
  | { type: 'order'; question: string; items: string[]; shuffle: number[] }
  /** Escolher uma opção. Exatamente uma é a certa; `feedback` explica cada uma. */
  | { type: 'choice'; question: string; options: { text: string; correct: boolean; feedback: string }[] };

export interface DecomposePart {
  id: string;
  /** Nome curto da parte, ex.: "A rota". */
  title: string;
  /** O que precisa ser feito, em uma ou duas frases. */
  text: string;
  /** Qual habilidade a parte usa. O aluno classifica cada parte antes de resolver. */
  skill: SkillKind;
  /** Por que é essa habilidade. Aparece quando o aluno acerta a classificação. */
  why: string;
  task: DecomposeTask;
}

export interface DecomposeLevel extends LevelBase {
  engine: 'decompose';
  /** O problema grande, em uma frase. */
  problem: string;
  parts: DecomposePart[];
  /** Uma frase por parte, explicando a resposta (dica 3). */
  solutionNotes: string[];
}

export type Level = ProgramGridLevel | LogicLocksLevel | LoopTrackLevel | ListFairLevel | RouteGraphLevel | DecomposeLevel;
