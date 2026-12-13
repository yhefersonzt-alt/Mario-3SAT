import Phaser from 'phaser';
import { explorer } from '../core/assets.ts';
import { spawnPlayer } from '../entities/player.ts';
import { drawGoal, drawTerminals } from '../gadgets/terminals.ts';
import type { GameSession } from '../game/session.ts';
import { training } from '../levels/training.ts';
import { addPlatform, drawObservatory } from '../physics/terrain.ts';
import type { PlayScreen } from '../ui/play-screen.ts';
import { variableLabel } from '../utils/labels.ts';

function bindKeys(keyboard: Phaser.Input.Keyboard.KeyboardPlugin) {
  return {
    left: keyboard.addKey('LEFT'), right: keyboard.addKey('RIGHT'),
    a: keyboard.addKey('A'), d: keyboard.addKey('D'),
    up: keyboard.addKey('UP'), space: keyboard.addKey('SPACE'),
    interact: keyboard.addKey('E'), reset: keyboard.addKey('R'), escape: keyboard.addKey('ESC'),
  };
}

export class TrainingScene extends Phaser.Scene {
  private readonly session: GameSession;
  private readonly screen: PlayScreen;
  private player!: Phaser.Physics.Arcade.Sprite;
  private terminals!: ReturnType<typeof drawTerminals>;
  private keys?: ReturnType<typeof bindKeys>;
  private mode: 'menu' | 'playing' | 'paused' | 'won' = 'menu';
  private run = 0;
  private touchingGoal = false;
  private ready = false;

  constructor(session: GameSession, screen: PlayScreen) {
    super('training');
    this.session = session;
    this.screen = screen;
  }

  preload() {
    this.load.on('loaderror', () => this.screen.setMessage('No se pudo cargar un recurso del juego.'));
    this.load.image(explorer.key, new URL(explorer.path, document.baseURI).href);
  }

  create() {
    if (!this.textures.exists(explorer.key)) return;
    this.game.canvas.tabIndex = 0;
    this.game.canvas.setAttribute('aria-label', 'Campo de plataformas del laboratorio 3-SAT');
    this.physics.world.setBounds(0, 0, training.width, training.height + 170, true, true, true, false);
    this.cameras.main.setBounds(0, 0, training.width, training.height);
    drawObservatory(this);
    const surfaces = training.platforms.map(platform => addPlatform(this, platform));
    this.terminals = drawTerminals(this);
    const exit = drawGoal(this);
    this.player = spawnPlayer(this, training.spawn.x, training.spawn.y);
    this.physics.add.collider(this.player, surfaces);
    this.physics.add.overlap(this.player, exit, () => { this.touchingGoal = true; });
    this.cameras.main.startFollow(this.player, true, 0.14, 0.15);
    this.keys = this.input.keyboard ? bindKeys(this.input.keyboard) : undefined;
    this.physics.pause();
    this.screen.render(this.session.snapshot());
    this.screen.setOverlay('menu');
    this.ready = true;
    this.screen.primary.disabled = false;
  }

  primary() {
    if (!this.ready) return;
    if (this.mode === 'paused') {
      this.resume();
      return;
    }
    this.restart();
  }

  resume() {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    this.input.keyboard?.resetKeys();
    this.physics.resume();
    this.screen.setOverlay('playing');
    this.game.canvas.focus();
  }

  restart(message = '') {
    if (!this.ready) return;
    this.run = this.session.reset();
    this.mode = 'playing';
    this.touchingGoal = false;
    this.input.keyboard?.resetKeys();
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.reset(training.spawn.x, training.spawn.y);
    this.player.setFlipX(false);
    this.cameras.main.centerOn(training.spawn.x, training.height / 2);
    this.physics.resume();
    this.render();
    this.screen.setOverlay('playing');
    this.screen.setMessage(message);
    this.game.canvas.focus();
  }

  pause(focusAction = true) {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.touchingGoal = false;
    this.player.setVelocityX(0);
    this.input.keyboard?.resetKeys();
    this.physics.pause();
    this.screen.setOverlay('paused');
    if (focusAction) this.screen.primary.focus();
  }

  update() {
    const keys = this.keys;
    if (!keys) return;
    if (Phaser.Input.Keyboard.JustDown(keys.escape)) {
      if (this.mode === 'paused') this.resume();
      else this.pause();
      return;
    }
    if (this.mode !== 'playing') return;
    if (Phaser.Input.Keyboard.JustDown(keys.reset)) {
      this.restart('Nivel reiniciado.');
      return;
    }

    const left = keys.left.isDown || keys.a.isDown;
    const right = keys.right.isDown || keys.d.isDown;
    const direction = Number(right) - Number(left);
    this.player.setVelocityX(direction * 238);
    if (direction) this.player.setFlipX(direction < 0);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const jumpFromUp = Phaser.Input.Keyboard.JustDown(keys.up);
    const jumpFromSpace = Phaser.Input.Keyboard.JustDown(keys.space);
    if ((jumpFromUp || jumpFromSpace) && body.blocked.down) this.player.setVelocityY(-452);

    if (this.player.y > training.height + 62) {
      this.restart('Caída. Volviste al inicio y las variables se reiniciaron.');
      return;
    }
    const terminal = body.blocked.down
      ? training.terminals.find(({ x }) => Math.abs(this.player.x - x) <= 45)
      : undefined;
    if (terminal) {
      this.screen.setCue(`Terminal ${variableLabel(terminal.variable)} · E para cambiar`);
    } else if (this.player.x >= 872 && this.player.x < 930) {
      this.screen.setCue('Borde de salto · Mantén → y pulsa Espacio');
    } else if (this.player.x >= 1028) {
      this.screen.setCue('Zona de salida');
    } else {
      this.screen.setCue('Zona de pruebas · Busca los terminales');
    }
    if (Phaser.Input.Keyboard.JustDown(keys.interact) && terminal && this.session.cycle(this.run, terminal.variable)) {
      this.render();
      this.screen.setMessage(`Cambiaste ${variableLabel(terminal.variable)}.`);
    }
    if (this.touchingGoal) {
      this.touchingGoal = false;
      this.checkGoal();
    }
  }

  private render() {
    const snapshot = this.session.snapshot();
    this.screen.render(snapshot);
    for (const [index, terminal] of this.terminals.entries()) terminal.setValue(snapshot.values[index]);
  }

  private checkGoal() {
    switch (this.session.reachGoal(this.run)) {
      case 'incomplete':
        this.screen.setMessage('Meta bloqueada. Completa las tres variables.');
        break;
      case 'invalid':
        this.screen.setMessage('Meta bloqueada. Hay cláusulas falsas.');
        break;
      case 'won':
        this.mode = 'won';
        this.player.setVelocity(0, 0);
        this.physics.pause();
        this.screen.setMessage('Asignación completa y satisfactoria.');
        this.screen.setOverlay('won');
        this.screen.primary.focus();
        break;
    }
  }
}
