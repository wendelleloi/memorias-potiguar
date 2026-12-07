import type {
  LogicEvalResult,
  LogicExpr,
  LogicLocksSpec,
  LogicOp,
  LogicSentenceLock,
  SwitchState,
  TruthRow,
} from './types';

export const LOGIC_OPS: readonly LogicOp[] = ['not', 'and', 'or'];

export const LOGIC_OP_LABEL: Record<LogicOp, string> = {
  not: 'NÃO',
  and: 'E',
  or: 'OU',
};

/** Devolve o estado inicial das alavancas a partir da especificação. */
export function initialSwitchState(spec: LogicLocksSpec): SwitchState {
  const state: SwitchState = {};
  for (const sw of spec.switches) {
    state[sw.id] = sw.initial;
  }
  return state;
}

/** Alterna o estado de uma alavanca sem modificar o objeto original. */
export function toggleSwitch(state: SwitchState, switchId: string): SwitchState {
  if (!(switchId in state)) {
    throw new Error(`Alavanca desconhecida: "${switchId}".`);
  }
  return { ...state, [switchId]: !state[switchId] };
}

/** Coleta todos os nomes de variáveis referenciados por uma expressão lógica. */
export function collectVars(expr: LogicExpr): string[] {
  switch (expr.op) {
    case 'var':
      return [expr.name];
    case 'not':
      return collectVars(expr.arg);
    case 'and':
    case 'or':
      return expr.args.flatMap(collectVars);
  }
}

/** Avalia uma expressão lógica para um estado de alavancas. Função pura. */
export function evalExpr(expr: LogicExpr, state: SwitchState): boolean {
  switch (expr.op) {
    case 'var': {
      if (!(expr.name in state)) {
        throw new Error(`Alavanca desconhecida na expressão: "${expr.name}".`);
      }
      return Boolean(state[expr.name]);
    }
    case 'not':
      return !evalExpr(expr.arg, state);
    case 'and':
      return expr.args.length > 0 && expr.args.every((arg) => evalExpr(arg, state));
    case 'or':
      return expr.args.some((arg) => evalExpr(arg, state));
  }
}

/** Avalia todas as trancas para um estado de alavancas. */
export function evaluateLocks(spec: LogicLocksSpec, state: SwitchState): LogicEvalResult {
  const locks = spec.locks.map((lock) => ({
    id: lock.id,
    label: lock.label,
    open: evalExpr(lock.expr, state),
  }));
  const openCount = locks.filter((l) => l.open).length;
  return {
    locks,
    openCount,
    allOpen: locks.length > 0 && openCount === locks.length,
  };
}

/** Formata uma expressão lógica em português simples (usando rótulos das alavancas). */
export function formatExpr(expr: LogicExpr, labels: Record<string, string>): string {
  switch (expr.op) {
    case 'var':
      return labels[expr.name] ?? expr.name;
    case 'not': {
      const inner = formatExpr(expr.arg, labels);
      return expr.arg.op === 'var' ? `NÃO ${inner}` : `NÃO (${inner})`;
    }
    case 'and':
      return expr.args.map((a) => (a.op === 'or' ? `(${formatExpr(a, labels)})` : formatExpr(a, labels))).join(' E ');
    case 'or':
      return expr.args.map((a) => (a.op === 'and' ? `(${formatExpr(a, labels)})` : formatExpr(a, labels))).join(' OU ');
  }
}

/** Avalia se a frase booleana de um cadeado é verdadeira ou falsa a partir de suas partes. */
export function evalSentenceLock(lock: LogicSentenceLock): boolean {
  if (lock.op === 'not') {
    if (lock.parts.length !== 1) throw new Error(`Cadeado "${lock.id}" com NÃO precisa de exatamente 1 parte.`);
    return !lock.parts[0]!.value;
  }
  if (lock.parts.length !== 2) {
    throw new Error(`Cadeado "${lock.id}" com ${LOGIC_OP_LABEL[lock.op]} precisa de exatamente 2 partes.`);
  }
  const a = lock.parts[0]!.value;
  const b = lock.parts[1]!.value;
  return lock.op === 'and' ? a && b : a || b;
}

/** Tabela-verdade do operador lógico (usada na dica visual do cadeado). */
export function truthTableForOp(op: LogicOp): TruthRow[] {
  if (op === 'not') {
    return [
      { inputs: [true], result: false },
      { inputs: [false], result: true },
    ];
  }
  const pairs: [boolean, boolean][] = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ];
  return pairs.map(([a, b]) => ({
    inputs: [a, b],
    result: op === 'and' ? a && b : a || b,
  }));
}

/** Monta a frase completa do cadeado em texto simples (para leitura em voz alta e acessibilidade). */
export function formatSentenceLock(lock: LogicSentenceLock): string {
  if (lock.op === 'not') {
    const part = lock.parts[0]?.text ?? '';
    return lock.prefix ? `NÃO ${lock.prefix} ${part}` : `NÃO ${part}`;
  }
  const op = LOGIC_OP_LABEL[lock.op];
  return `${lock.parts[0]?.text ?? ''} ${op} ${lock.parts[1]?.text ?? ''}`;
}
