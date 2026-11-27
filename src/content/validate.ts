import { DIRS, OPS, parseGrid, run, type Op } from '../core';
import { gridSpec } from './spec';
import type { ProgramGridLevel } from './types';

/** Motores com implementação. Mantenha em sincronia com EngineId e src/engines/index.ts. */
const IMPLEMENTED_ENGINES = ['program-grid'];
const GRID_CHARS = new Set(['#', '.', 'S', 'K', 'D', 'E']);
const HINT_TYPES = ['concept', 'visual', 'solution'];
/** Frases longas dificultam a leitura em voz alta no 5º ano. */
const MAX_WORDS_PER_SENTENCE = 25;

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
  const texts: string[] = [l.goal, l.story?.place, ...(Array.isArray(l.story?.intro) ? l.story.intro : [])].filter(isStr);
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
  } else err(`Tipo de minijogo desconhecido: "${String(mg.type)}".`);

  // Reflexão, álbum, avaliação
  if (!isObj(l.reflection) || !isStr(l.reflection.question) || !isStr(l.reflection.prompt)) err('reflection precisa de question e prompt.');
  if (!isObj(l.album) || !isStr(l.album.title) || !isStr(l.album.text) || !isStr(l.album.art)) err('album precisa de title, text e art.');
  if (!isObj(l.assessment) || !Array.isArray(l.assessment.rubric) || l.assessment.rubric.length !== 3) err('assessment.rubric deve ter 3 níveis.');
  if (!isObj(l.assessment) || !Array.isArray(l.assessment.discussion) || l.assessment.discussion.length < 1) err('assessment.discussion precisa de ao menos 1 pergunta.');

  if (l.engine === 'program-grid') validateProgramGrid(l, err);
  return errs;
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
