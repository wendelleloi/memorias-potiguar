import {
  DIRS,
  OPS,
  TRACK_BLOCKS,
  SKILL_KINDS,
  countBlocks,
  isPermutation,
  isSkillKind,
  countShortest,
  degree,
  isConnected,
  routeInfo,
  shortestPath,
  withoutEdge,
  evaluateLocks,
  hasCondition,
  insideRnBounds,
  initialSwitchState,
  parseGrid,
  parseTrack,
  removeConditions,
  run,
  runTrack,
  runAllMissions,
  sameList,
  type ListOp,
  type LogicExpr,
  type Op,
  type TrackCmd,
} from '../core';
import { graphSpec, gridSpec, listSpec, logicLocksSpec, trackSpec } from './spec';
import type { ListFairLevel, LogicLocksLevel, LoopTrackLevel, ProgramGridLevel, RouteGraphLevel } from './types';

/** Motores com implementação. Mantenha em sincronia com EngineId e src/engines/index.ts. */
const IMPLEMENTED_ENGINES = ['program-grid', 'logic-locks', 'loop-track', 'list-fair', 'route-graph', 'decompose'];
const AVATARS = ['caju', 'salino', 'linha', 'brisa', 'lume'];
/** Limites do minijogo math: o desenho em grupos precisa caber na tela. */
const MATH_MAX_TOTAL = 60;
const MATH_MAX_GROUPS = 10;
const GRID_CHARS = new Set(['#', '.', 'S', 'K', 'D', 'E']);
const HINT_TYPES = ['concept', 'visual', 'solution'];
/** Frases longas dificultam a leitura em voz alta no 5º ano. */
const MAX_WORDS_PER_SENTENCE = 25;
/** Licenças aceitas para fotos (CREDITS.md). CC BY-NC e CC BY-ND não entram. */
const PHOTO_LICENSE = /^(CC0( 1\.0)?|Domínio público|CC BY(-SA)? \d\.\d)$/;
const PHOTO_FILE = /^[a-z0-9-]+\.(jpg|webp)$/;

// JSON vindo de fora: `any` é intencional aqui, cada campo é verificado abaixo.
type Obj = Record<string, any>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isPosInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0;

function longSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.trim().split(/\s+/).length > MAX_WORDS_PER_SENTENCE);
}

/**
 * Valida uma fase. Devolve a lista de problemas em português (lista vazia = fase válida).
 * É a versão em código do checklist da skill level-designer.
 */
