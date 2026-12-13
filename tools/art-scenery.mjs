import { Grid } from './art-pixels.mjs';

let seed = 349;
function random(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed / 2 ** 32) * n);
}

function cloud(g, x, y, width) {
  // Build the shadow as one continuous silhouette, then the sunlit lobes.
  for (const [dy, color] of [[4, 0x508eef], [3, 0x96d8ff], [0, 0xe8fbff], [-2, 0xffffff]]) {
    const slope = width % 2 ? -1 : 1;
    g.oval(x, y + dy, width, 4, color);
    g.oval(x - 11 * slope, y - 4 + dy, 11, 6, color);
    g.oval(x + 3 * slope, y - 7 + dy, 12, Math.floor(width / 3), color);
    g.oval(x + 16 * slope, y - 3 + dy, 10, 6, color);
  }
  g.rect(x - width - 7, y + 3, 6, 2, 0xe8fbff);
  g.rect(x + width - 7, y + 6, 11, 1, 0xe8fbff);
  g.rect(x - 10, y - 1, 8, 2, 0xe8fbff);
}

function hills(g, base, hue, shade, sun) {
  for (let x = 0; x < g.w; x += 2) {
    const phase = x * Math.PI / 400;
    const top = base + 2 * Math.round(13 * Math.sin(phase * 4)
      + 5 * Math.cos(phase * 9) + 2 * Math.sin(phase * 13));
    const edge = Math.cos(phase * 4) * 8;
    g.rect(x, top, 2, 224 - top, hue);
    if (edge < 4) {
      const rim = Math.max(2, Math.floor(11 - edge * 2)) + random(4) * 2;
      g.rect(x, top, 2, rim, sun);
    }
    if (edge > 0) g.rect(x, top + 2, 2, edge * 7, shade);
    if (random(5) === 1) g.rect(x, top + random(9) + 13, 3, 2, hue);
  }
}

function bush(g, x, y, r) {
  for (const [dy, color] of [[0, 0x175365], [2, 0x14745e], [4, 0x1d9c5e]]) {
    g.oval(x, y + dy, r, r - 1, color);
  }
  for (let i = -r + 1; i < r; i += 3) {
    const h = y - Math.floor(Math.sqrt(r ** 2 - i ** 2));
    g.rect(x + i, h, 3, 4, 0x1d9c5e);
    g.rect(x + i, h - 1 + random(2), 3, 2, 0x82d952);
    if (random(3)) g.rect(x + i + 2, h + 2 + random(4), 2, 2, 0x47bd43);
  }
}

function meadow() {
  const sky = new Grid(800, 224);
  const near = new Grid(800, 224);
  for (const [y, color] of [[0, 0x3268db], [25, 0x387cec], [54, 0x408ff6], [80, 0x53a7fc],
    [98, 0x60b9fc], [120, 0x77cbfc], [136, 0x91dcff]]) {
    sky.rect(0, y, 800, 224 - y, color);
  }
  for (const [x, y, w] of [[43, 77, 30], [146, 108, 37], [238, 57, 32], [365, 92, 47],
    [470, 62, 29], [551, 102, 34], [647, 70, 42], [723, 98, 29]]) cloud(sky, x, y, w);
  hills(sky, 150, 0x3aa5b3, 0x378eb1, 0x64c8bb);
  hills(sky, 174, 0x2a9a85, 0x228084, 0x51c68a);
  for (let x = 0; x < 800; x += 8) {
    const height = random(10) + 18;
    sky.oval(x, 198, 12, height, 0x217c72);
    sky.oval(x + 2, 201, 11, height, 0x276372);
  }
  sky.rect(0, 190, 800, 34, 0x276372);
  for (const x of [51, 284, 482, 661]) {
    const y = 145 + random(16);
    near.rect(x - 4, y, 10, 192 - y, 0x593e46);
    near.rect(x - 2, y, 5, 192 - y, 0xb56641);
    near.rect(x, y, 2, 192 - y, 0xe99b54);
    for (let i = 1; i < 10; i++) near.rect(x - 3 - i, y + 23 - i, 5, 5, 0x593e46);
    bush(near, x - 10, y + 6, 14);
    bush(near, x + 13, y + 5, 15);
    bush(near, x - 1, y - 5, 18);
    for (let j = 0; j < 14; j++) {
      const tx = x + random(27) - 13;
      const ty = y + random(22) - 16;
      near.rect(tx, ty, 3, 2, 0x47bd43);
      near.dot(tx + 3, ty - 1, 0x82d952);
      near.rect(tx - 1, ty + 2, 2, 1, 0x14745e);
    }
    for (let i = 0; i < 5; i++) {
      const tx = x + random(29) - 16;
      const ty = y + random(15) - 9;
      near.oval(tx, ty, 2, 2, 0xbd4041);
      near.rect(tx - 1, ty - 1, 2, 2, 0xff9360);
    }
  }
  for (let x = 22; x < 785; x += random(49) + 18) {
    bush(near, x - 8, 190, 9);
    bush(near, x, 190, 11 + random(9));
    bush(near, x + 9, 191, 8);
  }
  near.rect(0, 190, 800, 34, 0x14745e);
  near.rect(0, 195, 800, 29, 0x175365);
  near.rect(0, 202, 800, 22, 0x243d59);
  near.rect(0, 211, 800, 13, 0x151d37);
  for (let x = 4; x < 796; x += 4 + random(24)) {
    const y = 183 + random(7);
    near.rect(x, y, 1, 193 - y, 0x92de55);
    near.rect(x - 2, y + 3, 2, 2, 0x69ba35);
    near.rect(x - 2, y - 2, 5, 3, random(2) ? 0xffefb1 : 0xf59e90);
    near.rect(x - 1, y - 3, 3, 5, 0xffefb1);
    near.rect(x, y - 1, 2, 2, 0xff9328);
  }
  sky.asset('backgrounds/day');
  near.asset('backgrounds/day-near');
  return [sky, near];
}

