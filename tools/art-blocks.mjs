import { Grid, strip } from './art-pixels.mjs';

const navy = 0x221b38;
const ochre = 0xc15316;
const gold = 0xffbb26;
const moon = 0xfff38b;
const ice = [0x101737, 0x213664, 0x335699, 0x4f86cd, 0x86caf1];
const clay = [0x462436, 0x8d3941, 0xcf5032, 0xf17637, 0xffbd73];

function bevel(g, x, y, w, h, palette) {
  const [ink, dark, base, mid, light] = palette;
  g.rect(x, y, w, h, ink);
  g.rect(x + 1, y + 1, w - 2, h - 2, dark);
  g.rect(x + 1, y + 1, w - 3, h - 3, mid);
  g.rect(x + 2, y + 2, w - 4, h - 4, base);
  g.rect(x + 2, y + 1, 3, 1, light);
  g.dot(x + 1, y + 2, light);
}

function tile(g, i, cave) {
  const stone = cave ? ice : clay;
  if (i === 0 || i === 1) {
    g.rect(0, 0, 16, 16, stone[0]);
    for (const [x, y, w, h] of [[0, 0, 11, 7], [11, 0, 5, 7], [-4, 7, 10, 9], [6, 7, 6, 9], [12, 7, 10, 9]]) {
      bevel(g, x, y, w + 1, h + 1, stone);
      g.dot(x + 3, y + 3, stone[3]);
      g.rect(x + 4, y + 5, 3, 1, stone[1]);
    }
    if (i === 0) {
      const moss = cave ? [0x102345, 0x22698c, 0x499fd8, 0x84e7ef] : [0x1a4430, 0x318d32, 0x70c73c, 0xcbf151];
      for (let x = 0; x < 16; x++) {
        const drop = [3, 3, 5, 6, 4, 5, 3, 2][x % 8];
        g.rect(x, 0, 1, drop + 1, moss[0]);
        g.rect(x, 1, 1, drop - 1, moss[1]);
        g.rect(x, 1, 1, drop - 2, moss[2]);
        g.dot(x, 1, moss[3]);
      }
    }
  } else if (i === 2) {
    for (let row = 0; row < 4; row++) {
      for (let x = row % 2 ? -4 : 0; x < 16; x += 8) {
        g.rect(x, row * 4, 8, 4, stone[0]);
        g.rect(x + 1, row * 4, 7, 3, stone[2]);
        g.rect(x + 1, row * 4, 7, 1, stone[3]);
        g.rect(x + 1, row * 4, 2, 1, stone[4]);
      }
    }
  } else if (i === 3) {
    bevel(g, 0, 0, 16, 16, stone);
    bevel(g, 3, 3, 10, 10, stone);
  } else if (i >= 4 && i <= 7) {
    bevel(g, 0, 0, 16, 16, i === 7 ? stone : [navy, ochre, [gold, 0xffce2d, 0xff9a23][i - 4], moon, 0xffffff]);
    for (const x of [2, 13]) for (const y of [2, 13]) g.dot(x, y, navy);
    if (i !== 7) {
      const mark = ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..', '..##..'];
      g.stamp(5, 4, mark, { '#': ochre });
      g.stamp(5, 3, mark, { '#': i === 5 ? 0xffffff : navy });
    }
  } else if (i === 8 || i === 9) {
    bevel(g, 0, 0, 16, 16, i === 9 ? [navy, 0x446589, 0x63a0b9, 0xb5eef9, 0xffffff] : stone);
    for (let x = 1; x < 16; x += 5) {
      g.rect(x, 5, 3, 7, navy);
      g.rect(x, 5, 2, 6, i === 9 ? gold : stone[3]);
    }
  } else if (i >= 10 && i <= 13) {
    const pipe = [0x102936, 0x116c48, 0x22b356, 0x69e44a, 0xd1fa89];
    const cap = i < 12;
    const left = i % 2 === 0;
    const start = cap ? 0 : 2;
    const offset = left ? 0 : -16;
    for (let x = start; x < 32 - start; x++) {
      let color = x < 3 + start || x >= 23 ? 1 : x < 12 ? 3 : 2;
      if (x === start || x === 31 - start) color = 0;
      if (x === 6 || x === 7 || x === 19) color = 4;
      if (x === 27 || x === 14) color = 2;
      g.rect(x + offset, 0, 1, 16, pipe[color]);
    }
    if (cap) {
      g.rect(0, 0, 16, 1, pipe[0]);
      g.rect(offset + 1, 1, 30, 1, pipe[4]);
      g.rect(offset + 1, 13, 30, 2, pipe[1]);
      g.rect(0, 15, 16, 1, pipe[0]);
    }
  } else {
    const accent = i === 14 ? 0xff634c : 0x87ed8a;
    for (const x of [0, 12]) {
      g.rect(x, 0, 4, 16, navy);
      g.rect(x + 1, 0, 2, 16, 0x868eb1);
      g.rect(x + 1, 5, 2, 6, accent);
    }
    if (i === 14) {
      bevel(g, 0, 0, 16, 16, [navy, 0x6c143c, 0xb83e4b, accent, moon]);
      g.stamp(4, 3, ['..####..', '.##..##.', '.##..##.', '########', '###..###', '###..###', '###..###', '########'], { '#': moon });
    }
  }
}