export function validateLevel(raw: unknown): string[] {
  const errs: string[] = [];
  const err = (msg: string) => errs.push(msg);
  if (!isObj(raw)) return ['O arquivo não contém um objeto JSON.'];
  const l = raw;

  if (l.schemaVersion !== 1) err('schemaVersion deve ser 1.');
  if (!isStr(l.id) || !/^\d{2}-[a-z0-9-]+$/.test(l.id)) err('id deve seguir NN-cidade-tema (ex.: 01-natal-forte).');
  if (!isPosInt(l.order)) err('order deve ser um inteiro maior que 0.');
  if (!isStr(l.title)) err('title é obrigatório.');
  if (!isStr(l.city)) err('city é obrigatório.');
  if (!IMPLEMENTED_ENGINES.includes(l.engine)) {
    err(`engine "${String(l.engine)}" não está implementado. Disponíveis: ${IMPLEMENTED_ENGINES.join(', ')}.`);
  }
  if (!isStr(l.goal)) err('goal é obrigatório.');

  // Habilidades
  if (!Array.isArray(l.skills) || l.skills.length === 0) err('skills precisa de ao menos uma habilidade.');
  else
    l.skills.forEach((s: Obj, i: number) => {
      if (!isObj(s) || !/^EF\d{2}CO\d{2}$/.test(s.code ?? '')) err(`skills[${i}].code deve parecer com EF05CO04.`);
      else if (!isStr(s.label)) err(`skills[${i}].label é obrigatório.`);
      if (isObj(s) && typeof s.verify !== 'boolean') err(`skills[${i}].verify deve ser true ou false.`);
    });
  if (!Array.isArray(l.interdisciplinary)) err('interdisciplinary deve ser uma lista.');

  // História
  if (!isObj(l.story) || !Array.isArray(l.story.intro) || l.story.intro.length === 0 || !l.story.intro.every(isStr)) {
    err('story.intro deve ser uma lista de parágrafos.');
  }
  if (!isObj(l.story) || !isStr(l.story.place)) err('story.place é obrigatório.');
  if (isObj(l.story) && l.story.dialogue !== undefined) {
    const d = l.story.dialogue;
    if (!isObj(d) || !isStr(d.who) || !isStr(d.text) || !AVATARS.includes(d.avatar)) {
      err(`story.dialogue precisa de who, text e avatar (${AVATARS.join(' ou ')}).`);
    }
  }
  const texts: string[] = [
    l.goal,
    l.story?.place,
    l.story?.dialogue?.text,
    ...(Array.isArray(l.story?.intro) ? l.story.intro : []),
  ].filter(isStr);
  texts.forEach((t) => longSentences(t).forEach((s) => err(`Frase longa demais (máx. ${MAX_WORDS_PER_SENTENCE} palavras): "${s.slice(0, 50)}…"`)));

  // Dicas
  if (!Array.isArray(l.hints) || l.hints.length !== 3) err('hints deve ter exatamente 3 dicas.');
  else
    l.hints.forEach((h: Obj, i: number) => {
      if (!isObj(h) || h.level !== i + 1 || h.type !== HINT_TYPES[i] || !isStr(h.text)) {
        err(`hints[${i}] deve ter level ${i + 1}, type "${HINT_TYPES[i]}" e text.`);
      }
    });

  // Minijogo
  const mg = l.minigame;
  if (!isObj(mg)) err('minigame é obrigatório.');
  else if (mg.type === 'timeline') {
    if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
    if (!isStr(mg.source)) err('minigame.source é obrigatório: cite a fonte dos fatos.');
    const ev: Obj[] = Array.isArray(mg.events) ? mg.events : [];
    if (ev.length < 2) err('minigame.events precisa de ao menos 2 acontecimentos.');
    ev.forEach((e, i) => {
      if (!isStr(e.text) || !Number.isInteger(e.year) || !isStr(e.date)) err(`minigame.events[${i}] precisa de text, year e date.`);
      if (i > 0 && ev[i - 1] && e.year < ev[i - 1]!.year) err('minigame.events deve estar em ordem cronológica.');
    });
    const sh: unknown[] = Array.isArray(mg.shuffle) ? mg.shuffle : [];
    const perm =
      sh.length === ev.length && [...sh].sort((a, b) => Number(a) - Number(b)).join() === ev.map((_, i) => i).join();
    if (!perm) err('minigame.shuffle deve ser uma permutação dos índices de events.');
    else if (sh.every((v, i) => v === i)) err('minigame.shuffle não pode já estar na ordem correta.');
  } else if (mg.type === 'truefalse') {
    if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
    if (!isStr(mg.source)) err('minigame.source é obrigatório: cite a fonte dos fatos.');
    const st: Obj[] = Array.isArray(mg.statements) ? mg.statements : [];
    if (st.length < 2) err('minigame.statements precisa de ao menos 2 afirmações.');
    st.forEach((s, i) => {
      if (!isObj(s) || !isStr(s.text) || typeof s.answer !== 'boolean' || !isStr(s.explanation)) {
        err(`minigame.statements[${i}] precisa de text, answer (true/false) e explanation.`);
      }
    });
    if (st.length >= 2 && new Set(st.map((s) => s.answer)).size < 2) {
      err('minigame.statements deve ter ao menos uma afirmação verdadeira e uma falsa.');
    }
  } else if (mg.type === 'math') {
    validateMath(mg, err);
  } else if (mg.type === 'memory') {
    validateMemory(mg, err);
  } else if (mg.type === 'graph-count') {
    validateGraphCount(mg, err);
  } else if (mg.type === 'flowchart') {
    validateFlowchart(mg, err);
  } else err(`Tipo de minijogo desconhecido: "${String(mg.type)}".`);

  // Reflexão, álbum, avaliação
  if (!isObj(l.reflection) || !isStr(l.reflection.question) || !isStr(l.reflection.prompt)) err('reflection precisa de question e prompt.');
  if (!isObj(l.album) || !isStr(l.album.title) || !isStr(l.album.text) || !isStr(l.album.art)) err('album precisa de title, text e art.');
  if (!isObj(l.map) || typeof l.map.lat !== 'number' || typeof l.map.lon !== 'number') {
    err('map precisa de lat e lon (números, em graus) da cidade da fase.');
  } else if (!insideRnBounds(l.map.lat, l.map.lon)) {
    err(`map (${l.map.lat}, ${l.map.lon}) fica fora do Rio Grande do Norte.`);
  }
  if (l.photo !== undefined) validatePhoto(l.photo, err);
  if (!isObj(l.assessment) || !Array.isArray(l.assessment.rubric) || l.assessment.rubric.length !== 3) err('assessment.rubric deve ter 3 níveis.');
  if (!isObj(l.assessment) || !Array.isArray(l.assessment.discussion) || l.assessment.discussion.length < 1) err('assessment.discussion precisa de ao menos 1 pergunta.');

  if (l.engine === 'program-grid') validateProgramGrid(l, err);
  if (l.engine === 'logic-locks') validateLogicLocks(l, err);
  if (l.engine === 'loop-track') validateLoopTrack(l, err);
  if (l.engine === 'list-fair') validateListFair(l, err);
  if (l.engine === 'route-graph') validateRouteGraph(l, err);
  if (l.engine === 'decompose') validateDecompose(l, err);
  return errs;
}

