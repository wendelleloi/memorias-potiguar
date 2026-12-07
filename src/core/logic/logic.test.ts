import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  collectVars,
  evalExpr,
  evalSentenceLock,
  evaluateLocks,
  formatExpr,
  formatSentenceLock,
  initialSwitchState,
  toggleSwitch,
  truthTableForOp,
} from './evaluator';
import type { LogicLocksSpec, LogicSentenceLock } from './types';

const SPEC: LogicLocksSpec = {
  switches: [
    { id: 'sino', label: 'Sino', symbol: 'A', initial: false },
    { id: 'lamparina', label: 'Lamparina', symbol: 'B', initial: false },
    { id: 'bandeira', label: 'Bandeira', symbol: 'C', initial: false },
  ],
  locks: [
    {
      id: 't1',
      label: 'Tranca 1',
      ruleText: 'Abre quando o Sino NÃO está ligado.',
      expr: { op: 'not', arg: { op: 'var', name: 'sino' } },
    },
    {
      id: 't2',
      label: 'Tranca 2',
      ruleText: 'Abre quando a Lamparina E a Bandeira estão ligadas.',
      expr: { op: 'and', args: [{ op: 'var', name: 'lamparina' }, { op: 'var', name: 'bandeira' }] },
    },
    {
      id: 't3',
      label: 'Tranca 3',
      ruleText: 'Abre quando o Sino OU a Lamparina está ligado.',
      expr: { op: 'or', args: [{ op: 'var', name: 'sino' }, { op: 'var', name: 'lamparina' }] },
    },
  ],
};

describe('core/logic', () => {
  it('avalia NOT, AND e OR corretamente', () => {
    const state = { a: true, b: false };
    assert.equal(evalExpr({ op: 'var', name: 'a' }, state), true);
    assert.equal(evalExpr({ op: 'not', arg: { op: 'var', name: 'a' } }, state), false);
    assert.equal(evalExpr({ op: 'not', arg: { op: 'var', name: 'b' } }, state), true);
    assert.equal(evalExpr({ op: 'and', args: [{ op: 'var', name: 'a' }, { op: 'var', name: 'b' }] }, state), false);
    assert.equal(evalExpr({ op: 'or', args: [{ op: 'var', name: 'a' }, { op: 'var', name: 'b' }] }, state), true);
  });

  it('avalia expressões compostas (aninhadas)', () => {
    const expr = {
      op: 'and' as const,
      args: [
        { op: 'not' as const, arg: { op: 'var' as const, name: 'a' } },
        { op: 'or' as const, args: [{ op: 'var' as const, name: 'b' }, { op: 'var' as const, name: 'c' }] },
      ],
    };
    assert.equal(evalExpr(expr, { a: false, b: false, c: true }), true);
    assert.equal(evalExpr(expr, { a: true, b: true, c: true }), false);
    assert.equal(evalExpr(expr, { a: false, b: false, c: false }), false);
  });

  it('rejeita variável inexistente', () => {
    assert.throws(() => evalExpr({ op: 'var', name: 'x' }, { a: true }), /desconhecida/);
  });

  it('toggleSwitch retorna novo objeto sem mutar o original', () => {
    const init = initialSwitchState(SPEC);
    const next = toggleSwitch(init, 'lamparina');
    assert.equal(init.lamparina, false);
    assert.equal(next.lamparina, true);
    assert.throws(() => toggleSwitch(init, 'inexistente'), /desconhecida/);
  });

  it('evaluateLocks identifica estado inicial, erro instrutivo e vitória única', () => {
    const init = evaluateLocks(SPEC, initialSwitchState(SPEC));
    assert.equal(init.allOpen, false);
    assert.equal(init.openCount, 1); // apenas Tranca 1 (NÃO Sino)

    // Erro instrutivo: ligar o Sino abre Tranca 3, mas fecha Tranca 1
    const withSino = evaluateLocks(SPEC, { sino: true, lamparina: true, bandeira: true });
    assert.equal(withSino.allOpen, false);
    assert.equal(withSino.locks[0]?.open, false);

    // Solução única
    const win = evaluateLocks(SPEC, { sino: false, lamparina: true, bandeira: true });
    assert.equal(win.allOpen, true);
    assert.equal(win.openCount, 3);
  });

  it('collectVars e formatExpr funcionam em expressões simples e compostas', () => {
    const labels = { sino: 'Sino', lamparina: 'Lamparina', bandeira: 'Bandeira' };
    assert.deepEqual(collectVars(SPEC.locks[1]!.expr), ['lamparina', 'bandeira']);
    assert.equal(formatExpr(SPEC.locks[0]!.expr, labels), 'NÃO Sino');
    assert.equal(formatExpr(SPEC.locks[1]!.expr, labels), 'Lamparina E Bandeira');
    assert.equal(formatExpr(SPEC.locks[2]!.expr, labels), 'Sino OU Lamparina');
  });

  it('avalia cadeados com frases (NÃO, E e OU)', () => {
    const naoLock: LogicSentenceLock = {
      id: 'c1',
      label: 'Cadeado 1',
      op: 'not',
      prefix: 'é verdade que a',
      parts: [{ text: 'Lei Áurea veio antes de 1883.', value: false, why: 'A Lei Áurea é de 1888.' }],
    };
    const eLock: LogicSentenceLock = {
      id: 'c2',
      label: 'Cadeado 2',
      op: 'and',
      parts: [
        { text: 'Mossoró fica no RN', value: true, why: 'Fica no Oeste Potiguar.' },
        { text: 'aboliu a escravidão em 1883.', value: true, why: 'Em 30 de setembro de 1883.' },
      ],
    };
    const ouLock: LogicSentenceLock = {
      id: 'c3',
      label: 'Cadeado 3',
      op: 'or',
      parts: [
        { text: 'Mossoró fica em Pernambuco', value: false, why: 'Não fica em Pernambuco.' },
        { text: 'fica no Rio Grande do Norte.', value: true, why: 'Fica no RN.' },
      ],
    };

    assert.equal(evalSentenceLock(naoLock), true);
    assert.equal(evalSentenceLock(eLock), true);
    assert.equal(evalSentenceLock(ouLock), true);
    assert.equal(formatSentenceLock(naoLock), 'NÃO é verdade que a Lei Áurea veio antes de 1883.');
    assert.equal(formatSentenceLock(eLock), 'Mossoró fica no RN E aboliu a escravidão em 1883.');
    assert.equal(formatSentenceLock(ouLock), 'Mossoró fica em Pernambuco OU fica no Rio Grande do Norte.');

    assert.equal(
      evalSentenceLock({
        ...eLock,
        parts: [eLock.parts[0]!, { text: 'parte falsa', value: false, why: 'falsa' }],
      }),
      false,
    );
    assert.throws(() => evalSentenceLock({ ...naoLock, parts: [] }), /1 parte/);
    assert.throws(() => evalSentenceLock({ ...eLock, parts: [eLock.parts[0]!] }), /2 partes/);
  });

  it('gera tabela-verdade para NÃO, E e OU', () => {
    assert.deepEqual(
      truthTableForOp('not').map((r) => r.result),
      [false, true],
    );
    assert.deepEqual(
      truthTableForOp('and').map((r) => r.result),
      [true, false, false, false],
    );
    assert.deepEqual(
      truthTableForOp('or').map((r) => r.result),
      [true, true, true, false],
    );
  });
});
