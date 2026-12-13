export interface SearchMetrics {
  nodesVisited: number;
  assignmentsEvaluated: number;
  clauseChecks: number;
  literalChecks: number;
  unitPropagations: number;
  assignmentWrites: number;
  operations: number;
  elapsedMs: number;
}

export function createSearchMetrics(): SearchMetrics {
  return {
    nodesVisited: 0,
    assignmentsEvaluated: 0,
    clauseChecks: 0,
    literalChecks: 0,
    unitPropagations: 0,
    assignmentWrites: 0,
    operations: 0,
    elapsedMs: 0,
  };
}