function validateMath(mg: Obj, err: (m: string) => void): void {
  if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
  else longSentences(mg.instruction).forEach((s) => err(`Frase longa demais no minijogo (máx. ${MAX_WORDS_PER_SENTENCE} palavras): "${s.slice(0, 50)}…"`));
  if (!isStr(mg.source)) err('minigame.source é obrigatório: cite a fonte dos fatos da fase.');
  for (const f of ['itemName', 'groupName', 'groupNamePlural']) {
    if (!isStr(mg[f])) err(`minigame.${f} é obrigatório.`);
  }
  if (!isPosInt(mg.total) || !isPosInt(mg.groupSize)) {
    err('minigame.total e minigame.groupSize devem ser inteiros maiores que 0.');
    return;
  }
  if (mg.groupSize < 2) err('minigame.groupSize deve ser pelo menos 2.');
  if (mg.total > MATH_MAX_TOTAL) err(`minigame.total deve ser no máximo ${MATH_MAX_TOTAL}, para o desenho caber na tela.`);
  if (mg.total % mg.groupSize !== 0) {
    err(`minigame.total (${mg.total}) deve ser divisível por groupSize (${mg.groupSize}), sem resto.`);
    return;
  }
  const groups = mg.total / mg.groupSize;
  if (groups < 2 || groups > MATH_MAX_GROUPS) err(`A divisão deve dar de 2 a ${MATH_MAX_GROUPS} grupos (deu ${groups}).`);
}

/** Confere a forma de um programa em JSON (lista de blocos, possivelmente aninhados). */
function validateTrackProgram(
  list: unknown,
  allowed: unknown[],
  maxRepeat: number,
  path: string,
  err: (m: string) => void,
): list is TrackCmd[] {
  if (!Array.isArray(list)) {
    err(`${path} deve ser uma lista de blocos.`);
    return false;
  }
  let ok = true;
  list.forEach((c: unknown, i) => {
    const p = `${path}[${i}]`;
    if (!isObj(c) || !TRACK_BLOCKS.includes(c.op)) {
      err(`${p}.op deve ser um destes: ${TRACK_BLOCKS.join(', ')}.`);
      ok = false;
      return;
    }
    if (!allowed.includes(c.op)) {
      err(`${p} usa "${c.op}", que não está em allowedBlocks.`);
      ok = false;
    }
    if (c.op === 'repeat') {
      if (!Number.isInteger(c.times) || c.times < 1 || c.times > maxRepeat) {
        err(`${p}.times deve ser um inteiro de 1 a ${maxRepeat} (maxRepeat).`);
        ok = false;
      }
      if (!validateTrackProgram(c.body, allowed, maxRepeat, `${p}.body`, err)) ok = false;
    }
    if (c.op === 'ifSalt' && !validateTrackProgram(c.then, allowed, maxRepeat, `${p}.then`, err)) ok = false;
  });
  return ok;
}

function validateLoopTrack(l: Obj, err: (m: string) => void): void {
  const tanks: unknown = l.track?.tanks;
  if (typeof tanks !== 'string') err('track.tanks deve ser um texto, ex.: ".TT.T.T." (. vazio, T com sal).');
  else {
    try {
      parseTrack({ tanks });
    } catch (e) {
      err((e as Error).message);
    }
  }
  if (!isObj(l.legend)) err('legend é obrigatório.');
  if (!isPosInt(l.maxBlocks)) err('maxBlocks deve ser um inteiro maior que 0.');
  if (!isPosInt(l.maxSteps)) err('maxSteps deve ser um inteiro maior que 0.');
  if (!isPosInt(l.maxRepeat)) err('maxRepeat deve ser um inteiro maior que 0.');
  if (!isObj(l.goalCondition) || l.goalCondition.type !== 'collectAll') err('goalCondition deve ser { "type": "collectAll" }.');
  const allowed: unknown[] = Array.isArray(l.allowedBlocks) ? l.allowedBlocks : [];
  if (allowed.length === 0 || !allowed.every((o) => TRACK_BLOCKS.includes(o as never))) {
    err(`allowedBlocks deve usar só: ${TRACK_BLOCKS.join(', ')}.`);
  }
  if (
    isObj(l.reflection) &&
    isObj(l.reflection.experiment) &&
    l.reflection.experiment.type !== 'removeCondition'
  ) {
    err('reflection.experiment deve ser { "type": "removeCondition" } neste motor.');
  }

  const sol: unknown = l.solution;
  if (!Array.isArray(sol) || sol.length === 0) {
    err('solution é obrigatória.');
    return;
  }
  const maxRepeat = isPosInt(l.maxRepeat) ? l.maxRepeat : 1;
  if (!validateTrackProgram(sol, allowed, maxRepeat, 'solution', err)) return;

  const blocks = countBlocks(sol);
  if (isPosInt(l.maxBlocks) && blocks > Math.floor(l.maxBlocks * 0.7)) {
    err(`solution (${blocks} blocos) deve usar no máximo 70% de maxBlocks (${Math.floor(l.maxBlocks * 0.7)}).`);
  }
  if (typeof tanks === 'string' && isPosInt(l.maxSteps)) {
    try {
      const spec = trackSpec(l as LoopTrackLevel);
      const result = runTrack(spec, sol);
      if (result.status !== 'success') err(`A solution não vence a fase (resultado: ${result.status}).`);
      else {
        // O aluno só aprende a repetir se escrever bloco a bloco não couber no limite.
        const flat = result.trace.filter((t) => t.op !== 'ifSalt').length;
        if (allowed.includes('repeat') && isPosInt(l.maxBlocks) && flat <= l.maxBlocks) {
          err(`A fase não exige "repita": o mesmo caminho bloco a bloco usa ${flat} blocos e maxBlocks é ${l.maxBlocks}. Reduza maxBlocks.`);
        }
        // Erro instrutivo: sem a condição, coletar num tanque vazio precisa falhar.
        if (allowed.includes('ifSalt')) {
          if (!hasCondition(sol)) err('A solution deve usar "ifSalt", já que ele está em allowedBlocks.');
          else if (runTrack(spec, removeConditions(sol)).status === 'success') {
            err('Sem o "ifSalt" a solution também vence: a condição não é necessária. Mude a pista.');
          }
        }
      }
    } catch (e) {
      err(`Não foi possível executar a solution: ${(e as Error).message}`);
      return;
    }
  }

  // solutionNotes cobrem todos os blocos em pré-ordem, sem buracos nem sobreposição.
  const notes: Obj[] = Array.isArray(l.solutionNotes) ? l.solutionNotes : [];
  let next = 0;
  for (const n of notes) {
    if (!isObj(n) || !isStr(n.text) || n.from !== next || !Number.isInteger(n.to) || n.to < n.from) {
      err(`solutionNotes deve cobrir os blocos em ordem (pré-ordem); esperado começar em ${next}.`);
      return;
    }
    next = n.to + 1;
  }
  if (next !== blocks) err(`solutionNotes cobre ${next} de ${blocks} blocos da solution.`);
}

