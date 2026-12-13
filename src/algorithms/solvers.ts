import { createSearchMetrics, type SearchMetrics } from '../analytics/search-metrics.ts';
import { assertFormula, evaluateLiteral, type Assignment, type Clause,
  type Formula, type Literal, type Solution } from './sat3.ts';

export type Algorithm = 'brute-force' | 'backtracking' | 'dpll';

export interface SolveResult {
  readonly status: 'sat' | 'unsat' | 'indeterminate';
  readonly solutions: readonly Solution[];
  readonly metrics: Readonly<SearchMetrics>;
}

interface ClauseInspection {
  satisfied: boolean;
  pendingCount: number;
  lastPending?: Literal;
}

function inspectClause(clause: Clause, assignment: Assignment, metrics: SearchMetrics): ClauseInspection {
  metrics.clauseChecks++;
  let pendingCount = 0;
  let lastPending: Literal | undefined;
  for (const literal of clause) {
    metrics.literalChecks++;
    const value = evaluateLiteral(literal, assignment);
    if (value === true) return { satisfied: true, pendingCount };
    if (value === null) {
      pendingCount++;
      lastPending = literal;
    }
  }
  return { satisfied: false, pendingCount, lastPending };
}

function inspectFormula(
  formula: Formula, assignment: (boolean | null)[], metrics: SearchMetrics, propagate: boolean,
): boolean {
  let changed: boolean;
  do {
    changed = false;
    for (const clause of formula.clauses) {
      const inspection = inspectClause(clause, assignment, metrics);
      if (inspection.satisfied) continue;
      if (inspection.pendingCount === 0) return false;
      if (propagate && inspection.pendingCount === 1 && inspection.lastPending) {
        const literal = inspection.lastPending;
        assignment[literal.variable] = !literal.negated;
        metrics.unitPropagations++;
        metrics.assignmentWrites++;
        changed = true;
      }
    }
  } while (changed);
  return true;
}

function recordIfSatisfied(
  formula: Formula, assignment: Solution, metrics: SearchMetrics, solutions: Solution[],
) {
  metrics.assignmentsEvaluated++;
  if (formula.clauses.every(clause => inspectClause(clause, assignment, metrics).satisfied)) {
    solutions.push([...assignment]);
  }
}

function enumerate(
  formula: Formula, metrics: SearchMetrics, solutions: Solution[], maxNodes: number,
): boolean {
  const assignment = Array<boolean>(formula.variableCount).fill(false);
  for (;;) {
    if (metrics.nodesVisited >= maxNodes) return false;
    metrics.nodesVisited++;
    recordIfSatisfied(formula, assignment, metrics, solutions);

    let index = assignment.length - 1;
    while (index >= 0 && assignment[index]) {
      assignment[index--] = false;
      metrics.assignmentWrites++;
    }
    if (index < 0) return true;
    assignment[index] = true;
    metrics.assignmentWrites++;
  }
}

function traverse(
  formula: Formula, metrics: SearchMetrics, solutions: Solution[], maxNodes: number, propagate: boolean,
): boolean {
  const pending = [Array<boolean | null>(formula.variableCount).fill(null)];
  while (pending.length > 0) {
    if (metrics.nodesVisited >= maxNodes) return false;
    const assignment = pending.pop()!;
    metrics.nodesVisited++;

    if (!assignment.includes(null)) {
      recordIfSatisfied(formula, assignment as Solution, metrics, solutions);
      continue;
    }
    if (!inspectFormula(formula, assignment, metrics, propagate)) continue;
    const variable = assignment.indexOf(null);
    if (variable === -1) {
      recordIfSatisfied(formula, assignment as Solution, metrics, solutions);
      continue;
    }

    const positiveBranch = [...assignment];
    positiveBranch[variable] = true;
    assignment[variable] = false;
    metrics.assignmentWrites += 2;
    pending.push(positiveBranch, assignment);
  }
  return true;
}

export function solve(
  formula: Formula,
  algorithm: Algorithm,
  { maxNodes = Infinity }: { maxNodes?: number } = {},
): SolveResult {
  assertFormula(formula);
  if (maxNodes !== Infinity && (!Number.isSafeInteger(maxNodes) || maxNodes < 0)) {
    throw new RangeError('El presupuesto de nodos debe ser un entero no negativo.');
  }
  if (algorithm !== 'brute-force' && algorithm !== 'backtracking' && algorithm !== 'dpll') {
    throw new TypeError('Algoritmo desconocido.');
  }
  const solutions: Solution[] = [];
  const metrics = createSearchMetrics();
  const start = performance.now();
  const finished = algorithm === 'brute-force'
    ? enumerate(formula, metrics, solutions, maxNodes)
    : traverse(formula, metrics, solutions, maxNodes, algorithm === 'dpll');
  metrics.elapsedMs = performance.now() - start;
  metrics.operations = metrics.nodesVisited + metrics.clauseChecks + metrics.literalChecks
    + metrics.assignmentWrites;
  const status = finished ? (solutions.length ? 'sat' : 'unsat') : 'indeterminate';
  return { status, solutions, metrics };
}
