import type {
  TrackCmd,
  TrackEvent,
  TrackMap,
  TrackRunResult,
  TrackSpec,
  TrackState,
  TrackTraceEntry,
} from './types';

const DEFAULT_MAX_STEPS = 100;

/** Lê os tanques. Lança Error com mensagem em português se a pista for inválida. */
export function parseTrack(spec: TrackSpec): TrackMap {
  const chars = spec.tanks.split('');
  if (chars.length < 2) throw new Error('A pista precisa de ao menos 2 tanques.');
  const bad = chars.find((c) => c !== '.' && c !== 'T');
  if (bad) throw new Error(`Caractere inválido na pista: "${bad}". Use "." (vazio) ou "T" (com sal).`);
  const salt = chars.map((c) => c === 'T');
  const totalSalt = salt.filter(Boolean).length;
  if (totalSalt === 0) throw new Error('A pista precisa de ao menos um tanque com sal (T).');
  return { length: chars.length, salt, totalSalt };
}

export function initialTrackState(map: TrackMap): TrackState {
  return { pos: 0, remaining: [...map.salt], taken: 0 };
}

/** Executa UM comando simples. Função pura: não altera `state`. */
export function stepTrack(
  map: TrackMap,
  state: TrackState,
  op: 'forward' | 'collect',
): { state: TrackState; event: TrackEvent; fail: boolean } {
  if (op === 'forward') {
    if (state.pos + 1 >= map.length) return { state, event: { type: 'bump' }, fail: true };
    return { state: { ...state, pos: state.pos + 1 }, event: { type: 'move' }, fail: false };
  }
  if (!state.remaining[state.pos]) return { state, event: { type: 'empty' }, fail: true };
  const remaining = [...state.remaining];
  remaining[state.pos] = false;
  return { state: { ...state, remaining, taken: state.taken + 1 }, event: { type: 'collect' }, fail: false };
}

/**
 * Executa o programa e devolve o "filme" (trace) para a interface animar.
 * Coletar todo o sal encerra com sucesso, mesmo que sobrem comandos.
 * `maxSteps` conta comandos executados e voltas de repetição, então laços aninhados não travam o jogo.
 */
export function runTrack(spec: TrackSpec, program: readonly TrackCmd[]): TrackRunResult {
  const map = parseTrack(spec);
  const max = spec.maxSteps ?? DEFAULT_MAX_STEPS;
  let state = initialTrackState(map);
  const trace: TrackTraceEntry[] = [];
  let ticks = 0;
  let status: TrackRunResult['status'] = 'incomplete';
  let reason: TrackRunResult['reason'] = null;

  const stop = (s: 'success' | 'error', r: TrackEvent | null): true => {
    status = s;
    reason = r;
    return true;
  };
  /** Gasta uma unidade do limite. Devolve true se o limite estourou. */
  const tick = (): boolean => (++ticks > max ? stop('error', { type: 'limit' }) : false);

  /** Executa uma lista de blocos. Devolve true quando a execução deve parar. */
  const exec = (list: readonly TrackCmd[], path: number[]): boolean => {
    for (let i = 0; i < list.length; i++) {
      const cmd = list[i] as TrackCmd;
      const here = [...path, i];
      if (cmd.op === 'repeat') {
        for (let k = 0; k < cmd.times; k++) {
          if (tick() || exec(cmd.body, here)) return true;
        }
        continue;
      }
      if (tick()) return true;
      if (cmd.op === 'ifSalt') {
        const salt = Boolean(state.remaining[state.pos]);
        trace.push({ path: here, op: 'ifSalt', before: state, after: state, ev: { type: 'check', salt } });
        if (salt && exec(cmd.then, here)) return true;
        continue;
      }
      const out = stepTrack(map, state, cmd.op);
      trace.push({ path: here, op: cmd.op, before: state, after: out.state, ev: out.event });
      state = out.state;
      if (out.fail) return stop('error', out.event);
      if (state.taken === map.totalSalt) return stop('success', null);
    }
    return false;
  };

  exec(program, []);
  return { trace, status, reason, final: state };
}
