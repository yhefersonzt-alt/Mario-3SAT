export interface Rect { x: number; y: number; w: number; h: number }
export interface Body extends Rect { vx: number; vy: number }
export interface Tile extends Rect {
  kind: 'ground' | 'brick' | 'question' | 'used' | 'hidden' | 'stone' | 'pipe' | 'moving';
  bump: number;
  entrance?: boolean;
  destination?: number;
  growth?: boolean;
}
export interface Item extends Body {
  kind: 'coin' | 'mushroom';
}
export interface Enemy extends Body {
  kind: 'walker' | 'turtle' | 'shell' | 'plant';
  minX: number;
  maxX: number;
  baseY: number;
}

// All level coordinates are in tiles. Widths in the data include both of the pipe columns.
export const layouts = [
  {
    width: 192, flag: 181, forks: [32, 56, 82], gates: [105, 130, 154],
    gaps: [[42, 3], [69, 2], [96, 3], [118, 4], [143, 3], [161, 2]],
    // Start column, row and a strip of tiles. '?' holds a coin, '+' a growth cap.
    strips: [
      [7, 8, 'b+b?b'], [12, 5, 'bbb'], [20, 8, '??'], [24, 8, 'h'],
      [37, 7, 'bb?'], [46, 7, 'bbbb'], [46, 4, '??'],
      [61, 7, 'b?b+b'], [73, 6, 'bbb'], [88, 8, 'bb?bh'],
      [106, 7, 'bb+bb'], [111, 5, 'bbb'], [124, 7, 'b?b'],
      [133, 7, 'b?b'], [147, 8, 'b?bb'], [158, 7, '?'], [165, 8, 'b+b'],
    ],
    // Start column, pipe height, destination column (negative for a closed pipe).
    pipes: [[17, 2, 22], [22, 3, -1], [73, 2, -1], [113, 2, -1], [139, 3, -1]],
    stairs: [[91, 3], [149, 2], [171, 6]],
    // Start column, row, number of coins.
    treasure: [
      [4, 10, 3], [8, 6, 4], [17, 8, 2], [22, 6, 2], [41, 9, 5], [51, 10, 2],
      [68, 9, 4], [72, 4, 4], [94, 7, 4], [101, 10, 2], [112, 3, 3],
      [117, 8, 6], [135, 10, 3], [142, 8, 5], [160, 9, 4], [176, 4, 4],
    ],
    walkers: [13, 39, 110, 151, 169],
    turtles: [48, 66, 125, 136],
    plants: [73, 113],
    movers: [[118, 11, 0, 2]],
  },
  {
    width: 236, flag: 225, forks: [26, 45, 66, 88, 109],
    gates: [123, 135, 147, 159, 171, 183, 195, 207],
    gaps: [[15, 3], [34, 3], [54, 4], [75, 3], [97, 3], [116, 3],
      [128, 4], [153, 3], [176, 4], [201, 3]],
    strips: [
      [6, 8, 'b+b?'], [9, 5, 'bbbbbbb'], [19, 7, 'h?'],
      [30, 7, 'b?bbb'], [37, 5, 'bbb'], [50, 7, '?bb+'],
      [58, 5, 'bb?b'], [71, 8, 'b?bh'], [80, 6, 'bbb'],
      [93, 8, 'b?b'], [100, 6, 'bbb'], [113, 7, 'b+bh'],
      [125, 6, 'bb?'], [136, 7, 'b?b'], [148, 7, 'bb+bb'], [162, 7, 'bb?bb'],
      [173, 8, 'b?b'], [186, 7, 'b+b?'], [197, 7, 'bb?b'], [221, 7, 'bbb'],
    ],
    pipes: [[11, 2, -1], [39, 2, -1], [80, 2, -1], [141, 3, -1],
      [165, 2, -1], [190, 2, -1], [212, 2, 220], [220, 2, -1]],
    stairs: [[31, 2], [73, 2], [150, 2], [198, 2]],
    treasure: [
      [4, 10, 2], [9, 4, 5], [15, 8, 3], [32, 7, 4], [54, 7, 4], [58, 3, 3],
      [75, 8, 3], [79, 4, 4], [97, 7, 3], [101, 4, 3], [116, 9, 3],
      [128, 7, 4], [139, 5, 3], [152, 8, 5], [163, 5, 3], [176, 7, 4],
      [189, 7, 4], [200, 6, 4], [212, 7, 2], [223, 9, 2],
    ],
    walkers: [13, 52, 94, 126, 162, 197],
    // Leave enough space for a jump after the lower X1 tunnel.
    turtles: [72, 149, 174, 188],
    plants: [80, 141, 190],
    // Column, row, horizontal amplitude, vertical amplitude.
    movers: [[16, 10, 1, 0], [55, 10, 0, 2], [98, 10, 1, 0],
      [129, 10, 0, 2], [177, 10, 1, 0], [202, 10, 0, 2]],
  },
] as const;