function validatePhoto(p: unknown, err: (m: string) => void): void {
  if (!isObj(p)) {
    err('photo deve ser um objeto com file, alt, author, license e url.');
    return;
  }
  if (!isStr(p.file) || !PHOTO_FILE.test(p.file)) {
    err('photo.file deve ser um arquivo .jpg ou .webp em public/fotos/ (ex.: 01-natal-forte.jpg).');
  }
  if (!isStr(p.alt)) err('photo.alt é obrigatório: descreva o lugar para quem usa leitor de tela.');
  if (!isStr(p.author)) err('photo.author é obrigatório: diga quem tirou a foto.');
  if (!isStr(p.url) || !/^https:\/\/\S+$/.test(p.url)) err('photo.url é obrigatório: link https para a página da foto.');
  if (!isStr(p.license)) err('photo.license é obrigatório (CC0, Domínio público, CC BY ou CC BY-SA).');
  else if (/NC|ND/.test(p.license)) err(`photo.license "${p.license}" não é aceita: proíbe uso comercial ou obra derivada.`);
  else if (!PHOTO_LICENSE.test(p.license)) {
    err(`photo.license "${p.license}" não é aceita. Use CC0, Domínio público, CC BY x.x ou CC BY-SA x.x.`);
  }
}

function validateProgramGrid(l: Obj, err: (m: string) => void): void {
  const rows: unknown = l.grid?.rows;
  if (!Array.isArray(rows) || rows.length === 0 || !rows.every((r) => typeof r === 'string')) {
    err('grid.rows deve ser uma lista de textos.');
    return;
  }
  const text = (rows as string[]).join('');
  if (new Set((rows as string[]).map((r) => r.length)).size !== 1) err('Todas as linhas de grid.rows precisam ter o mesmo tamanho.');
  for (const ch of new Set(text)) if (!GRID_CHARS.has(ch)) err(`Caractere inválido na grade: "${ch}". Use # . S K D E.`);
  for (const ch of ['S', 'K', 'D', 'E']) {
    const n = text.split(ch).length - 1;
    if (n !== 1) err(`A grade precisa de exatamente um "${ch}" (encontrados: ${n}).`);
  }
  if (!DIRS.includes(l.startDir)) err('startDir deve ser N, E, S ou W.');
  if (!isPosInt(l.maxBlocks)) err('maxBlocks deve ser um inteiro maior que 0.');
  if (!isPosInt(l.maxSteps)) err('maxSteps deve ser um inteiro maior que 0.');
  const allowed: unknown[] = Array.isArray(l.allowedBlocks) ? l.allowedBlocks : [];
  if (allowed.length === 0 || !allowed.every((o) => OPS.includes(o as Op))) err(`allowedBlocks deve usar só: ${OPS.join(', ')}.`);
  if (!isObj(l.legend)) err('legend é obrigatório.');

  const sol: unknown[] = Array.isArray(l.solution) ? l.solution : [];
  if (sol.length === 0) {
    err('solution é obrigatória.');
    return;
  }
  if (!sol.every((o) => allowed.includes(o))) err('solution usa blocos que não estão em allowedBlocks.');
  if (isPosInt(l.maxBlocks) && sol.length > Math.floor(l.maxBlocks * 0.7)) {
    err(`solution (${sol.length} blocos) deve usar no máximo 70% de maxBlocks (${Math.floor(l.maxBlocks * 0.7)}).`);
  }
  try {
    const result = run(gridSpec(l as ProgramGridLevel), sol as Op[]);
    if (result.status !== 'success') err(`A solution não vence a fase (resultado: ${result.status}).`);
  } catch (e) {
    err(`Não foi possível executar a solution: ${(e as Error).message}`);
    return;
  }
  try {
    parseGrid(gridSpec(l as ProgramGridLevel));
  } catch (e) {
    err((e as Error).message);
  }

  // solutionNotes devem cobrir todos os passos, sem buracos nem sobreposição.
  const notes: Obj[] = Array.isArray(l.solutionNotes) ? l.solutionNotes : [];
  let next = 0;
  for (const n of notes) {
    if (!isObj(n) || !isStr(n.text) || n.from !== next || !Number.isInteger(n.to) || n.to < n.from) {
      err(`solutionNotes deve cobrir os passos em ordem; esperado começar em ${next}.`);
      return;
    }
    next = n.to + 1;
  }
  if (next !== sol.length) err(`solutionNotes cobre ${next} de ${sol.length} passos da solution.`);
}