export const day = strip('tilesets/day', 16, 16, (g, i) => tile(g, i, false));
export const cave = strip('tilesets/cave', 16, 16, (g, i) => tile(g, i, true));

export const items = strip('objects/items', 16, 12, (g, i) => {
  if (i < 4) {
    const w = [5, 3, 1, 3][i];
    g.oval(8, 8, w, 7, 0xa35420);
    g.oval(8, 7, w - 1, 6, gold);
    g.oval(8, 7, w - 1, 5, moon);
    g.oval(8, 8, w - 1, 4, gold);
    g.rect(i === 3 ? 9 : 7, 5, 1, 6, ochre);
    g.rect(8, 5, 1, 5, moon);
    g.dot(8, 2, 0xffffff);
  } else if (i === 4) {
    g.stamp(0, 1, [
      '.....######.....','...##wwwwww##...','..#wwppppppww#..','..#ppppwppppp#..',
      '.#ppppwwwppppp#.','.#pppppwpppbbp#.','#ppbbbppppbbbbb#','#bbbbbwwwwbbbb#.',
      '.###wwwwwwww###.','...##wwwwww##...','....#wwwwww#....','....#wwwwtt#....',
      '...#wwwwwttt#...','....########....',
    ], { '#': navy, w: 0xfff5ca, p: 0xff668c, b: 0xb53068, t: 0xefac5e });
  } else if (i < 7) {
    for (let x = 0; x < 16; x++) {
      const y = Math.round(2 + Math.sin((x + (i === 6 ? 5 : 0)) / 3));
      g.rect(x, y, 1, 11, navy);
      g.rect(x, y + 1, 1, 9, x < 9 ? 0xff4452 : 0xd12342);
      if (x > 8 && x < 12) g.rect(x, y + 1, 1, 9, 0xf52d42);
    }
    g.stamp(3, 5, ['..#..', '.###.', '#####', '.###.', '..#..'], { '#': moon });
  } else if (i === 8) {
    bevel(g, 5, 4, 6, 7, clay);
  } else if (i === 9 || i === 10) {
    for (let n = 0; n < 7; n++) {
      const y = i === 9 ? n + 1 : 13 - n;
      g.rect(7 - n, y, 2 * n + 2, 2, navy);
      g.rect(8 - n, y, 2 * n, 1, moon);
    }
    g.rect(5, i === 9 ? 8 : 1, 6, 7, navy);
    g.rect(6, i === 9 ? 7 : 2, 4, 7, moon);
  } else {
    g.stamp(2, 2, ['.....#.....','.....#.....','....###....','....###....','..#######..','###########',
      '..#######..','....###....','....###....','.....#.....','.....#.....'], { '#': i === 7 ? 0xffffff : gold });
    g.oval(7, 7, 2, 2, moon);
  }
});

export const burst = strip('effects/burst', 16, 5, (g, i) => {
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
    const r = 1 + i * 1.5;
    g.rect(7 + Math.round(r * Math.cos(angle)), 7 + Math.round(r * Math.sin(angle)), i > 2 ? 1 : 2, 2, i % 2 ? gold : moon);
  }
});

export const keep = new Grid(96, 96);
function wall(x, y, width, height) {
  keep.rect(x, y, width, height, navy);
  for (let j = y + 1; j < y + height; j += 5) {
    for (let i = x + 1; i < x + width - 1; i++) {
      const shade = i > x + width - 8;
      if ((i + j) % 9 === 0) continue;
      keep.rect(i, j, 1, 4, shade ? 0x70507c : 0xca8184);
      keep.dot(i, j, shade ? 0xa6647b : 0xffbe92);
    }
  }
}
function arch(x, y, r, color) {
  keep.oval(x, y, r + 1, r + 1, 0xffce96);
  keep.rect(x - r - 1, y, 2 * r + 3, r * 2 + 2, 0xffce96);
  keep.oval(x, y + 1, r, r, color);
  keep.rect(x - r, y + 1, 2 * r + 1, r * 2 + 1, color);
}
for (const [x, y, r] of [[48, 31, 15], [20, 54, 12], [76, 54, 12]]) {
  wall(x - r, y, r * 2, 96 - y);
  for (let j = 0; j < r + 4; j++) {
    keep.rect(x - j, y - r - 4 + j, j * 2 + 1, 2, navy);
  }
  for (let j = 2; j < r + 3; j++) {
    keep.rect(x - j + 2, y - r - 3 + j, j * 2 - 3, 1, 0xa92650);
    keep.rect(x - j + 2, y - r - 3 + j, j, 1, 0xfd5a54);
    keep.dot(x - j + 2, y - r - 3 + j, 0xffb479);
  }
  keep.rect(x, y - r - 13, 1, 10, navy);
  keep.rect(x + 1, y - r - 12, 10, 5, 0xf53d4e);
  keep.rect(x + 1, y - r - 12, 5, 2, gold);
  arch(x, y + 8, 3, navy);
  keep.rect(x, y + 9, 1, 5, gold);
}
wall(25, 62, 46, 34);
for (let x = 25; x < 70; x += 10) wall(x, 56, 6, 7);
arch(48, 77, 10, navy);
keep.rect(46, 64, 5, 5, gold);
keep.rect(46, 64, 2, 2, moon);
keep.asset('objects/castle');