function crystal(g, x, y, length, tilt, colors) {
  for (let i = 0; i < length; i++) {
    const dx = Math.floor(i * tilt);
    const r = Math.max(1, Math.floor(Math.min(length / 6, (length - i) / 2)));
    g.rect(x + dx - r, y - i, 2 * r + 1, 1, colors[0]);
    g.rect(x + dx - r + 1, y - i, r, 1, colors[1]);
    g.rect(x + dx - r + 1, y - i, 1, 1, colors[2]);
    if (i > length * 0.65) g.rect(x + dx, y - i, r, 1, colors[1]);
    if ((i % 16) < 2) g.dot(x + dx - r + 2, y - i, colors[2]);
  }
}

function grotto() {
  const cave = new Grid(800, 224);
  const near = new Grid(800, 224);
  cave.rect(0, 0, 800, 224, 0x171544);
  for (const x of [92, 313, 473, 688]) {
    for (const [i, color] of [0x222661, 0x2c3b7f, 0x3958a4, 0x3a76be, 0x47a2cb].entries()) {
      cave.oval(x, 176, 77 - i * 11, 122 - i * 16, color);
    }
    for (let j = 0; j < 18; j++) {
      const left = x - 68 + random(125);
      const top = 82 + random(97);
      cave.rect(left, top, 1, 2, 0x82e4ef);
      if (j % 3 === 0) {
        cave.rect(left - 2, top, 5, 1, 0x82e4ef);
        cave.rect(left, top - 2, 1, 5, 0x82e4ef);
      }
    }
  }
  for (let x = 0; x < 800; x += 8) {
    const len = random(34) + 35;
    for (let i = 0; i < 8; i++) {
      const height = len - Math.abs(i - 4) * 5;
      cave.rect(x + i, 0, 1, height, i > 4 ? 0x302464 : 0x16163a);
      cave.rect(x + i, 0, 1, Math.floor(height * 0.65), 0x090f2c);
    }
  }
  for (const x of [179, 226, 396, 569, 602, 776]) {
    const width = 13 + random(12);
    for (let i = 0; i < 224; i += 3) {
      const r = width + Math.floor(1600 / (10 + Math.min(i, 224 - i)) * 0.22);
      cave.rect(x - r, i, r * 2, 3, 0x191744);
      cave.rect(x - r, i, 4 + random(4), 3, 0x373387);
      cave.rect(x - r + 7, i, 8 + random(2), 3, 0x272565);
      cave.rect(x + r - 4, i, 5, 3, 0x262361);
    }
  }
  for (let x = 0; x < 800; x += 8) cave.oval(x, 200, 12, 30 + random(31), 0x201c54);
  cave.rect(0, 181, 800, 43, 0x0e173d);
  const blue = [0x145c9a, 0x1dabc0, 0x79fef0];
  const purple = [0x443586, 0x8151c7, 0xce93f7];
  for (let x = 32; x < 765; x += 75 + random(54)) {
    const colors = random(3) === 1 ? purple : blue;
    crystal(near, x - 5, 192, 24 + random(15), -0.35, colors);
    crystal(near, x + 6, 192, 32 + random(28), 0.25, colors);
    crystal(near, x + 12, 192, 14 + random(9), 0.52, colors);
    near.oval(x, 193, 18, 8, 0x21174c);
  }
  for (let x = 0; x < 800; x += 7) {
    const r = 7 + random(8);
    near.oval(x, 193, 7, r, 0x39296e);
    near.oval(x + 1, 195, 7, r, 0x101436);
  }
  near.rect(0, 192, 800, 32, 0x101436);
  cave.asset('backgrounds/cave');
  near.asset('backgrounds/cave-near');
  return [cave, near];
}

export const daylight = meadow();
export const underground = grotto();
