import { Music } from "./music.js?v=frost1";

export class AudioBus {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.muted = false;
    // The game loop stops in a hidden tab, so silence the sound with it.
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend();
      else this.ctx.resume();
    });
  }

  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.music = new Music(this.ctx, this.master);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 1;
    return this.muted;
  }

  playMusic(name) {
    if (this.music) this.music.play(name);
  }

  get jingleActive() {
    return Boolean(this.music && this.music.jingleActive);
  }

  tone(freq, dur, type = "square", gain = 0.05, slide = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  menu(chosen) {
    this.tone(chosen ? 660 : 440, chosen ? 0.12 : 0.05, "square", 0.03, chosen ? 220 : 0);
  }

  jump() {
    this.tone(320, 0.12, "square", 0.04, 180);
  }

  wand() {
    this.tone(540, 0.08, "triangle", 0.05, 220);
    this.tone(180, 0.1, "square", 0.03, -40);
  }

  crack() {
    this.tone(140, 0.08, "sawtooth", 0.04, -60);
  }

  collect() {
    this.tone(660, 0.08, "square", 0.04, 0);
    setTimeout(() => this.tone(880, 0.1, "square", 0.04, 0), 70);
  }

  key() {
    this.tone(523, 0.1, "square", 0.05);
    setTimeout(() => this.tone(659, 0.1, "square", 0.05), 90);
    setTimeout(() => this.tone(784, 0.16, "square", 0.05), 180);
  }

  alert() {
    this.tone(700, 0.09, "square", 0.04, 260);
  }

  ember() {
    this.tone(340, 0.18, "sawtooth", 0.045, -200);
  }

  statue() {
    this.tone(150, 0.09, "triangle", 0.022, -60);
  }

  cloak() {
    this.tone(880, 0.3, "sine", 0.05, -500);
    setTimeout(() => this.tone(440, 0.4, "sine", 0.05, 500), 160);
  }

  freeze() {
    this.tone(990, 0.18, "triangle", 0.05, -200);
    setTimeout(() => this.tone(660, 0.35, "sine", 0.04, -300), 90);
  }

  charge() {
    this.tone(90, 0.3, "sawtooth", 0.06, 120);
  }

  secret() {
    [587, 740, 988].forEach((f, i) => setTimeout(() => this.tone(f, 0.12, "triangle", 0.07), i * 60));
  }

  treasure() {
    [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => this.tone(f, 0.1, "square", 0.045), i * 55));
  }

  fire() {
    this.tone(220, 0.14, "sawtooth", 0.04, 400);
  }

  kill() {
    this.tone(180, 0.16, "square", 0.05, -120);
  }

  fury() {
    this.tone(70, 0.6, "sawtooth", 0.08, 130);
    setTimeout(() => this.tone(110, 0.5, "square", 0.05, -50), 180);
  }

  victory() {
    [392, 523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, "square", 0.05), i * 90));
  }

  death() {
    this.tone(300, 0.18, "sawtooth", 0.06, -180);
    setTimeout(() => this.tone(160, 0.28, "sawtooth", 0.05, -80), 140);
  }

  fairy() {
    this.tone(880, 0.08, "sine", 0.04);
    setTimeout(() => this.tone(1174, 0.12, "sine", 0.04), 80);
  }
}
