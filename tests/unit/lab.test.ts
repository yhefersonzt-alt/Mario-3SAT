import assert from 'node:assert/strict';
import { compare, contradiction, describeAssignment, formulaText, parseFormula } from '../../src/lab/experiment.ts';
import { formulas } from '../../src/world/formulas.ts';
import { test } from '../test.ts';

test('El editor conserva variables, signos y cláusulas de ambos mundos', () => {
  for (const formula of [...formulas, contradiction]) {
    assert.deepEqual(parseFormula(formulaText(formula)), formula);
  }
  assert.deepEqual(parseFormula(' 1 2 -3\r\n-1\t2 3\n'), parseFormula('1 2 -3\n-1 2 3'));
});

test('El laboratorio rechaza sintaxis, duplicados y entradas fuera del límite', () => {
  for (const text of ['', '1 2', '0 2 3', '1 2 3 4', '1 2 13', '1 -1 3', '1 2 3.5', '1 2 3\n'.repeat(33)]) {
    assert.throws(() => parseFormula(text));
  }
  assert.throws(() => compare({ ...formulas[0], variableCount: 13 }));
});

test('La asignación incorrecta y la incompleta se distinguen de una instancia UNSAT', () => {
  assert.equal(describeAssignment(formulas[0], [null, true, null]).state, 'Incompleta');
  assert.equal(describeAssignment(formulas[0], [true, false, false]).state, 'Incorrecta');
  assert.equal(describeAssignment(formulas[0], [true, true, false]).state, 'Satisfactoria');
  for (const result of compare(formulas[0])) {
    assert.equal(result.solutions.length, 6);
    assert.equal(result.status, 'sat');
  }
  for (const result of compare(contradiction)) {
    assert.equal(result.status, 'unsat');
    assert.equal(result.solutions.length, 0);
  }
});

test('La comparación termina incluso con variables libres hasta X12', () => {
  const formula = parseFormula('1 2 -12');
  const results = compare(formula);
  assert.equal(results.length, 3);
  for (const result of results) {
    assert.equal(result.solutions.length, 7 * 2 ** 9);
    assert.equal(result.status, 'sat');
  }
});
