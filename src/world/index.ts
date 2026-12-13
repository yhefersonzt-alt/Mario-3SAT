import { evaluateClause, verifySolution, type Truth } from '../algorithms/sat3.ts';
import { formulas } from './formulas.ts';
import { createLevel, type Body, type Enemy, type Tile } from './levels.ts';
import { approach, move, overlaps, physics, resize, type Input } from './physics.ts';

export { formulas, witnesses } from './formulas.ts';
export type { Input } from './physics.ts';

type Pose = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'brake' | 'duck' | 'pipe'
  | 'hurt' | 'grow' | 'dead' | 'win';
type Player = Body & {
  grounded: boolean; big: boolean; facing: 1 | -1; invulnerable: number; pose: Pose;
};
type Particle = { x: number; y: number; vx: number; vy: number; life: number };

export class World {
  readonly index: 0 | 1;
  readonly width;
  readonly flagX;
  readonly forks;
  readonly gates;
  readonly tiles;
  readonly items;
  readonly enemies;
  readonly values: Truth[];
  readonly sounds: string[] = [];
  readonly particles: Particle[] = [];
  readonly player: Player = {
    x: 40, y: 176, w: 12, h: 16, vx: 0, vy: 0,
    grounded: true, big: false, facing: 1, invulnerable: 0, pose: 'idle',
  };
  clauses: Truth[];
  passed = 0;
  frame = 0;
  score = 0;
  coins = 0;
  status: 'playing' | 'dead' | 'won' = 'playing';

  private readonly movers;
  private standingOn?: Tile;
  private jumpHeld = false;
  private jumpBuffer = 0;
  private coyote = 0;
  private growing = 0;
  private transport?: { pipe: Tile; exit: Tile; ticks: number };
  private exitedCave = false;

  constructor(index: 0 | 1) {
    const level = createLevel(index);
    this.index = index;
    this.width = level.width;
    this.flagX = level.flagX;
    this.forks = level.forks;
    this.gates = level.gates;
    this.tiles = level.tiles;
    this.movers = level.movers;
    this.items = level.items;
    this.enemies = level.enemies;
    this.values = Array<Truth>(formulas[index].variableCount).fill(null);
    this.clauses = this.gates.map(() => null);
  }

  step(input: Input): void {
    this.sounds.length = 0;
    if (this.status !== 'playing') return;
    this.frame++;
    this.effects();
    this.movePlatforms();
    if (this.transport) {
      this.travel();
      return;
    }
    const p = this.player;
    if (p.invulnerable > 0) p.invulnerable--;
    if (this.growing > 0) this.growing--;
    const pipe = this.standingOn;
    if (input.down && pipe?.entrance && Math.abs(p.x + p.w / 2 - pipe.x - 16) <= 12) {
      const exit = this.tiles.find(tile => tile.kind === 'pipe' && tile.x === pipe.destination);
      if (exit && (this.index === 0 || this.passed === this.gates.length)) {
        this.transport = { pipe, exit, ticks: 0 };
        this.sounds.push('pipe');
        this.travel();
        return;
      }
    }
    const solids = this.tiles.filter(tile => Math.abs(tile.x - p.x) < 480);
    const doors = this.gates.filter(gate => !gate.open);
    const oldFeet = p.y + p.h;
    this.control(input, solids, doors);
    if (p.y > 224) {
      this.lose();
      return;
    }
    this.collect(solids, doors);
    this.patrol(solids, doors, oldFeet);
    if (this.status === 'playing') this.progress();
  }

