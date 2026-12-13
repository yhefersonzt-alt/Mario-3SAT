import { assertFormula, evaluateClause, verifySolution, type Assignment, type Clause, type Formula } from '../algorithms/sat3.ts';
import { solve, type Algorithm } from '../algorithms/solvers.ts';

export const algorithms: Record<Algorithm, string> = {
  'brute-force': 'Fuerza bruta',
  backtracking: 'Backtracking',
  dpll: 'DPLL',
};

export function parseFormula(text: string): Formula {
  const lines = text.trim().split(/\r?\n/);
  if (!text.trim() || lines.length > 32) throw Error('Escribe entre 1 y 32 cláusulas.');
  let variableCount = 0;
  const clauses = lines.map((line, index): Clause => {
    const tokens = line.trim().split(/\s+/);
    if (tokens.length !== 3 || tokens.some(token => !/^-?(?:[1-9]|1[0-2])$/.test(token))) {
      throw Error(`Fila ${index + 1} inválida. Usa tres enteros de ±1 a ±12 separados por espacios.`);
    }
    const literals = tokens.map(Number).map(number => {
      variableCount = Math.max(variableCount, Math.abs(number));
      return { variable: Math.abs(number) - 1, negated: number < 0 };
    });
    return [literals[0], literals[1], literals[2]];
  });
  const formula = { variableCount, clauses };
  assertFormula(formula);
  return formula;
}

export function formulaText(formula: Formula): string {
  return formula.clauses.map(clause => clause.map(({ variable, negated }) =>
    (variable + 1) * (negated ? -1 : 1)).join(' ')).join('\n');
}

// Each disjunction excludes one assignment, covering all 2³ combinations.
export const contradiction = parseFormula('1 2 3\n1 2 -3\n1 -2 3\n1 -2 -3\n-1 2 3\n-1 2 -3\n-1 -2 3\n-1 -2 -3');

export function describeAssignment(formula: Formula, values: Assignment) {
  const valid = verifySolution(formula, values);
  const clauses = formula.clauses.map(clause => evaluateClause(clause, values));
  const state = values.includes(null) ? 'Incompleta' : valid ? 'Satisfactoria' : 'Incorrecta';
  return { clauses, state, satisfied: clauses.filter(Boolean).length };
}

export function compare(formula: Formula) {
  assertFormula(formula);
  if (formula.variableCount > 12 || formula.clauses.length > 32) {
    throw Error('El laboratorio admite hasta 12 variables y 32 cláusulas.');
  }
  // A complete binary decision tree for n variables has at most 2^(n+1)-1 nodes.
  const maxNodes = 2 ** (formula.variableCount + 1) - 1;
  const results = (Object.keys(algorithms) as Algorithm[]).map(algorithm => {
    const result = solve(formula, algorithm, { maxNodes });
    return { algorithm, ...result };
  });
  const keys = results.map(result => result.solutions.map(solution => solution.map(Number).join('')).sort());
  for (const [index, result] of results.entries()) {
    if (result.status !== results[0].status || keys[index].length !== keys[0].length
      || keys[index].some((key, i) => key !== keys[0][i])
      || result.solutions.some(solution => !verifySolution(formula, solution))) {
      throw Error('Los algoritmos discrepan o devolvieron un testigo inválido.');
    }
  }
  return results;
}
