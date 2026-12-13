import assert from 'node:assert/strict';
import {
  assertAssignment, assertFormula, evaluateClause, evaluateFormula, evaluateLiteral, verifySolution,
  type Clause, type Formula, type Solution,
} from '../../src/algorithms/sat3.ts';
import { solve, type Algorithm } from '../../src/algorithms/solvers.ts';
import { tutorialFormula } from '../../src/levels/training.ts';
import { test } from '../test.ts';

const algorithms: readonly Algorithm[] = ['brute-force', 'backtracking', 'dpll'];

const signPatterns: readonly Solution[] = [
  [false, false, false], [false, false, true], [false, true, false], [false, true, true],
  [true, false, false], [true, false, true], [true, true, false], [true, true, true],
];
const unsat: Formula = {
  variableCount: 3,
  clauses: signPatterns.map(([a, b, c]): Clause => [
    { variable: 0, negated: a }, { variable: 1, negated: b }, { variable: 2, negated: c },
  ]),
};

function oracle(formula: Formula): Solution[] {
  // This truth table is independent of the shipped evaluator and search implementations.
  const solutions: Solution[] = [];
  for (let mask = 0; mask < 2 ** formula.variableCount; mask++) {
    const values = Array.from({ length: formula.variableCount }, (_, index) =>
      Math.floor(mask / 2 ** index) % 2 === 1);
    if (formula.clauses.every(clause => clause.some(({ variable, negated }) =>
      negated ? !values[variable] : values[variable]))) {
      solutions.push(values);
    }
  }
  return solutions;
}

function normalized(solutions: readonly Solution[]): string[] {
  return solutions.map(values => values.map(Number).join('')).sort();
}

function assertSolvers(formula: Formula) {
  const expected = oracle(formula);
  for (const algorithm of algorithms) {
    const result = solve(formula, algorithm);
    assert.equal(result.status, expected.length ? 'sat' : 'unsat', algorithm);
    assert.deepEqual(normalized(result.solutions), normalized(expected), algorithm);
    assert.ok(result.solutions.every(witness => verifySolution(formula, witness)));
  }
}

test('Evalúa signos y conserva el estado desconocido de un literal', () => {
  const negative = { variable: 0, negated: true };
  assert.equal(evaluateLiteral(negative, [true]), false);
  assert.equal(evaluateLiteral(negative, [false]), true);
  assert.equal(evaluateLiteral(negative, [null]), null);
  assert.throws(() => evaluateLiteral(negative, []), RangeError);
});

test('Distingue cláusulas verdaderas, falsas y pendientes con valores parciales', () => {
  const clause = tutorialFormula.clauses[0];
  assert.equal(evaluateClause(clause, [false, null, true]), null);
  assert.equal(evaluateClause(clause, [false, false, true]), false);
  assert.equal(evaluateClause(clause, [null, true, true]), true);
  assert.equal(evaluateFormula(tutorialFormula, [false, false, true]), false);
  assert.equal(evaluateFormula(tutorialFormula, [null, true, null]), true);
  assert.equal(verifySolution(tutorialFormula, [null, true, null]), false);
  assert.equal(verifySolution(tutorialFormula, [true, true, false]), true);
});

test('Rechaza asignaciones inválidas y densidad incorrecta', () => {
  for (const assignment of [[false], [false, 1, null], [false, undefined, null], Array(3), {}, null]) {
    assert.throws(() => assertAssignment(assignment, 3), TypeError);
    assert.throws(() => verifySolution(tutorialFormula, assignment), TypeError);
  }
});

test('Rechaza aridad, sintaxis, rangos y variables repetidas', () => {
  const [a, b, c] = tutorialFormula.clauses[0];
  const formula = (clause: unknown) => ({ variableCount: 3, clauses: [clause] });
  for (const invalid of [
    formula([a, b]), formula([a, b, c, a]), formula([a, a, b]),
    formula([{ variable: 3, negated: false }, b, c]),
    formula([{ variable: -1, negated: false }, b, c]),
    formula([{ variable: 0.5, negated: false }, b, c]),
    formula([{ variable: 0, negated: 'no' }, b, c]),
    formula(null), formula(Array(3)), { variableCount: -1, clauses: [] },
    { variableCount: 1.5, clauses: [] }, { variableCount: 3, clauses: null },
    { variableCount: 3, clauses: Array(1) },
  ]) {
    assert.throws(() => assertFormula(invalid), TypeError);
  }
});

