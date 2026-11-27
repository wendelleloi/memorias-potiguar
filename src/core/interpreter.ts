import { DELTA, initialState, parseGrid, tileAt, turn } from './grid';
import type { AgentState, GridMap, GridSpec, Op, RunResult, StepOutcome, TraceEntry } from './types';

const DEFAULT_MAX_STEPS = 100;

/** Executa UM comando. Função pura: não altera `state`. */
export function step(map: GridMap, state: AgentState, op: Op): StepOutcome {
  switch (op) {
    case 'turnLeft':
      return { state: { ...state, dir: turn(state.dir, 'left') }, event: { type: 'turn', side: 'left' }, fail: false };
    case 'turnRight':
      return { state: { ...state, dir: turn(state.dir, 'right') }, event: { type: 'turn', side: 'right' }, fail: false };
    case 'forward': {
      const [dx, dy] = DELTA[state.dir];
      const nx = state.x + dx;
      const ny = state.y + dy;
      const t = tileAt(map, nx, ny);
      if (t === '#') return { state, event: { type: 'bump', what: 'wall' }, fail: true };
      if (t === 'D' && !state.hasKey) return { state, event: { type: 'bump', what: 'door' }, fail: true };
      return { state: { ...state, x: nx, y: ny }, event: { type: 'move' }, fail: false };
    }
    case 'pickKey': {
      if (tileAt(map, state.x, state.y) === 'K' && !state.hasKey) {
        return { state: { ...state, hasKey: true }, event: { type: 'pick' }, fail: false };
      }
      return { state, event: { type: 'nothing' }, fail: false };
    }
  }
}

/**
 * Executa o programa inteiro e devolve o "filme" (trace) para a interface animar.
 * Chegar à saída encerra com sucesso, mesmo que sobrem comandos.
 * Quando houver laços (Fase 3), o limite de passos (`maxSteps`) protege contra repetição infinita.
 */
export function run(spec: GridSpec, program: readonly Op[]): RunResult {
  const map = parseGrid(spec);
  const max = spec.maxSteps ?? DEFAULT_MAX_STEPS;
  let state = initialState(map, spec);
  const trace: TraceEntry[] = [];
  let status: RunResult['status'] = 'incomplete';
  let reason: RunResult['reason'] = null;

  for (let i = 0; i < program.length; i++) {
    if (trace.length >= max) {
      status = 'error';
      reason = { type: 'limit' };
      break;
    }
    const op = program[i] as Op;
    const out = step(map, state, op);
    trace.push({ i, op, before: state, after: out.state, ev: out.event });
    state = out.state;
    if (out.fail) {
      status = 'error';
      reason = out.event;
      break;
    }
    if (tileAt(map, state.x, state.y) === 'E') {
      status = 'success';
      break;
    }
  }
  return { trace, status, reason, final: state };
}
