import Phaser from 'phaser';
import { explorer } from '../core/assets.ts';

export function spawnPlayer(scene: Phaser.Scene, x: number, y: number) {
  const player = scene.physics.add.sprite(x, y, explorer.key)
    .setScale(2)
    .setCollideWorldBounds(true)
    .setMaxVelocity(238, 700)
    .setDepth(3);
  const body = player.body as Phaser.Physics.Arcade.Body;
  body.setSize(12, 17).setOffset(2, 2);
  return player;
}
