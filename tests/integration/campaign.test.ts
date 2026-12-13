import assert from 'node:assert/strict';
import { Campaign } from '../../src/game/campaign.ts';
import { route } from '../routes.ts';
import { test } from '../test.ts';

const idle = {left:false,right:false,down:false,jump:false,run:false};
function wait(game: Campaign, ticks: number) {
  for (let i=0; i<ticks; i++) game.step(idle);
}

test('La campaña conserva únicamente los puntos y monedas de mundos superados', () => {
  const game = new Campaign(0);
  for (const index of [0,1] as const) {
    assert.equal(game.phase,'intro');
    assert.equal(game.world.index,index);
    assert.ok(game.world.values.every(x=>x===null));
    wait(game,70);
    for (const input of route(index)) {
      game.step(input);
      if (String(game.phase) === 'cleared') break;
    }
    assert.equal(String(game.phase),'cleared');
    assert.equal(game.coins,index===0?21:45);
    assert.equal(game.score,index===0?4850:11250);
    wait(game,145);
  }
  assert.equal(game.phase,'finished');
  assert.equal(game.lives,3);
  const next = new Campaign(1);
  assert.equal(next.coins,0);
  assert.equal(next.score,0);
});

test('Pausar congela el reloj y reintentar descarta las decisiones y objetos', () => {
  const game = new Campaign(0);
  wait(game,70);
  for (const input of route(0).slice(0,280)) game.step(input);
  assert.equal(game.world.values[0],true);
  game.pause();
  wait(game,200);
  assert.equal(game.world.frame,280);
  game.resume();
  wait(game,1);
  assert.equal(game.world.frame,281);
  game.retry();
  assert.equal(game.time,300);
  assert.equal(game.lives,3);
  assert.equal(game.coins,0);
  assert.deepEqual(game.world.values,[null,null,null]);
});

test('El tiempo agotado y dos contactos laterales conducen a Game Over', () => {
  const game = new Campaign(0);
  wait(game,70+18000);
  assert.equal(game.time,0);
  assert.equal(game.lives,2);
  for(const remaining of [1,0]){
    wait(game,92+70);
    assert.equal(game.time,300);
    for(let i=0; i<200 && game.phase==='play'; i++) game.step({...idle,right:true});
    assert.equal(game.lives,remaining);
  }
  wait(game,92);
  assert.equal(game.phase,'over');
  game.retry();
  wait(game,200);
  assert.equal(game.lives,0);
  assert.equal(game.phase,'over');
});