  private control(input: Input, solids: Tile[], doors: typeof this.gates) {
    const p = this.player;
    const duck = input.down && p.grounded;
    const targetHeight = duck ? 12 : p.big ? 26 : 16;
    if (targetHeight <= p.h || !solids.some(tile => tile.kind !== 'hidden' && tile.kind !== 'moving'
      && overlaps({ ...p, y: p.y + p.h - targetHeight, h: targetHeight }, tile))) {
      resize(p, targetHeight);
    }
    const direction = duck ? 0 : Number(input.right) - Number(input.left);
    if (direction) p.facing = direction > 0 ? 1 : -1;
    const acceleration = p.grounded ? physics.groundAcceleration : physics.airAcceleration;
    const target = direction * (input.run ? physics.run : physics.walk);
    p.vx = approach(p.vx, target, direction ? acceleration : p.grounded ? physics.drag : 0.045);
    if (p.grounded) this.coyote = physics.coyoteTicks;
    if (input.jump && !this.jumpHeld) this.jumpBuffer = physics.bufferTicks;
    this.jumpHeld = input.jump;
    if (!input.jump && p.vy < -2.6) p.vy = -2.6;
    if (this.jumpBuffer > 0 && this.coyote > 0 && !duck) {
      this.coyote = this.jumpBuffer = 0;
      p.vy = -physics.jump;
      this.sounds.push('jump');
    }
    this.coyote = Math.max(0, this.coyote - 1);
    this.jumpBuffer = Math.max(0, this.jumpBuffer - 1);
    const { ground, ceiling } = move(p, solids, doors);
    p.x = Math.max(0, Math.min(this.width - p.w, p.x));
    if (p.y < 0) {
      p.y = 0;
      p.vy = 0;
    }
    p.grounded = Boolean(ground);
    this.standingOn = ground;
    if (ceiling) this.strike(ceiling);
    if (p.invulnerable > 78) p.pose = 'hurt';
    else if (this.growing) p.pose = 'grow';
    else if (!p.grounded) p.pose = p.vy < 0 ? 'jump' : 'fall';
    else if (duck) p.pose = 'duck';
    else if (direction * p.vx < 0) p.pose = 'brake';
    else if (Math.abs(p.vx) > physics.walk) p.pose = 'run';
    else p.pose = p.vx ? 'walk' : 'idle';
  }

  private progress() {
    const center = this.player.x + this.player.w / 2;
    const formula = formulas[this.index];
    for (const { x, variable } of this.forks) {
      if (this.values[variable] !== null || center < x || center >= x + 16) continue;
      this.values[variable] = this.player.y + this.player.h <= 144;
      this.clauses = formula.clauses.map(clause => evaluateClause(clause, this.values));
      this.sounds.push('variable');
    }
    if (this.values.includes(null)) return;
    const gate = this.gates[this.passed];
    if (gate && this.clauses[this.passed] === true) {
      if (!gate.open) this.sounds.push('gate');
      gate.open = true;
      if (center >= gate.x + gate.w && center < gate.x + gate.w + 16) {
        this.passed++;
        this.score += 250;
      }
    }
    if (this.passed !== this.gates.length || Math.abs(center - this.flagX) > 8
      || this.player.y + this.player.h < 66 || (this.index === 1 && !this.exitedCave)) return;
    if (verifySolution(formula, this.values)) {
      this.status = 'won';
      this.player.pose = 'win';
      this.score += 1000;
      this.sounds.push('win');
    }
  }

  private travel() {
    const trip = this.transport!;
    const p = this.player;
    const ticks = ++trip.ticks;
    const pipe = ticks <= 18 ? trip.pipe : trip.exit;
    p.vx = p.vy = 0;
    p.pose = 'pipe';
    p.x = pipe.x + (pipe.w - p.w) / 2;
    p.y = pipe.y - p.h * Math.abs(18 - ticks) / 18;
    if (ticks === 36) {
      this.standingOn = trip.exit;
      this.transport = undefined;
      if (this.index === 1) this.exitedCave = true;
      else {
        trip.pipe.entrance = false;
        this.coin();
      }
    }
  }

  private movePlatforms() {
    for (const platform of this.movers) {
      const phase = Math.sin(this.frame / 38);
      const x = platform.x + phase * platform.dx;
      const y = platform.y + phase * platform.dy;
      const tile = platform.tile;
      if (this.standingOn === tile) {
        this.player.x += x - tile.x;
        this.player.y += y - tile.y;
      }
      tile.x = x;
      tile.y = y;
    }
  }

  private coin() {
    this.coins++;
    this.score += 100;
    this.sounds.push('coin');
  }