function validateLogicExpr(expr: unknown, switchIds: Set<string>, path: string, err: (m: string) => void): expr is LogicExpr {
  if (!isObj(expr) || !isStr(expr.op)) {
    err(`${path} deve ser uma expressão lógica válida.`);
    return false;
  }
  if (expr.op === 'var') {
    if (!isStr(expr.name) || !switchIds.has(expr.name)) {
      err(`${path}.name "${String(expr.name)}" não corresponde a nenhuma alavanca.`);
      return false;
    }
    return true;
  }
  if (expr.op === 'not') {
    return validateLogicExpr(expr.arg, switchIds, `${path}.arg`, err);
  }
  if (expr.op === 'and' || expr.op === 'or') {
    if (!Array.isArray(expr.args) || expr.args.length < 2) {
      err(`${path}.args deve ter ao menos 2 subexpressões.`);
      return false;
    }
    return expr.args.every((arg, i) => validateLogicExpr(arg, switchIds, `${path}.args[${i}]`, err));
  }
  err(`${path}.op "${String(expr.op)}" desconhecido. Use var, not, and ou or.`);
  return false;
}

function validateLogicLocks(l: Obj, err: (m: string) => void): void {
  const switches: Obj[] = Array.isArray(l.switches) ? l.switches : [];
  if (switches.length < 2) {
    err('switches precisa de ao menos 2 alavancas.');
    return;
  }
  const switchIds = new Set<string>();
  switches.forEach((sw, i) => {
    if (!isObj(sw) || !isStr(sw.id) || !isStr(sw.label) || !isStr(sw.symbol) || typeof sw.initial !== 'boolean') {
      err(`switches[${i}] precisa de id, label, symbol e initial (true/false).`);
      return;
    }
    if (switchIds.has(sw.id)) err(`switches[${i}].id "${sw.id}" está repetido.`);
    switchIds.add(sw.id);
  });

  const locks: Obj[] = Array.isArray(l.locks) ? l.locks : [];
  if (locks.length < 1) {
    err('locks precisa de ao menos 1 tranca.');
    return;
  }
  const lockIds = new Set<string>();
  let exprsValid = true;
  locks.forEach((lk, i) => {
    if (!isObj(lk) || !isStr(lk.id) || !isStr(lk.label) || !isStr(lk.ruleText)) {
      err(`locks[${i}] precisa de id, label e ruleText.`);
      exprsValid = false;
      return;
    }
    if (lockIds.has(lk.id)) err(`locks[${i}].id "${lk.id}" está repetido.`);
    lockIds.add(lk.id);
    if (!validateLogicExpr(lk.expr, switchIds, `locks[${i}].expr`, err)) exprsValid = false;
  });

  if (!isObj(l.solution)) {
    err('solution é obrigatória (objeto com estado de cada alavanca).');
    return;
  }
  for (const id of switchIds) {
    if (typeof l.solution[id] !== 'boolean') {
      err(`solution["${id}"] deve ser true ou false.`);
      exprsValid = false;
    }
  }
  if (Object.keys(l.solution).some((k) => !switchIds.has(k))) {
    err('solution contém alavancas que não existem em switches.');
    exprsValid = false;
  }

  if (exprsValid) {
    try {
      const spec = logicLocksSpec(l as LogicLocksLevel);
      const initResult = evaluateLocks(spec, initialSwitchState(spec));
      if (initResult.allOpen) err('O estado inicial das alavancas não pode já abrir todas as trancas.');
      const solResult = evaluateLocks(spec, l.solution);
      if (!solResult.allOpen) err('A solution não abre todas as trancas.');
    } catch (e) {
      err(`Não foi possível avaliar logic-locks: ${(e as Error).message}`);
    }
  }

  const notes: Obj[] = Array.isArray(l.solutionNotes) ? l.solutionNotes : [];
  const notedIds = new Set<string>();
  for (const n of notes) {
    if (!isObj(n) || !isStr(n.switchId) || !switchIds.has(n.switchId) || typeof n.value !== 'boolean' || !isStr(n.text)) {
      err('solutionNotes precisa de switchId válido, value (true/false) e text.');
      return;
    }
    if (l.solution[n.switchId] !== n.value) {
      err(`solutionNotes para "${n.switchId}" não bate com o valor em solution.`);
    }
    notedIds.add(n.switchId);
  }
  if (notedIds.size !== switchIds.size) {
    err(`solutionNotes deve explicar todas as ${switchIds.size} alavancas (explicadas: ${notedIds.size}).`);
  }

  if (isObj(l.reflection?.experiment) && l.reflection.experiment.type === 'flipSwitch') {
    if (!switchIds.has(l.reflection.experiment.switchId)) {
      err(`reflection.experiment.switchId "${String(l.reflection.experiment.switchId)}" não existe em switches.`);
    }
  }
}

