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
