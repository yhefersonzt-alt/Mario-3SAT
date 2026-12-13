import type { Clause, Truth } from '../algorithms/sat3.ts';

export function variableLabel(variable: number): string {
  return `X${variable + 1}`;
}

export function clauseLabel(clause: Clause): string {
  return clause.map(({ variable, negated }) => `${negated ? '¬' : ''}${variableLabel(variable)}`).join(' ∨ ');
}

export function valueLabel(value: Truth): string {
  if (value === null) return 'Sin asignar';
  return value ? 'Verdadero' : 'Falso';
}