test('Fuerza bruta enumera las ocho asignaciones distintas sin cláusulas', () => {
  const empty: Formula = { variableCount: 3, clauses: [] };
  assert.equal(evaluateFormula(empty, [null, null, null]), true);
  const result = solve(empty, 'brute-force');
  assert.deepEqual(result.solutions, signPatterns);
  assert.equal(result.metrics.assignmentsEvaluated, 8);
  assertSolvers(empty);
  assertSolvers({ variableCount: 0, clauses: [] });
});

test('El caso SAT verificado tiene exactamente seis soluciones', () => {
  const result = solve(tutorialFormula, 'brute-force');
  assert.equal(result.metrics.assignmentsEvaluated, 8);
  assert.equal(result.solutions.length, 6);
  assertSolvers(tutorialFormula);
});

test('Las ocho cláusulas de signos opuestos forman una fórmula UNSAT', () => {
  assert.equal(oracle(unsat).length, 0);
  assert.equal(solve(unsat, 'brute-force').metrics.assignmentsEvaluated, 8);
  assertSolvers(unsat);
});

test('Cada una de las ocho variantes tiene el testigo único previamente verificado', () => {
  for (const [index, witness] of signPatterns.entries()) {
    const variant = { ...unsat, clauses: unsat.clauses.filter((_, position) => position !== index) };
    assert.deepEqual(oracle(variant), [witness]);
    assertSolvers(variant);
  }
});

test('DPLL propaga unidades, conserva variables libres y devuelve métricas coherentes', () => {
  const freeVariableCase = { ...tutorialFormula, variableCount: 4 };
  assertSolvers(freeVariableCase);
  assert.equal(oracle(freeVariableCase).length, 12);
  const { metrics } = solve(tutorialFormula, 'dpll');
  assert.ok(metrics.unitPropagations > 0);
  assert.ok(metrics.elapsedMs >= 0 && Number.isFinite(metrics.elapsedMs));
  assert.equal(metrics.operations,
    metrics.nodesVisited + metrics.clauseChecks + metrics.literalChecks + metrics.assignmentWrites);
  assert.ok(metrics.assignmentsEvaluated <= solve(tutorialFormula, 'brute-force').metrics.assignmentsEvaluated);
});

test('Un presupuesto agotado conserva testigos parciales y produce un estado indeterminado', () => {
  for (const algorithm of algorithms) {
    const interrupted = solve(unsat, algorithm, { maxNodes: 0 });
    assert.equal(interrupted.status, 'indeterminate');
    assert.equal(interrupted.metrics.nodesVisited, 0);
    assert.deepEqual(interrupted.solutions, []);
  }
  const limited = solve(tutorialFormula, 'brute-force', { maxNodes: 1 });
  assert.equal(limited.status, 'indeterminate');
  assert.deepEqual(limited.solutions, [[false, false, false]]);
  assert.equal(solve(unsat, 'brute-force', { maxNodes: 8 }).status, 'unsat');
  assert.throws(() => solve(unsat, 'dpll', { maxNodes: -1 }), RangeError);
});

test('Contrasta 96 fórmulas generadas con semillas fijas contra un oráculo exhaustivo', () => {
  for (const seed of [7, 42, 603]) {
    let state = seed;
    const next = (limit: number) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return Math.floor((state / 2 ** 32) * limit);
    };
    for (let iteration = 0; iteration < 32; iteration++) {
      const variableCount = 3 + next(5);
      const clauses = Array.from({ length: next(31) }, (): Clause => {
        const variables = Array.from({ length: variableCount }, (_, index) => index);
        const literal = () => ({
          variable: variables.splice(next(variables.length), 1)[0],
          negated: next(2) === 1,
        });
        return [literal(), literal(), literal()];
      });
      assert.doesNotThrow(() => assertSolvers({ variableCount, clauses }), `Semilla ${seed}, caso ${iteration}`);
    }
  }
});
