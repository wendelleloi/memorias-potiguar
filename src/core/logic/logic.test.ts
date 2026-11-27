import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { collectVars, evalExpr, evaluateLocks, formatExpr, initialSwitchState, toggleSwitch } from './evaluator';
import type { LogicLocksSpec } from './types';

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
});
