import type { Formula } from '../algorithms/sat3.ts';

export const tutorialFormula: Formula = {
  variableCount: 3,
  clauses: [
    [{ variable: 0, negated: false }, { variable: 1, negated: false }, { variable: 2, negated: true }],
    [{ variable: 0, negated: true }, { variable: 1, negated: false }, { variable: 2, negated: false }],
  ],
};

export interface Platform {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const training = {
  width: 1520,
  height: 420,
  groundY: 350,
  spawn: { x: 92, y: 300 },
  platforms: [
    { x: 0, y: 350, width: 930, height: 90 },
    { x: 1014, y: 350, width: 506, height: 90 },
    { x: 325, y: 270, width: 115, height: 22 },
    { x: 600, y: 245, width: 86, height: 22 },
    { x: 870, y: 276, width: 53, height: 22 },
    { x: 1045, y: 274, width: 90, height: 22 },
    { x: 1190, y: 236, width: 98, height: 22 },
  ] satisfies Platform[],
  terminals: [
    { variable: 0, x: 250 },
    { variable: 1, x: 522 },
    { variable: 2, x: 781 },
  ],
  finish: { x: 1325, y: 190, width: 32, height: 160 },
} as const;
