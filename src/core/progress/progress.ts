/**
 * Progresso do aluno: quais fases terminou, quais estão abertas e quais habilidades conquistou.
 * Lógica pura. Guardar no navegador fica em `ui/storage.ts`. Nada sobre o aluno, só ids de fases.
 */

/** O mínimo de uma fase que o progresso precisa conhecer. */
export interface ProgressLevel {
  id: string;
  order: number;
  city: string;
  title: string;
  skills: { code: string; label: string; verify?: boolean }[];
  interdisciplinary: string[];
}

export interface Progress {
  /** Ids das fases concluídas (chegaram à tela final). */
  done: string[];
}

export type LevelStatus = 'done' | 'open' | 'locked';

export const emptyProgress = (): Progress => ({ done: [] });

/** Lê o que veio do navegador sem confiar no formato: qualquer coisa estranha vira progresso vazio. */
export function parseProgress(raw: unknown): Progress {
  if (typeof raw !== 'object' || raw === null) return emptyProgress();
  const done = (raw as { done?: unknown }).done;
  if (!Array.isArray(done)) return emptyProgress();
  return { done: [...new Set(done.filter((d): d is string => typeof d === 'string' && d.length > 0))] };
}

export function markDone(p: Progress, id: string): Progress {
  return p.done.includes(id) ? p : { done: [...p.done, id] };
}

const byOrder = <T extends { order: number }>(levels: readonly T[]): T[] =>
  levels.slice().sort((a, b) => a.order - b.order);

/** A primeira fase começa aberta; cada fase concluída abre a seguinte. Ids desconhecidos são ignorados. */
export function levelStatuses(levels: readonly { id: string; order: number }[], p: Progress): Map<string, LevelStatus> {
  const done = new Set(p.done);
  const out = new Map<string, LevelStatus>();
  let previousDone = true;
  for (const l of byOrder(levels)) {
    out.set(l.id, done.has(l.id) ? 'done' : previousDone ? 'open' : 'locked');
    previousDone = done.has(l.id);
  }
  return out;
}

export interface SkillEntry {
  code: string;
  label: string;
  verify: boolean;
  /** Fase onde a habilidade aparece primeiro. */
  order: number;
  city: string;
  title: string;
  interdisciplinary: string[];
  conquered: boolean;
}

/**
 * Uma linha por habilidade (código + nome), na ordem das fases. O mesmo código pode aparecer com nomes diferentes
 * (ex.: sequência na Fase 1 e repetição na Fase 3). Conquistada se alguma fase com ela foi concluída.
 */
export function skillEntries(levels: readonly ProgressLevel[], p: Progress): SkillEntry[] {
  const done = new Set(p.done);
  const out = new Map<string, SkillEntry>();
  for (const l of byOrder(levels)) {
    for (const s of l.skills) {
      const key = `${s.code}|${s.label}`;
      const seen = out.get(key);
      if (seen) {
        seen.conquered ||= done.has(l.id);
        continue;
      }
      out.set(key, {
        code: s.code,
        label: s.label,
        verify: s.verify !== false,
        order: l.order,
        city: l.city,
        title: l.title,
        interdisciplinary: l.interdisciplinary,
        conquered: done.has(l.id),
      });
    }
  }
  return [...out.values()];
}

/** Trajeto do aluno: as fases concluídas na ordem em que foram concluídas (ids desconhecidos ficam de fora). */
export function journey<T extends { id: string }>(levels: readonly T[], p: Progress): T[] {
  const byId = new Map(levels.map((l) => [l.id, l]));
  return p.done.flatMap((id) => {
    const l = byId.get(id);
    return l ? [l] : [];
  });
}
