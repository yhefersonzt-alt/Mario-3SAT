import assert from 'node:assert/strict';
import { solve } from '../../src/algorithms/solvers.ts';
import { verifySolution, type Formula } from '../../src/algorithms/sat3.ts';
import { World, formulas, witnesses, type Input } from '../../src/world/index.ts';
import { cavernFormula } from '../../src/world/formulas.ts';
import { route } from '../routes.ts';
import { test } from '../test.ts';

const idle: Input = { left: false, right: false, jump: false, down: false, run: false };

function reference(formula: Formula, values: boolean[]) {
  return formula.clauses.map(clause =>
    clause.some(({ variable, negated }) => negated ? !values[variable] : values[variable]));
}

for (const index of [0, 1] as const) {
  const formula = formulas[index];
  const label = '1-' + (index + 1);
  test(label + ' · reproduce desde el origen hasta la bandera solo con controles ordinarios', () => {
    const world = new World(index);
    const events = new Set<string>();
    for (const controls of route(index)) {
      world.step(controls);
      for (const sound of world.sounds) events.add(sound);
    }
    assert.equal(world.status, 'won');
    assert.equal(world.passed, formula.clauses.length);
    assert.deepEqual(world.values, witnesses[index]);
    assert.ok(world.coins > 0);
    for (const event of ['coin', 'variable', 'gate', 'win', 'jump']) assert.ok(events.has(event), event);
    if (index === 1) assert.ok(events.has('pipe'));
    const finalScore = world.score;
    world.step(idle);
    assert.equal(world.score, finalScore);
    assert.deepEqual(world.sounds, []);
  });

  test(label + ' · prueba exhaustiva de sensores, puertas y regla de meta', () => {
    const valid: boolean[][] = [];
    for (let mask = 0; mask < 2 ** formula.variableCount; mask++) {
      const values = Array.from({ length: formula.variableCount }, (_, i) =>
        Boolean(mask & 2 ** (formula.variableCount - 1 - i)));
      const world = new World(index);
      const p = world.player;
      // Isolate each sensor from traversal difficulty. The separate full replay above never places the player.
      world.enemies.length = 0;
      for (const { x, variable } of world.forks) {
        p.x = x;
        p.y = (values[variable] ? 144 : 192) - p.h;
        world.step(idle);
        p.y = (values[variable] ? 192 : 144) - p.h;
        world.step(idle);
        assert.equal(world.values[variable], values[variable]);
      }
      const expected = reference(formula, values);
      assert.deepEqual(world.clauses, expected);
      assert.equal(verifySolution(formula, values), expected.every(Boolean));
      for (const gate of world.gates) {
        p.x = gate.x - p.w;
        p.y = 192 - p.h;
        // Walk through valid gates, try a running jump against each invalid one.
        for (let tick = 0; tick < 24; tick++) {
          world.step({ ...idle, run: true, right: true, jump: !expected[gate.clause] });
          if (world.passed > gate.clause) break;
        }
        if (!expected[gate.clause]) {
          assert.equal(world.passed, gate.clause);
          assert.equal(p.x, gate.x - p.w);
          break;
        }
        assert.equal(world.passed, gate.clause + 1);
        p.vx = p.vy = 0;
        world.step(idle);
      }
      if (index === 1 && expected.every(Boolean)) {
        const pipe = world.tiles.find(t => t.entrance)!;
        p.x = pipe.x + 10;
        p.y = pipe.y - p.h;
        world.step(idle);
        for (let tick = 0; tick < 36; tick++) world.step({ ...idle, down: true });
      }
      p.x = world.flagX;
      p.y = 192 - p.h;
      world.step(idle);
      assert.equal(world.status, expected.every(Boolean) ? 'won' : 'playing', 'Máscara ' + mask);
      if (expected.every(Boolean)) valid.push(values);
    }
    assert.equal(valid.length, index ? 12 : 6);
    for (const algorithm of ['brute-force', 'backtracking', 'dpll'] as const) {
      assert.deepEqual(solve(formula, algorithm).solutions, valid);
    }
  });

  test(label + ' · ninguna colisión con la bandera omite los controles', () => {
    const world = new World(index);
    world.player.x = world.flagX;
    world.step(idle);
    assert.equal(world.status, 'playing');
    world.values.splice(0, world.values.length, ...witnesses[index]);
    world.step(idle);
    assert.equal(world.status, 'playing');
    assert.equal(world.passed, 0);
  });
}

test('La semilla de la caverna conserva los datos verificados y sus testigos', () => {
  assert.deepEqual(cavernFormula(831), formulas[1]);
  assert.notDeepEqual(cavernFormula(830), formulas[1]);
  assert.equal(formulas[1].clauses.length, 8);
  assert.equal(formulas[1].variableCount, 5);
  assert.ok(reference(formulas[1], witnesses[1]).every(Boolean));
});