function validateMemory(mg: Obj, err: (m: string) => void): void {
  if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
  if (!isStr(mg.source)) err('minigame.source é obrigatório: cite a fonte dos fatos da fase.');
  const pairs: Obj[] = Array.isArray(mg.pairs) ? mg.pairs : [];
  if (pairs.length < 3 || pairs.length > 8) err('minigame.pairs precisa de 3 a 8 pares.');
  pairs.forEach((p, i) => {
    if (!isObj(p) || !isStr(p.id) || !isStr(p.pattern) || !isStr(p.label) || !isStr(p.explanation)) {
      err(`minigame.pairs[${i}] precisa de id, pattern, label e explanation.`);
    } else longSentences(p.explanation).forEach((s) => err(`Frase longa demais na memória: "${s.slice(0, 50)}…"`));
  });
  const ids = pairs.map((p) => p?.id);
  if (new Set(ids).size !== ids.length) err('minigame.pairs tem id repetido.');
  const patterns = pairs.map((p) => p?.pattern);
  if (new Set(patterns).size !== patterns.length) err('minigame.pairs tem pattern repetido: cada par precisa de um desenho diferente.');
}

function checkListOp(op: Obj, at: string, itemIds: Set<string>, err: (m: string) => void): boolean {
  if (!isObj(op) || !['insert', 'remove', 'find'].includes(op.op)) {
    err(`${at}.op deve ser insert, remove ou find.`);
    return false;
  }
  if ((op.op === 'insert' || op.op === 'find') && !itemIds.has(op.item)) {
    err(`${at}.item "${String(op.item)}" não existe em items.`);
    return false;
  }
  if ((op.op === 'insert' || op.op === 'remove') && !isPosInt(op.at)) {
    err(`${at}.at deve ser uma posição (1, 2, 3...).`);
    return false;
  }
  return true;
}

function validateListFair(l: Obj, err: (m: string) => void): void {
  const items: Obj[] = Array.isArray(l.items) ? l.items : [];
  if (items.length < 3) err('items precisa de ao menos 3 peças.');
  items.forEach((it, i) => {
    if (!isObj(it) || !isStr(it.id) || !isStr(it.label) || !isStr(it.icon)) err(`items[${i}] precisa de id, label e icon.`);
  });
  const ids = new Set<string>(items.map((it) => it?.id));
  if (ids.size !== items.length) err('items tem id repetido.');
  const initial: unknown[] = Array.isArray(l.initial) ? l.initial : [];
  if (initial.length === 0) err('initial precisa de ao menos uma peça.');
  initial.forEach((x, i) => {
    if (!ids.has(x as string)) err(`initial[${i}] "${String(x)}" não existe em items.`);
  });
  if (!isPosInt(l.maxLength) || l.maxLength < initial.length) err('maxLength deve ser um inteiro maior ou igual ao tamanho de initial.');

  const missions: Obj[] = Array.isArray(l.missions) ? l.missions : [];
  if (missions.length === 0) err('missions precisa de ao menos uma missão.');
  missions.forEach((m, i) => {
    const at = `missions[${i}]`;
    if (!isObj(m) || !isStr(m.text)) return err(`${at} precisa de text.`);
    longSentences(m.text).forEach((s) => err(`Frase longa demais em ${at}: "${s.slice(0, 50)}…"`));
    if (m.type === 'edit') {
      if (!Array.isArray(m.target) || !m.target.every((x: unknown) => ids.has(x as string))) err(`${at}.target deve usar ids de items.`);
    } else if (m.type === 'find') {
      if (!ids.has(m.item)) err(`${at}.item "${String(m.item)}" não existe em items.`);
    } else err(`${at}.type deve ser edit ou find.`);
  });

  if (!Array.isArray(l.solutionNotes) || l.solutionNotes.length !== missions.length || !l.solutionNotes.every(isStr)) {
    err('solutionNotes precisa de uma frase por missão.');
  }
  const solution: unknown[] = Array.isArray(l.solution) ? l.solution : [];
  if (solution.length !== missions.length) return err('solution precisa de uma lista de operações por missão.');
  const okOps = solution.every(
    (ops, i) =>
      Array.isArray(ops) && ops.length > 0 && ops.every((op: Obj, j: number) => checkListOp(op, `solution[${i}][${j}]`, ids, err)),
  );
  if (!okOps || !isPosInt(l.maxLength)) return;

  const spec = listSpec(l as ListFairLevel);
  const first = spec.missions[0];
  if (first?.type === 'edit' && sameList(spec.initial, first.target)) err('A lista inicial já cumpre a primeira missão.');
  runAllMissions(spec, l.solution as ListOp[][]).done.forEach((ok, i) => {
    if (!ok) err(`A solution não cumpre a missão ${i + 1}.`);
  });
}

/** Tamanho do desenho dos grafos (viewBox 0 0 400 300). */
const GRAPH_W = 400;
const GRAPH_H = 300;

