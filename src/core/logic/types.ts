/** Expressão lógica pura (dado JSON, nunca código executável). */
export type LogicExpr =
  | { op: 'var'; name: string }
  | { op: 'not'; arg: LogicExpr }
  | { op: 'and'; args: LogicExpr[] }
  | { op: 'or'; args: LogicExpr[] };

export interface LogicSwitch {
  id: string;
  label: string;
  /** Símbolo curto para nunca depender só de cor (ex.: "A", "B", "C"). */
  symbol: string;
  initial: boolean;
}

export interface LogicLock {
  id: string;
  label: string;
  /** Explicação curta da regra para leitura em voz alta. */
  ruleText: string;
  expr: LogicExpr;
}

export interface LogicLocksSpec {
  switches: LogicSwitch[];
  locks: LogicLock[];
}

export type SwitchState = Record<string, boolean>;

export interface LockEvalResult {
  id: string;
  label: string;
  open: boolean;
}

export interface LogicEvalResult {
  locks: LockEvalResult[];
  openCount: number;
  allOpen: boolean;
}

export type LogicOp = 'not' | 'and' | 'or';

/** Parte (proposição simples) dentro de uma frase lógica de cadeado. */
export interface LogicSentencePart {
  text: string;
  value: boolean;
  /** Explicação curta sobre por que esta parte é verdadeira ou falsa. */
  why: string;
}

/** Cadeado com frase booleana usando NÃO, E ou OU. */
export interface LogicSentenceLock {
  id: string;
  label: string;
  op: LogicOp;
  /** Texto opcional logo após "NÃO" (ex.: "é verdade que a"). */
  prefix?: string;
  /** 1 parte para `not`, 2 partes para `and` e `or`. */
  parts: LogicSentencePart[];
}

export interface TruthRow {
  inputs: boolean[];
  result: boolean;
}
