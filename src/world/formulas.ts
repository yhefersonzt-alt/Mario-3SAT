import { assertFormula, type Clause, type Formula } from '../algorithms/sat3.ts';
import { tutorialFormula } from '../levels/training.ts';

export const witnesses: readonly boolean[][] = [
  [true, true, false],
  [true, false, true, false, true],
];

// A new occurrence of clause one preserves every original witness.
const kingdom: Formula = {
  ...tutorialFormula,
  clauses: [...tutorialFormula.clauses, tutorialFormula.clauses[0]],
};

/** Seeded construction with a planted witness. The seed and ordering are part of the level. */
export function cavernFormula(seed = 831): Formula {
  const witness = witnesses[1];
  function random(limit: number) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * limit);
  }

  const clauses = Array.from({ length: 8 }, (_, i): Clause => {
    const first = i % witness.length;
    const available = witness.map((_, variable) => variable).filter(variable => variable !== first);
    function drawLiteral() {
      const variable = available.splice(random(available.length), 1)[0];
      return { variable, negated: random(2) === 1 };
    }
    return [{ variable: first, negated: !witness[first] }, drawLiteral(), drawLiteral()];
  });
  return { variableCount: witness.length, clauses };
}

export const formulas: readonly [Formula, Formula] = [kingdom, cavernFormula()];
for (const formula of formulas) assertFormula(formula);
