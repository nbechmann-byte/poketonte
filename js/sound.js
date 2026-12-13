// Zero-asset 8-bit procedural GBC audio synthesizer using Web Audio API

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.cooldowns = new Map();
    this.noiseBuffer = null;
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const len = Math.floor(this.ctx.sampleRate * 0.25);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(ctx, t0, f0, f1, dur, type = "square", vol = 0.14) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    gain.connect(ctx.destination);

    if (type === "noise" && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(f0, t0);
      filter.frequency.linearRampToValueAtTime(f1, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    } else {
      const osc = ctx.createOscillator();
      osc.type = type === "saw" ? "sawtooth" : type;
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.linearRampToValueAtTime(f1, t0 + dur);
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    }
  }

  _seq(ctx, notes, gap = 0.012) {
    let t = ctx.currentTime;
    for (const [f0, f1, dur, type, vol] of notes) {
      this._tone(ctx, t, f0, f1, dur, type, vol);
      t += dur + gap;
    }
  }

  play(name, minInterval = 0) {
    if (this.muted) return;
    if (minInterval > 0) {
      const now = performance.now() / 1000;
      const prev = this.cooldowns.get(name) ?? -999;
      if (now - prev < minInterval) return;
      this.cooldowns.set(name, now);
    }
    const ctx = this._ensureCtx();
    if (!ctx) return;

    switch (name) {
      case "mow":
        this._tone(ctx, ctx.currentTime, 195, 130, 0.065, "saw", 0.11);
        break;
      case "mow_tall":
        this._seq(ctx, [
          [165, 115, 0.055, "saw", 0.12],
          [320, 140, 0.06, "noise", 0.11],
        ], 0.006);
        break;
      case "snip":
        this._seq(ctx, [
          [980, 1420, 0.032, "square", 0.09],
          [1400, 750, 0.038, "noise", 0.09],
        ], 0.005);
        break;
      case "rake":
        this._tone(ctx, ctx.currentTime, 640, 260, 0.09, "noise", 0.1);
        break;
      case "chainsaw":
        this._seq(ctx, [
          [140, 215, 0.075, "saw", 0.14],
          [190, 82, 0.14, "saw", 0.15],
        ], 0.004);
        break;
      case "wood_pick":
        this._seq(ctx, [
          [220, 310, 0.045, "triangle", 0.16],
          [330, 440, 0.055, "triangle", 0.14],
        ], 0.008);
        break;
      case "bin_empty":
        this._seq(ctx, [
          [440, 440, 0.06, "square", 0.1],
          [587, 587, 0.065, "square", 0.1],
          [880, 880, 0.09, "square", 0.11],
        ], 0.012);
        break;
      case "battery":
        this._seq(ctx, [
          [523, 523, 0.055, "square", 0.1],
          [659, 659, 0.055, "square", 0.1],
          [784, 784, 0.06, "square", 0.11],
          [1046, 1046, 0.11, "square", 0.12],
        ], 0.01);
        break;
      case "tool_switch":
        this._tone(ctx, ctx.currentTime, 660, 840, 0.03, "triangle", 0.1);
        break;
      case "bag_full":
        this._seq(ctx, [
          [210, 180, 0.06, "square", 0.1],
          [175, 145, 0.08, "square", 0.1],
        ], 0.02);
        break;
      case "win":
        this._seq(ctx, [
          [523, 523, 0.08, "square", 0.12],
          [659, 659, 0.08, "square", 0.12],
          [784, 784, 0.09, "square", 0.13],
          [1046, 1046, 0.11, "square", 0.13],
          [1318, 1318, 0.22, "square", 0.14],
        ], 0.02);
        break;
      case "lose":
        this._seq(ctx, [
          [392, 370, 0.11, "saw", 0.12],
          [330, 300, 0.12, "saw", 0.12],
          [262, 175, 0.24, "saw", 0.13],
        ], 0.02);
        break;
      case "splash":
        this._seq(ctx, [
          [1100, 420, 0.06, "noise", 0.12],
          [480, 760, 0.055, "triangle", 0.11],
        ], 0.008);
        break;
      case "trophy":
        this._seq(ctx, [
          [587, 587, 0.06, "square", 0.11],
          [740, 740, 0.06, "square", 0.11],
          [880, 880, 0.07, "square", 0.12],
          [1175, 1175, 0.18, "square", 0.13],
        ], 0.015);
        break;
    }
  }
}