/** Confere vértices e arestas de um grafo desenhado. Devolve os ids, ou null se a lista de vértices for inválida. */
function checkGraph(g: unknown, at: string, withKm: boolean, err: (m: string) => void): Set<string> | null {
  if (!isObj(g) || !Array.isArray(g.vertices) || !Array.isArray(g.edges)) {
    err(`${at} precisa de vertices e edges.`);
    return null;
  }
  const vs: Obj[] = g.vertices;
  if (vs.length < 3) err(`${at}.vertices precisa de ao menos 3 vértices.`);
  vs.forEach((v, i) => {
    if (!isObj(v) || !isStr(v.id) || !isStr(v.label)) return err(`${at}.vertices[${i}] precisa de id e label.`);
    const inside = (n: unknown, max: number) => typeof n === 'number' && n >= 20 && n <= max - 20;
    if (!inside(v.x, GRAPH_W) || !inside(v.y, GRAPH_H)) {
      err(`${at}.vertices[${i}] precisa de x entre 20 e ${GRAPH_W - 20} e y entre 20 e ${GRAPH_H - 20}.`);
    }
  });
  const ids = new Set<string>(vs.map((v) => v?.id));
  if (ids.size !== vs.length) err(`${at}.vertices tem id repetido.`);
  const seen = new Set<string>();
  (g.edges as Obj[]).forEach((e, i) => {
    if (!isObj(e) || !ids.has(e.a) || !ids.has(e.b)) return err(`${at}.edges[${i}] deve ligar dois ids de vertices.`);
    if (e.a === e.b) err(`${at}.edges[${i}] liga um vértice a ele mesmo.`);
    if (withKm && !isPosInt(e.km)) err(`${at}.edges[${i}].km deve ser um inteiro maior que 0.`);
    const key = [e.a, e.b].sort().join('|');
    if (seen.has(key)) err(`${at}.edges[${i}] repete a ligação ${e.a}–${e.b}.`);
    seen.add(key);
  });
  return ids;
}

function validateGraphCount(mg: Obj, err: (m: string) => void): void {
  if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
  if (!isStr(mg.source)) err('minigame.source é obrigatório: cite a fonte dos lugares.');
  if (!isStr(mg.unplugged)) err('minigame.unplugged é obrigatório: descreva a atividade desplugada.');
  else longSentences(mg.unplugged).forEach((s) => err(`Frase longa demais em minigame.unplugged: "${s.slice(0, 50)}…"`));
  const ids = checkGraph(mg.graph, 'minigame.graph', false, err);
  if (!ids) return;
  const g = { vertices: [...ids], edges: mg.graph.edges as { a: string; b: string; km: number }[] };
  if (ids.size > 8) err('minigame.graph tem vértices demais: use até 8.');
  if (g.edges.length < 3) err('minigame.graph precisa de ao menos 3 arestas.');
  const degrees = g.vertices.map((v) => degree(g, v));
  const max = Math.max(...degrees);
  if (degrees.filter((d) => d === max).length !== 1) {
    err('minigame.graph precisa de um único vértice com mais ligações (a pergunta "quem tem mais ligações?" tem uma resposta só).');
  }
}

function validateRouteGraph(l: Obj, err: (m: string) => void): void {
  const ids = checkGraph(l.graph, 'graph', true, err);
  if (!ids) return;
  if (!ids.has(l.from)) err(`from "${String(l.from)}" não existe em graph.vertices.`);
  if (!ids.has(l.to)) err(`to "${String(l.to)}" não existe em graph.vertices.`);
  if (l.from === l.to) err('from e to precisam ser cidades diferentes.');
  if (!Array.isArray(l.solutionNotes) || l.solutionNotes.length === 0 || !l.solutionNotes.every(isStr)) {
    err('solutionNotes precisa de ao menos uma frase.');
  } else l.solutionNotes.forEach((t: string) => longSentences(t).forEach((s) => err(`Frase longa demais em solutionNotes: "${s.slice(0, 50)}…"`)));
  const sol: unknown[] = Array.isArray(l.solution) ? l.solution : [];
  if (sol.length < 2 || !sol.every((v) => ids.has(v as string))) return err('solution deve ser uma lista de ids de cidades.');
  if (errsInGraph(l)) return;

  const g = graphSpec(l as RouteGraphLevel);
  if (!isConnected(g)) err('graph precisa ser conectado: toda cidade deve ser alcançável.');
  if (sol[0] !== l.from || sol[sol.length - 1] !== l.to) err('solution precisa começar em from e terminar em to.');
  const info = routeInfo(g, sol as string[]);
  if (!info.ok) return err('solution usa uma estrada que não existe em graph.edges.');
  const best = shortestPath(g, l.from, l.to);
  if (best && info.total !== best.total) err(`solution soma ${info.total}, mas a menor rota soma ${best.total}.`);
  if (countShortest(g, l.from, l.to) > 1) err('Há mais de uma rota com a menor distância. Ajuste os números para haver uma só.');
  if (best && best.path.length === 2) err('A menor rota usa uma estrada só. Deixe o desafio com ao menos 2 estradas.');

  const exp = l.reflection?.experiment;
  if (exp !== undefined) {
    if (!isObj(exp) || exp.type !== 'closeRoad') return err('reflection.experiment deve ser { "type": "closeRoad", "a", "b" } neste motor.');
    if (!g.edges.some((e) => (e.a === exp.a && e.b === exp.b) || (e.a === exp.b && e.b === exp.a))) {
      return err(`reflection.experiment fecha a estrada ${String(exp.a)}–${String(exp.b)}, que não existe.`);
    }
    if (!shortestPath(withoutEdge(g, exp.a, exp.b), l.from, l.to)) err('reflection.experiment deixa a chegada sem caminho.');
  }
}

