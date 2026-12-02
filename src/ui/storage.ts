import { emptyProgress, parseProgress, type Progress } from '../core';

/** Só a lista de fases concluídas, no próprio navegador. Nada sobre o aluno (AGENTS: sem dados pessoais). */
const KEY = 'memorias-potiguar:progresso:v1';

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseProgress(JSON.parse(raw)) : emptyProgress();
  } catch {
    return emptyProgress(); // navegador sem localStorage ou dado quebrado: começa do zero
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Sem espaço ou modo privado: o jogo continua, só não guarda.
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nada a fazer
  }
}