export function createLevel(index: 0 | 1) {
  const data = layouts[index];
  const tiles: Tile[] = [];
  const items: Item[] = [];
  const enemies: Enemy[] = [];
  const forks = data.forks.map((column, variable) => ({ x: column * 16, variable }));
  const gates = data.gates.map((column, clause) => ({
    x: column * 16, y: 0, w: 16, h: 192, clause, open: false,
  }));
  function tile(kind: Tile['kind'], column: number, row: number, width = 1, height = 1) {
    const block: Tile = { kind, x: column * 16, y: row * 16, w: width * 16, h: height * 16, bump: 0 };
    tiles.push(block);
    return block;
  }
  function coins(column: number, row: number, count: number) {
    for (let i = 0; i < count; i++) {
      items.push({ kind: 'coin', x: (column + i) * 16 + 3, y: row * 16 + 2, w: 10, h: 12, vx: 0, vy: 0 });
    }
  }
  for (let column = 0; column < data.width; column++) {
    if (!data.gaps.some(([start, length]) => column >= start && column < start + length)) {
      tile('ground', column, 12);
      tile('ground', column, 13);
    }
    if (index === 1 && column < 217 && column % 19 < 14) tile('brick', column, 2);
  }
  for (const [column, row, strip] of data.strips) {
    for (const [offset, code] of [...strip].entries()) {
      const kind = code === 'b' ? 'brick' : code === 'h' ? 'hidden' : 'question';
      tile(kind, column + offset, row).growth = code === '+';
    }
  }
  for (const [column, height, destination] of data.pipes) {
    const pipe = tile('pipe', column, 12 - height, 2, height);
    if (destination >= 0) {
      pipe.entrance = true;
      pipe.destination = destination * 16;
    }
  }
  for (const [column, count] of data.stairs) {
    for (let step = 0; step < count; step++) {
      for (let level = 0; level <= step; level++) tile('stone', column + step, 11 - level);
    }
  }
  if (index === 1) {
    for (let row = 0; row < 12; row++) tile('stone', 216, row);
  }
  for (const [column, row, count] of data.treasure) coins(column, row, count);
  for (const column of data.forks) {
    for (let i = -3; i < 3; i++) tile('stone', column + i, 9);
    coins(column - 3, 8, 1);
    coins(column + 2, 8, 1);
  }
  function enemy(kind: Enemy['kind'], column: number, baseY = 192) {
    const x = column * 16 + (kind === 'plant' ? 9 : 1);
    const h = kind === 'walker' ? 14 : 20;
    enemies.push({
      kind, x, y: baseY - h, w: 14, h, vx: kind === 'plant' ? 0 : -0.45, vy: 0,
      minX: x - 23, maxX: x + 23, baseY,
    });
  }
  for (const column of data.walkers) enemy('walker', column);
  for (const column of data.turtles) enemy('turtle', column);
  for (const column of data.plants) {
    const pipe = tiles.find(block => block.kind === 'pipe' && block.x === column * 16)!;
    enemy('plant', column, pipe.y);
  }
  const movers = data.movers.map(([column, row, dx, dy]) => ({
    tile: tile('moving', column, row, 2), x: column * 16, y: row * 16, dx: dx * 16, dy: dy * 16,
  }));
  return { tiles, items, enemies, forks, gates, movers, width: data.width * 16, flagX: data.flag * 16 };
}
