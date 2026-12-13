import { World, type Input } from '../world/index.ts';

type Phase = 'intro' | 'play' | 'paused' | 'lost' | 'cleared' | 'over' | 'finished';
export const timeLimit = 300;

// One instance per new game. Only a cleared world contributes to the next one.
export class Campaign {
  world: World;
  lives = 3;
  phase: Phase = 'intro';
  private remaining = 70;
  private savedScore = 0;
  private savedCoins = 0;

  constructor(index: 0 | 1) {
    this.world = new World(index);
  }

  get score() { return this.savedScore + this.world.score; }
  get coins() { return this.savedCoins + this.world.coins; }
  get time() { return timeLimit - Math.floor(this.world.frame / 60); }

  pause() {
    if (this.phase === 'play') this.phase = 'paused';
  }

  resume() {
    if (this.phase === 'paused') this.phase = 'play';
  }

  retry() {
    if (this.phase === 'paused' || this.phase === 'play') this.enter(this.world.index);
  }

  private enter(index: 0 | 1) {
    this.world = new World(index);
    this.phase = 'intro';
    this.remaining = 70;
  }

  step(input: Input) {
    const w = this.world;
    if (this.remaining > 0) {
      if (--this.remaining > 0) return;
      if (this.phase === 'intro') this.phase = 'play';
      else if (this.phase === 'cleared') {
        if (w.index === 1) this.phase = 'finished';
        else {
          this.savedScore += w.score;
          this.savedCoins += w.coins;
          this.enter(1);
        }
      } else if (this.phase === 'lost') {
        if (this.lives > 0) this.enter(w.index);
        else this.phase = 'over';
      }
      return;
    }
    if (this.phase !== 'play') return;
    w.step(input);
    if (w.status === 'won') {
      this.phase = 'cleared';
      this.remaining = 145;
    } else if (w.status === 'dead' || this.time <= 0) {
      this.lives--;
      this.phase = 'lost';
      this.remaining = 92;
    }
  }
}