test('Mantener salto no provoca saltos adicionales. Soltarlo reduce la altura', () => {
  function jump(hold: number) {
    const world = new World(0);
    let minimum = world.player.y;
    let count = 0;
    for (let tick = 0; tick < 120; tick++) {
      world.step({ ...idle, jump: tick < hold });
      minimum = Math.min(minimum, world.player.y);
      if (world.sounds.includes('jump')) count++;
    }
    assert.equal(count, 1);
    assert.ok(world.player.grounded);
    assert.equal(world.player.y, 176);
    return minimum;
  }
  assert.ok(jump(120) < jump(4));
});

test('Un precipicio consume el intento y un mundo nuevo comienza sin decisiones', () => {
  const world = new World(0);
  world.player.x = 42 * 16 + 3;
  for (let tick = 0; tick < 40; tick++) world.step(idle);
  assert.equal(world.status, 'dead');
  const clean = new World(0);
  assert.deepEqual(clean.values, [null, null, null]);
  assert.equal(clean.coins, 0);
});

test('Los bloques entregan una recompensa por activación y el crecimiento permite romper ladrillos', () => {
  const world = new World(0);
  const p = world.player;
  function hit(kind: 'question' | 'used' | 'brick' | 'hidden', growth = false) {
    const tile = world.tiles.find(t => t.kind === kind && Boolean(t.growth) === growth)!;
    Object.assign(p, { x: tile.x + 2, y: tile.y + tile.h + 1, vy: -3, grounded: false });
    world.step({ ...idle, jump: true });
    return tile;
  }
  const block = hit('question');
  assert.equal(block.kind, 'used');
  assert.equal(world.coins, 1);
  hit('used');
  assert.equal(world.coins, 1);
  hit('hidden');
  assert.equal(world.coins, 2);
  hit('question', true);
  const growth = world.items.find(item => item.kind === 'mushroom')!;
  Object.assign(p, { x: growth.x, y: growth.y, vy: 0 });
  world.step(idle);
  assert.ok(p.big);
  assert.ok(!world.items.includes(growth));
  assert.ok(world.sounds.includes('power'));
  const brick = hit('brick');
  assert.ok(!world.tiles.includes(brick));
  assert.ok(world.sounds.includes('break'));
  assert.ok(world.particles.length > 0);
});

test('Pisar la tortuga produce un caparazón que puede golpear a otro enemigo', () => {
  const world = new World(0);
  const turtle = world.enemies.find(enemy => enemy.kind === 'turtle')!;
  const p = world.player;
  Object.assign(p, { x: turtle.x, y: turtle.y - p.h - 1, vy: 2, grounded: false });
  world.step(idle);
  assert.equal(turtle.kind, 'shell');
  assert.equal(turtle.vx, 0);
  assert.ok(p.vy < 0);
  Object.assign(p, { x: turtle.x - p.w + 1, y: 176, vy: 0 });
  world.step(idle);
  assert.ok(turtle.vx > 0);
  const target = world.enemies.find(enemy => enemy.kind === 'walker')!;
  Object.assign(target, { x: turtle.x + 17, y: 178 });
  world.step(idle);
  assert.ok(!world.enemies.includes(target));
  assert.equal(world.status, 'playing');
});

test('Un golpe lateral pierde el crecimiento y protege durante un intervalo finito', () => {
  const world = new World(0);
  const enemy = world.enemies[0];
  const p = world.player;
  Object.assign(p, { big: true, x: enemy.x, y: 176 });
  world.step(idle);
  assert.equal(p.big, false);
  assert.ok(p.invulnerable > 0);
  world.step(idle);
  assert.equal(world.status, 'playing');
  for (let tick = 0; tick < 100; tick++) {
    p.x = enemy.x;
    world.step(idle);
  }
  assert.equal(world.status, 'dead');
});

test('El enemigo de tubería emerge y se repliega periódicamente', () => {
  const world = new World(0);
  const plant = world.enemies.find(enemy => enemy.kind === 'plant')!;
  world.player.x = plant.x + 30;
  const heights = new Set<number>();
  for (let tick = 0; tick < 190; tick++) {
    world.step(idle);
    heights.add(plant.h);
  }
  assert.ok(heights.has(0) && heights.has(22));
  assert.equal(world.status, 'playing');
});

test('La tubería opcional permite un único desvío y conserva las variables pendientes', () => {
  const world = new World(0);
  const pipe = world.tiles.find(tile => tile.entrance)!;
  const p = world.player;
  Object.assign(p, { x: pipe.x + 10, y: pipe.y - p.h });
  world.step(idle);
  for (let tick = 0; tick < 36; tick++) world.step({ ...idle, down: true });
  assert.equal(world.coins, 1);
  assert.equal(p.x, pipe.destination! + 10);
  assert.equal(pipe.entrance, false);
  assert.deepEqual(world.values, [null, null, null]);
});

test('El ascensor traslada al personaje conservando el contacto de los pies', () => {
  const world = new World(1);
  const lift = world.tiles.find(tile => tile.kind === 'moving' && tile.x === 55 * 16)!;
  const p = world.player;
  Object.assign(p, { x: lift.x + 10, y: lift.y - p.h - 2, vy: 4 });
  for (let tick = 0; tick < 140; tick++) {
    world.step(idle);
    assert.ok(p.grounded);
    assert.equal(p.y + p.h, lift.y);
  }
});
