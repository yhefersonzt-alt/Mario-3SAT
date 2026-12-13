import Phaser from 'phaser';
import type { Truth } from '../algorithms/sat3.ts';
import { training } from '../levels/training.ts';
import { variableLabel } from '../utils/labels.ts';

export function drawTerminals(scene: Phaser.Scene) {
  return training.terminals.map(({ variable, x }) => {
    const y = training.groundY;
    scene.add.rectangle(x, y - 19, 38, 38, 0x222847).setStrokeStyle(2, 0x8a80ce);
    scene.add.rectangle(x, y - 41, 30, 16, 0x12172f).setStrokeStyle(1, 0x5d668e);
    scene.add.text(x, y - 41, variableLabel(variable), {
      color: '#e3dcff', fontFamily: 'monospace', fontSize: '13px',
    }).setOrigin(0.5);
    const light = scene.add.rectangle(x, y - 20, 18, 5, 0x777493);
    return {
      setValue(value: Truth) {
        light.setFillStyle(value === null ? 0x777493 : value ? 0x71f3bf : 0xffb373);
      },
    };
  });
}

export function drawGoal(scene: Phaser.Scene) {
  const { x, y, width, height } = training.finish;
  scene.add.rectangle(x + width / 2, y + height / 2, width, height, 0x5bebc6, 0.09)
    .setStrokeStyle(2, 0x54acb0);
  scene.add.text(x + width / 2, y - 11, 'META', {
    color: '#96f6d7', fontFamily: 'monospace', fontSize: '15px',
  }).setOrigin(0.5);
  const zone = scene.add.zone(x + width / 2, y + height / 2, width, height);
  scene.physics.add.existing(zone, true);
  return zone;
}