/** true se o grafo tem algum problema básico já apontado (para não rodar as contas num grafo quebrado). */
function errsInGraph(l: Obj): boolean {
  const g = l.graph;
  const ids = new Set<string>((g.vertices as Obj[]).map((v) => v?.id));
  return (g.edges as Obj[]).some((e) => !isObj(e) || !ids.has(e.a) || !ids.has(e.b) || !isPosInt(e.km)) || !ids.has(l.from) || !ids.has(l.to);
}

/** Confere `shuffle` de uma lista para ordenar: permutação dos índices e diferente da ordem certa. */
function checkShuffle(shuffle: unknown, n: number, at: string, err: (m: string) => void): void {
  if (!Array.isArray(shuffle) || !isPermutation(shuffle, n)) err(`${at}.shuffle deve ser uma permutação dos índices (0 a ${n - 1}).`);
  else if (shuffle.every((v, i) => v === i)) err(`${at}.shuffle não pode já estar na ordem correta.`);
}

function validateFlowchart(mg: Obj, err: (m: string) => void): void {
  if (!isStr(mg.instruction)) err('minigame.instruction é obrigatório.');
  if (!isStr(mg.source)) err('minigame.source é obrigatório.');
  if (!isStr(mg.start) || !isStr(mg.end)) err('minigame.start e minigame.end são obrigatórios.');
  const steps: Obj[] = Array.isArray(mg.steps) ? mg.steps : [];
  if (steps.length < 3 || steps.length > 7) err('minigame.steps precisa de 3 a 7 etapas.');
  steps.forEach((st, i) => {
    if (!isObj(st) || !isStr(st.text)) return err(`minigame.steps[${i}] precisa de text.`);
    longSentences(st.text).forEach((x) => err(`Frase longa demais no fluxograma: "${x.slice(0, 50)}…"`));
    if (st.decision !== undefined && (!isObj(st.decision) || !isStr(st.decision.no))) {
      err(`minigame.steps[${i}].decision precisa de no (o que fazer quando a resposta é não).`);
    }
  });
  const texts = steps.map((st) => st?.text);
  if (new Set(texts).size !== texts.length) err('minigame.steps tem etapas repetidas.');
  checkShuffle(mg.shuffle, steps.length, 'minigame', err);
}

function validateDecompose(l: Obj, err: (m: string) => void): void {
  if (!isStr(l.problem)) err('problem é obrigatório: o problema grande, em uma frase.');
  const parts: Obj[] = Array.isArray(l.parts) ? l.parts : [];
  if (parts.length < 2 || parts.length > SKILL_KINDS.length) err(`parts precisa de 2 a ${SKILL_KINDS.length} partes.`);
  parts.forEach((p, i) => {
    const at = `parts[${i}]`;
    if (!isObj(p) || !isStr(p.id) || !isStr(p.title) || !isStr(p.text) || !isStr(p.why)) {
      return err(`${at} precisa de id, title, text e why.`);
    }
    [p.text, p.why].forEach((t: string) => longSentences(t).forEach((x) => err(`Frase longa demais em ${at}: "${x.slice(0, 50)}…"`)));
    if (!isSkillKind(p.skill)) err(`${at}.skill deve ser ${SKILL_KINDS.join(', ')}.`);
    const t = p.task;
    if (!isObj(t) || !isStr(t.question)) return err(`${at}.task precisa de type e question.`);
    if (t.type === 'order') {
      const items: unknown[] = Array.isArray(t.items) ? t.items : [];
      if (items.length < 3 || !items.every(isStr)) err(`${at}.task.items precisa de ao menos 3 textos.`);
      if (new Set(items).size !== items.length) err(`${at}.task.items tem itens repetidos.`);
      checkShuffle(t.shuffle, items.length, `${at}.task`, err);
    } else if (t.type === 'choice') {
      const opts: Obj[] = Array.isArray(t.options) ? t.options : [];
      if (opts.length < 2 || opts.length > 4) err(`${at}.task.options precisa de 2 a 4 opções.`);
      opts.forEach((o, j) => {
        if (!isObj(o) || !isStr(o.text) || typeof o.correct !== 'boolean' || !isStr(o.feedback)) {
          err(`${at}.task.options[${j}] precisa de text, correct e feedback.`);
        }
      });
      if (opts.filter((o) => o?.correct === true).length !== 1) err(`${at}.task precisa de exatamente uma opção certa.`);
    } else err(`${at}.task.type deve ser order ou choice.`);
  });
  const ids = parts.map((p) => p?.id);
  if (new Set(ids).size !== ids.length) err('parts tem id repetido.');
  const skills = parts.map((p) => p?.skill);
  if (new Set(skills).size !== skills.length) err('parts: cada parte deve usar uma habilidade diferente.');
  if (!Array.isArray(l.solutionNotes) || l.solutionNotes.length !== parts.length || !l.solutionNotes.every(isStr)) {
    err('solutionNotes precisa de uma frase por parte.');
  }
}