  private strike(tile: Tile) {
    if (tile.kind === 'brick' && this.player.big) {
      this.tiles.splice(this.tiles.indexOf(tile), 1);
      this.sounds.push('break');
      this.score += 50;
      for (const vx of [-1.8, -0.8, 0.8, 1.8]) {
        this.particles.push({ x: tile.x + 8, y: tile.y, vx, vy: -4 + Math.abs(vx), life: 32 });
      }
      return;
    }
    this.sounds.push('bump');
    if (tile.kind === 'used' || tile.kind === 'stone' || tile.kind === 'pipe') return;
    tile.bump = 5;
    if (tile.kind !== 'question' && tile.kind !== 'hidden') return;
    tile.kind = 'used';
    if (tile.growth) {
      this.items.push({ kind: 'mushroom', x: tile.x + 1, y: tile.y - 15, w: 14, h: 14, vx: 0.9, vy: -1 });
    } else this.coin();
  }

  private collect(solids: Tile[], doors: typeof this.gates) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (Math.abs(item.x - this.player.x) > 420) continue;
      if (item.kind === 'mushroom') {
        const speed = item.vx;
        if (move(item, solids, doors).wall) item.vx = -speed;
      }
      if (item.y > 224) this.items.splice(i, 1);
      else if (overlaps(this.player, item)) {
        this.items.splice(i, 1);
        if (item.kind === 'coin') this.coin();
        else {
          this.player.big = true;
          this.growing = 20;
          this.score += 500;
          this.sounds.push('power');
        }
      }
    }
  }

  private effects() {
    for (const tile of this.tiles) {
      if (tile.bump) tile.bump = Math.max(0, tile.bump - 0.6);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const part = this.particles[i];
      part.x += part.vx;
      part.y += part.vy;
      part.vy += physics.gravity;
      if (--part.life <= 0) this.particles.splice(i, 1);
    }
  }

  private patrol(solids: Tile[], doors: typeof this.gates, oldFeet: number) {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (Math.abs(enemy.x - p.x) > 420) continue;
      if (enemy.kind === 'plant') {
        enemy.h = Math.max(0, Math.round(Math.sin(this.frame / 30) * 22));
        enemy.y = enemy.baseY - enemy.h;
        continue;
      }
      const speed = enemy.vx;
      const { wall } = move(enemy, solids, doors);
      if (wall || (enemy.kind !== 'shell' && (enemy.x < enemy.minX || enemy.x > enemy.maxX))) {
        enemy.vx = -speed;
      }
      if (enemy.kind === 'shell' && enemy.vx) {
        for (const other of this.enemies) {
          if (other !== enemy && other.kind !== 'plant' && overlaps(enemy, other)) {
            other.y = 256;
            this.score += 200;
            this.sounds.push('stomp');
          }
        }
      }
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (enemy.y > 224 || enemy.x < -32 || enemy.x > this.width) this.enemies.splice(i, 1);
      else if (enemy.h > 0 && overlaps(enemy, p) && p.invulnerable === 0) {
        this.contact(enemy, oldFeet);
        if (this.status !== 'playing') break;
      }
    }
  }

  private contact(enemy: Enemy, oldFeet: number) {
    const p = this.player;
    if (enemy.kind !== 'plant' && oldFeet <= enemy.y + 3 && p.vy > 0) {
      p.vy = -4;
      this.coyote = 0;
      this.score += 200;
      this.sounds.push('stomp');
      if (enemy.kind === 'walker') this.enemies.splice(this.enemies.indexOf(enemy), 1);
      else {
        resize(enemy, 12);
        enemy.kind = 'shell';
        enemy.vx = 0;
      }
    } else if (enemy.kind === 'shell' && enemy.vx === 0) {
      enemy.vx = p.x < enemy.x ? 4 : -4;
      enemy.x = p.x < enemy.x ? p.x + p.w : p.x - enemy.w;
      this.sounds.push('stomp');
    } else if (p.big) {
      p.big = false;
      p.invulnerable = 90;
      resize(p, 16);
      p.pose = 'hurt';
      this.sounds.push('hurt');
    } else this.lose();
  }

  private lose() {
    this.player.pose = 'dead';
    this.status = 'dead';
    this.sounds.push('death');
  }
}
