import {
  assertFormula, evaluateClause, verifySolution, type Formula, type Truth,
} from '../algorithms/sat3.ts';

export type GoalResult = 'incomplete' | 'invalid' | 'won' | 'ignored';

export function createSession(formula: Formula) {
  assertFormula(formula);
  if (!formula.variableCount || !formula.clauses.length) {
    throw new TypeError('El nivel debe tener variables y cláusulas.');
  }
  let id = 0;
  let completed = false;
  let values: Truth[] = [];

  function reset(): number {
    id++;
    completed = false;
    values = Array<Truth>(formula.variableCount).fill(null);
    return id;
  }
  reset();

  return {
    reset,
    cycle(run: number, variable: number): boolean {
      if (run !== id || completed || !Number.isInteger(variable) || variable < 0 || variable >= values.length) {
        return false;
      }
      values[variable] = values[variable] !== true;
      return true;
    },
    reachGoal(run: number): GoalResult {
      if (run !== id || completed) return 'ignored';
      if (values.includes(null)) return 'incomplete';
      if (!verifySolution(formula, values)) return 'invalid';
      completed = true;
      return 'won';
    },
    snapshot() {
      return {
        run: id,
        completed,
        values: [...values] as readonly Truth[],
        clauses: formula.clauses.map(clause => evaluateClause(clause, values)),
      };
    },
  };
}

export type GameSession = ReturnType<typeof createSession>;
