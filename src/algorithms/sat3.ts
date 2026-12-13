export type Literal = Readonly<{ variable: number; negated: boolean }>;
export type Clause = readonly [Literal, Literal, Literal];
export type Formula = Readonly<{ variableCount: number; clauses: readonly Clause[] }>;
export type Assignment = readonly (boolean | null)[];
export type Solution = readonly boolean[];
export type Truth = boolean | null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function assertFormula(value: unknown): asserts value is Formula {
  if (!isRecord(value) || typeof value.variableCount !== 'number'
    || !Number.isSafeInteger(value.variableCount) || value.variableCount < 0
    || value.variableCount > 0xffff_ffff || !Array.isArray(value.clauses)) {
    throw new TypeError('Se esperaba una fórmula con un número de variables válido y una lista de cláusulas.');
  }

  const { variableCount, clauses } = value;
  for (const [index, clause] of clauses.entries()) {
    if (!Array.isArray(clause) || clause.length !== 3) {
      throw new TypeError(`La cláusula ${index + 1} debe tener exactamente tres literales.`);
    }
    const variables = new Set<number>();
    for (const literal of clause as unknown[]) {
      if (!isRecord(literal) || typeof literal.variable !== 'number'
        || !Number.isInteger(literal.variable) || literal.variable < 0
        || literal.variable >= variableCount || typeof literal.negated !== 'boolean') {
        throw new TypeError(`La cláusula ${index + 1} contiene un literal inválido.`);
      }
      if (variables.has(literal.variable)) {
        throw new TypeError(`La cláusula ${index + 1} contiene una variable repetida.`);
      }
      variables.add(literal.variable);
    }
  }
}

export function assertAssignment(value: unknown, variableCount: number): asserts value is Assignment {
  if (!Array.isArray(value) || value.length !== variableCount) {
    throw new TypeError('La asignación debe contener un valor por variable.');
  }
  for (const entry of value as unknown[]) {
    if (entry !== null && typeof entry !== 'boolean') {
      throw new TypeError('Cada valor de la asignación debe ser booleano o nulo.');
    }
  }
}

export function evaluateLiteral(literal: Literal, assignment: Assignment): Truth {
  const value = assignment[literal.variable];
  if (value === undefined) {
    throw new RangeError('El literal hace referencia a una variable inexistente.');
  }
  return value === null ? null : value !== literal.negated;
}

export function evaluateClause(clause: Clause, assignment: Assignment): Truth {
  let pending = false;
  for (const literal of clause) {
    const value = evaluateLiteral(literal, assignment);
    if (value === true) return true;
    if (value === null) pending = true;
  }
  return pending ? null : false;
}

function evaluateValidatedFormula(formula: Formula, assignment: Assignment): Truth {
  let pending = false;
  for (const clause of formula.clauses) {
    const result = evaluateClause(clause, assignment);
    if (result === false) return false;
    if (result === null) pending = true;
  }
  return pending ? null : true;
}

export function evaluateFormula(formula: Formula, assignment: unknown): Truth {
  assertFormula(formula);
  assertAssignment(assignment, formula.variableCount);
  return evaluateValidatedFormula(formula, assignment);
}

export function verifySolution(formula: Formula, assignment: unknown): boolean {
  assertFormula(formula);
  assertAssignment(assignment, formula.variableCount);
  return !assignment.includes(null) && evaluateValidatedFormula(formula, assignment) === true;
}
