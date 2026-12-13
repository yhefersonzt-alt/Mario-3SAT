import { strip } from './art-pixels.mjs';

const foxPalette = {
  '#': 0x291d3c, r: 0xb33628, o: 0xfa5323, a: 0xff933b, c: 0xffcd81, w: 0xfff9dd,
  b: 0x1770a7, g: 0x17c7bf, t: 0x88ffdc, d: 0x343958, p: 0xab4d65,
};

const face = [
  '.##......##...',
  '.#o#....#a#...',
  '.#ao####oa#...',
  '.#wraaaaao#...',
  '.#caoaaaoaa#..',
  '.#ooaaoaacw#..',
  '#rooaooaw#w#..',
  '#rowwooaw#w###',
  '.#wwwwwwwww#d#',
  '..#cwwwwwwww#.',
  '...#########..',
];
const tail = [
  '###.....', '#ww##...', '#wwaa##.', '.#wrooo#', '.#aaroo#',
  '..#ooor#', '...####.',
];

function fox(g, i) {
  if (i === 18) {
    // The tumble shows the scarf and paws above the upside-down ears.
    const pose = new g.constructor(g.w, g.h);
    fox(pose, 16);
    g.pixels.set(pose.pixels.reverse());
    return;
  }
  const running = i >= 6 && i <= 9;
  const walking = i >= 2 && i <= 5;
  const stride = walking || running ? (i - 2) % 4 : 0;
  const forward = running || i === 10;
  const low = i === 13 || i === 15;
  const hurt = i === 16;
  const raised = i === 19 || i === 20;
  const bob = low ? 4 : i === 1 || i === 12 || (walking && stride % 2) ? 1 : 0;
  const headX = 6 + (forward ? 2 : hurt || i === 12 ? -2 : 0);
  const palette = i === 17 ? { ...foxPalette, a: 0xfff241, o: 0xffa631, r: 0xca552e } : foxPalette;
  const stamp = (x, y, rows) => g.stamp(x, y, rows, palette);
  stamp(0, (forward ? 14 : i === 11 ? 9 : 12) + (i % 2), tail);
  let backFoot = [8, 20];
  let frontFoot = [13, 20];
  if (walking || running) {
    const stretch = running ? 3 : 2;
    backFoot = [[8 - stretch, 20], [10, 18], [13 + stretch, 20], [10, 20]][stride];
    frontFoot = [[13 + stretch, 20], [10, 20], [8 - stretch, 20], [10, 18]][stride];
  } else if (i === 10 || i === 11 || hurt || i === 12) {
    backFoot = [7, i === 10 ? 17 : 20];
    frontFoot = [15, i === 11 || i === 12 ? 20 : 18];
  }
  function boot([x, y]) {
    stamp(x, y, ['.###.', '#bd##', '#ddc#', '.###.']);
  }
  boot(backFoot);
  stamp(7, 12 + Math.min(2, bob), [
    '...#####..', '..#gggtt#.', '.#bbbggg#.', '.#orowww#.', '#ooacwww#.',
    '#rroooww#.', '.#dddbbb#.', '.#bdb#bb#.', '..###.##..',
  ]);
  boot(frontFoot);
  if (i === 14 || i === 15) {
    stamp(5, 3 + bob, face);
    stamp(6, 14 + bob, ['.#########', '#tgggggtg#', '.###bb###.']);
    return;
  }
  stamp(2, 13 + bob - (forward ? 1 : 0), ['.###...##', '#ttg###gt', '.#bggggtb', '..#bbb##.', '...###...']);
  stamp(headX, 3 + bob, face);
  if (hurt || raised) {
    stamp(headX + 8, 9 + bob, ['.ww', '###']);
  }
  if (low) {
    stamp(9, 17, ['#########', '#ttggggg#', '.#bbbb##.']);
  } else {
    stamp(8, 13 + bob, ['#########', '#gtttttg#', '.#bbggg#.', '..####...']);
  }
  if (raised || i === 10 || hurt) {
    stamp(raised ? 17 : 18, (i === 20 ? 9 : 11), ['.###.', '#cww#', '#woc#', '#ar#.', '#rr#.', '###..']);
  } else if (!low) {
    const swing = walking || running ? [-2, 0, 3, 0][stride] : 0;
    stamp(9 + swing, 16 + bob, ['.###.', '#aoo#', '#roc#', '.#cc#', '..##.']);
  }
  if (i === 17 || raised) {
    stamp(2, 4, ['.w.', 'www', '.w.']);
    stamp(20, 2, ['.c.', 'ccc', '.c.']);
  }
}
export const hero = strip('characters/fox', 24, 21, fox);

