import type { Input } from '../src/world/index.ts';

// Each tuple records [ticks running right, ticks holding jump, enter pipe].
// The routes start at spawn and never write to the game state.
const routes: [number, number, boolean?][][] = [
  [
    [41,7], [12,0], [53,29], [60,18], [43,18], [47,18], [43,18], [53,7],
    [47,18], [68,18], [43,18], [12,0], [30,29], [19,18], [37,18], [65,18],
    [54,18], [58,18], [51,18], [38,18], [68,18], [58,18], [22,7], [62,18],
    [30,29], [63,29], [54,18], [12,0], [44,29], [58,29],
  ],
  [
    [37,18], [31,18], [30,29], [61,7], [43,18], [47,18], [60,0], [30,29],
    [19,18], [58,18], [43,18], [70,7], [33,18], [43,18], [30,29], [19,18],
    [62,29], [43,18], [47,18], [53,7], [12,0], [54,18], [39,7], [22,7],
    [62,18], [30,7], [30,29], [80,18], [30,29], [30,29], [37,18], [54,18],
    [12,0], [39,7], [30,7], [68,7], [38,29], [12,0], [52,18], [37,0,true], [32,29],
  ],
];

export function route(index: 0 | 1): Input[] {
  return routes[index].flatMap(([duration, hold, down = false]) =>
    Array.from({ length: duration }, (_, tick) => ({
      right: true, left: false, jump: tick < hold, down, run: true,
    })),
  );
}
