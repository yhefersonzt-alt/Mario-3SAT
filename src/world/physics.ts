import type { Body, Rect, Tile } from './levels.ts';

// Units are pixels per fixed tick (60 ticks per second).
export const physics = {
  walk: 1.7, run: 2.5, jump: 5.6, gravity: 0.205, terminal: 6,
  groundAcceleration: 0.21, airAcceleration: 0.12, drag: 0.22,
  coyoteTicks: 5, bufferTicks: 5,
} as const;

export type Input = {
  left: boolean; right: boolean; down: boolean; jump: boolean; run: boolean;
};

export function overlaps(a: Rect, b: Rect) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function approach(current: number, target: number, amount: number) {
  return current + Math.sign(target - current) * Math.min(amount, Math.abs(target - current));
}

export function move(body: Body, tiles: Tile[], gates: Rect[]) {
  const oldX = body.x;
  const oldY = body.y;
  const speed = body.vx;
  body.x += speed;
  function stopAtWall(block: Rect) {
    if (!overlaps(body, block)) return;
    if (speed > 0 && oldX + body.w <= block.x) body.x = block.x - body.w;
    else if (speed < 0 && oldX >= block.x + block.w) body.x = block.x + block.w;
    else return;
    body.vx = 0;
  }
  for (const block of tiles) {
    if (block.kind !== 'hidden' && block.kind !== 'moving') stopAtWall(block);
  }
  for (const gate of gates) stopAtWall(gate);

  body.vy = Math.min(physics.terminal, body.vy + physics.gravity);
  body.y += body.vy;
  let ground: Tile | undefined;
  let ceiling: Tile | undefined;
  for (const tile of tiles) {
    if (!overlaps(body, tile)) continue;
    if (body.vy >= 0 && oldY + body.h <= tile.y + 0.001 && tile.kind !== 'hidden') {
      body.y = tile.y - body.h;
      body.vy = 0;
      ground = tile;
    } else if (body.vy < 0 && oldY >= tile.y + tile.h && tile.kind !== 'moving') {
      body.y = tile.y + tile.h;
      body.vy = 0;
      ceiling = tile;
    }
  }
  return { ground, ceiling, wall: speed !== 0 && body.vx === 0 };
}

export function resize(body: Body, height: number) {
  body.y += body.h - height;
  body.h = height;
}