const foePalette = {
  '#': 0x261832, v: 0x5d347c, l: 0x9e5dba, s: 0xffa2c3, w: 0xfff4c4,
  y: 0xffcc45, o: 0xe4662f, r: 0xa23443, t: 0x83f5b4, g: 0x11b681, d: 0x22636b,
};

function foe(g, i) {
  const stamp = (x, y, rows) => g.stamp(x, y, rows, foePalette);
  if (i === 8) {
    stamp(3, 20, ['..############...', '.#lllvlllvlllv#..', '#vvwwwvvvwwwvvv#.', '.##############..']);
  } else if (i < 2) {
    stamp(i === 1 ? 5 : 3, 20, ['.###...####....', '#yyo#.#yyyo#...', '#ooo#.#oooo#...', '.###...####....']);
    stamp(3, 8 + i, [
      '...##......##....', '...#y#....#y#....', '...#yo####oy#....', '..#lllslslllv#...',
      '.#lsllvvvvvllv#..', '.#llvvvvvvvllv#..', '#lv##vvv##vllvv#.', '#lvww###wwvllvv#.',
      '#lvw#wvw#wvllvv#.', '#lvw#wvw#wvvlvv#.', '.#vvvvvvvvvvvv#..', '..##rwwrrwwr##...',
      '....########.....',
    ]);
  } else if (i < 6) {
    if (i < 4) {
      stamp(i === 2 ? 4 : 7, 20, ['...###...###...', '..#ooy#.#ooy#..', '.#oooy#.#oooy#.', '..####...####..']);
    }
    stamp(5, i < 4 ? 9 : 12, [
      '.....######.....','...##tgggtt##...','..#tgdgtggdgg#..','.#tggdddgdgggg#.',
      '.#tgdtggdggggd#.','#tgdggggtddddd#.', '#ggdggggddgggd#.', '#ggddggdgggggd#.',
      '.#gdgddggggdd#..','.#wwwwwwwwwww#..','.#yyyyyyyyyyo#..','..###########...',
    ]);
    if (i < 4) {
      stamp(1, 8 + i, [
        '...####..', '..#yyyy#.', '.#yw#yyy#', '.#yw#yoy#', '#yyywyyy#', '#yyyyyyo#',
        '.###yyo#.', '...#yyo#.', '....###..',
      ]);
    } else if (i === 5) {
      stamp(11, 16, ['#tttt#', '.#ttt#', '..#tt#']);
    }
  } else {
    stamp(5, 12, ['.....#gg#.....', '.....#gg#.....', '.###.#gg#.###.', '#ttg##gg##gtg#',
      '.#tgg#gg#ggg#.', '..#gd#gg#gd#..', '...##gggg##...', '....#dggd#....',
      '....#dggd#....', '....#dggd#....', '....#dggd#....', '....######....']);
    stamp(4, 2 + (i % 2), [
      '.....#....#.....','....#o#..#o#....','...#oyo##oyo#...','..#oyyyoyyyyo#..',
      '.#oywwyoywwyyo#.', '.#oywwyyywwyyo#.', '#rooyyyyyyyyoor#', '#rrroooyyooorrr#',
      '.#rr#ww##ww#rr#.', '..#rr######rr#..', '...#rrrrrrrr#...', '....########....',
    ]);
  }
}
export const enemies = strip('enemies/foes', 24, 9, foe);
