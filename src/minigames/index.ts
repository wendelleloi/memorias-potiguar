import type { Minigame } from '../content/types';
import { mountFlowchart } from './flowchart';
import { mountGraphCount } from './graph-count';
import { mountMath } from './math';
import { mountMemory } from './memory';
import { mountTimeline } from './timeline';
import { mountTrueFalse } from './truefalse';
import type { MinigameContext } from './types';

/** Monta o minijogo certo conforme `minigame.type`. Novos tipos: acrescente um case (o TS avisa se faltar). */
export function mountMinigame(host: HTMLElement, spec: Minigame, ctx: MinigameContext): void {
  switch (spec.type) {
    case 'timeline':
      return mountTimeline(host, spec, ctx);
    case 'truefalse':
      return mountTrueFalse(host, spec, ctx);
    case 'math':
      return mountMath(host, spec, ctx);
    case 'memory':
      return mountMemory(host, spec, ctx);
    case 'graph-count':
      return mountGraphCount(host, spec, ctx);
    case 'flowchart':
      return mountFlowchart(host, spec, ctx);
  }
}
export type { MinigameContext } from './types';
