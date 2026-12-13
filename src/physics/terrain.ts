import Phaser from 'phaser';
import { training, type Platform } from '../levels/training.ts';

export function drawObservatory(scene: Phaser.Scene) {
  const distant = scene.add.graphics().setScrollFactor(0.25);
  distant.fillStyle(0x141733).fillRect(0, 0, training.width, training.height);
  distant.fillStyle(0x232550).fillRect(0, 185, training.width, 235);
  distant.fillStyle(0x302a59).fillRect(0, 214, training.width, 206);
  distant.fillStyle(0xb28ff1).fillRect(645, 76, 72, 70);
  distant.fillStyle(0x151833).fillRect(645, 76, 9, 8).fillRect(708, 137, 9, 9);
  distant.fillStyle(0xc6a7f3).fillRect(659, 87, 16, 5).fillRect(690, 118, 19, 4);

  for (let i = 0; i < 46; i++) {
    const x = (i * 167 + 19) % 1140;
    const y = (i * 59 + 13) % 200;
    distant.fillStyle(i % 4 === 0 ? 0xf0ba73 : 0x7873a7, 0.75).fillRect(x, y, i % 5 ? 2 : 4, 2);
  }

  const skyline = scene.add.graphics().setScrollFactor(0.55);
  skyline.fillStyle(0x161c38);
  for (let x = 0; x < training.width; x += 55) {
    const y = 257 + ((x * 13) % 70);
    skyline.fillRect(x, y, 46, training.height - y).fillRect(x + 9, y - 9, 28, 10);
  }
  skyline.fillStyle(0x53beaf, 0.45);
  for (let x = 24; x < training.width; x += 66) {
    skyline.fillRect(x, 327, 7, 2);
  }
}

export function addPlatform(scene: Phaser.Scene, platform: Platform) {
  const { x, y, width, height } = platform;
  const graphics = scene.add.graphics();
  graphics.fillStyle(0x121b33).fillRect(x, y, width, height);
  graphics.fillStyle(0x28415c).fillRect(x, y + 5, width, 14);
  graphics.fillStyle(0x66d7bd).fillRect(x, y, width, 3);
  graphics.fillStyle(0x324b68);
  for (let line = x + 10; line < x + width - 8; line += 22) {
    graphics.fillRect(line, y + 10, 8, 3);
  }
  if (height > 25) {
    graphics.lineStyle(1, 0x243458);
    for (let line = x + 36; line < x + width; line += 36) {
      graphics.lineBetween(line, y + 20, line, y + height);
    }
  }
  const collider = scene.add.zone(x + width / 2, y + height / 2, width, height);
  scene.physics.add.existing(collider, true);
  return collider;
}
