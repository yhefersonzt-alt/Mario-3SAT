type Score = Record<string, number[]>;


export class Sound {
  constructor(private readonly score: Score) {}
  private context?: AudioContext;
  private output?: GainNode;
  private notes = new Set<OscillatorNode>();
  private nextBeat = 0;
  private beat = 0;
  volume = 0.4;
  muted = false;

  unlock() {
    if (!this.context && window.AudioContext) {
      this.context = new AudioContext();
      this.output = this.context.createGain();
      this.output.connect(this.context.destination);
      this.adjust();
    }
    if (this.context?.state === 'suspended') void this.context.resume();
  }

  adjust() {
    if (this.output) this.output.gain.value = this.muted ? 0 : this.volume;
  }

  stop() {
    for (const note of this.notes) note.stop();
    this.notes.clear();
    this.nextBeat = 0;
    this.beat = 0;
  }

  private note(key:number, time:number, length:number, bass = false) {
    const ctx = this.context;
    if (!key || !ctx || !this.output || this.muted) return;
    const voice = ctx.createOscillator();
    const envelope = ctx.createGain();
    voice.type = bass ? 'triangle' : 'square';
    voice.frequency.value = 440 * 2 ** ((key - 69) / 12);
    envelope.gain.setValueAtTime(bass ? 0.22 : 0.08, time);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + length);
    voice.connect(envelope).connect(this.output);
    voice.onended = () => this.notes.delete(voice);
    this.notes.add(voice);
    voice.start(time);
    voice.stop(time + length);
  }

  play(name:string) {
    if (!Object.hasOwn(this.score, name) || !this.context) return;
    const duration = ['death','win','over'].includes(name) ? 0.115 : 0.047;
    const now = this.context.currentTime;
    this.score[name].forEach((key, i) => this.note(key, now + i * duration, duration * 1.8));
  }

  music(index:number) {
    if (!this.context || this.context.state !== 'running') return;
    const now = this.context.currentTime;
    if (this.nextBeat > now + 0.08) return;
    const tune = index ? this.score.cave : this.score.day;
    const length = index ? 0.18 : 0.14;
    const time = Math.max(this.nextBeat, now);
    this.note(tune[this.beat], time, length * 1.45);
    if (this.beat % 4 === 0) {
      const bass = index ? [40,36,38,35,40,36,33,35] : [48,45,41,43,48,45,41,43];
      this.note(bass[Math.floor(this.beat/8)], time, length * 3, true);
    }
    this.nextBeat = time + length;
    this.beat = (this.beat + 1) % tune.length;
  }
}
