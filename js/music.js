// Original GBC-inspired 4-channel chiptune background music engine (Web Audio API)

const NOTE_OFFSETS = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4,
  F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11,
};

function noteFreq(name) {
  if (!name || name === "-" || name === ".") return 0;
  const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
  if (!m) return 0;
  const midi = (Number(m[2]) + 1) * 12 + NOTE_OFFSETS[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 4 original 8-bar (64 eighth-note steps) GBC-style compositions
const TRACKS = {
  title: {
    name: "Matin au Jardin",
    bpm: 112,
    lead: [
      "E5", ".", "G5", "A5", "C6", ".", "B5", "G5",
      "G5", ".", "D5", "E5", "B4", ".", ".", ".",
      "A4", "C5", "E5", ".", "D5", "C5", "B4", "A4",
      "G4", ".", "B4", "D5", "E5", ".", ".", ".",
      "F5", ".", "A5", "G5", "F5", "E5", "D5", "C5",
      "E5", ".", "G5", "E5", "C5", ".", ".", ".",
      "D5", "F5", "A5", ".", "G5", "F5", "E5", "D5",
      "C5", ".", "E5", "G5", "C6", ".", ".", ".",
    ],
    harm: [
      "C4", "E4", "G4", "E4", "C4", "E4", "G4", "E4",
      "B3", "D4", "G4", "D4", "B3", "D4", "G4", "D4",
      "A3", "C4", "E4", "C4", "A3", "C4", "E4", "C4",
      "G3", "B3", "E4", "B3", "G3", "B3", "E4", "B3",
      "A3", "C4", "F4", "C4", "A3", "C4", "F4", "C4",
      "G3", "C4", "E4", "C4", "G3", "C4", "E4", "C4",
      "A3", "D4", "F4", "D4", "B3", "D4", "G4", "F4",
      "C4", "E4", "G4", "E4", "C4", ".", "G4", ".",
    ],
    bass: [
      "C3", ".", ".", ".", "G2", ".", ".", ".",
      "G2", ".", ".", ".", "D3", ".", ".", ".",
      "A2", ".", ".", ".", "E3", ".", ".", ".",
      "E2", ".", ".", ".", "B2", ".", ".", ".",
      "F2", ".", ".", ".", "C3", ".", ".", ".",
      "C3", ".", ".", ".", "G2", ".", ".", ".",
      "D3", ".", "A2", ".", "G2", ".", "B2", ".",
      "C3", ".", "G2", ".", "C3", ".", ".", ".",
    ],
    drums: null,
  },

  garden: {
    name: "Route des Pelouses",
    bpm: 134,
    lead: [
      "G4", "B4", "D5", ".", "G5", ".", "F#5", "E5",
      "D5", ".", "A4", "B4", "C5", "B4", "A4", ".",
      "B4", "D5", "G5", ".", "F#5", "E5", "D5", "B4",
      "A4", ".", "D5", ".", "A4", ".", ".", ".",
      "E5", ".", "G5", "F#5", "E5", "D5", "C5", "E5",
      "D5", ".", "B4", "D5", "G5", ".", "D5", ".",
      "C5", "E5", "A5", "G5", "F#5", "E5", "D5", "C5",
      "B4", "D5", "G5", ".", "G5", ".", ".", ".",
    ],
    harm: [
      "B3", ".", "D4", ".", "B3", ".", "D4", ".",
      "A3", ".", "D4", ".", "F#4", ".", "D4", ".",
      "G3", ".", "B3", ".", "E4", ".", "B3", ".",
      "F#3", ".", "A3", ".", "D4", ".", "A3", ".",
      "G3", ".", "C4", ".", "E4", ".", "C4", ".",
      "B3", ".", "D4", ".", "B3", ".", "G3", ".",
      "A3", ".", "C4", ".", "D4", ".", "F#4", ".",
      "B3", ".", "D4", ".", "B3", ".", ".", ".",
    ],
    bass: [
      "G2", ".", "G3", ".", "D3", ".", "G2", ".",
      "D2", ".", "D3", ".", "A2", ".", "D3", ".",
      "E2", ".", "E3", ".", "B2", ".", "E3", ".",
      "D2", ".", "A2", ".", "D3", ".", "A2", ".",
      "C3", ".", "G2", ".", "C3", ".", "E3", ".",
      "G2", ".", "D3", ".", "G3", ".", "D3", ".",
      "A2", ".", "E3", ".", "D3", ".", "A2", ".",
      "G2", ".", "D3", ".", "G2", ".", ".", ".",
    ],
    drums: "K.H.S.H.K.H.S.HH".repeat(4),
  },

  park: {
    name: "Promenade au Parc",
    bpm: 124,
    lead: [
      "A4", "C5", "F5", ".", "E5", "D5", "C5", "A4",
      "G4", ".", "C5", "E5", "G5", ".", "E5", ".",
      "D5", "F5", "A5", ".", "G5", "F5", "E5", "D5",
      "C5", ".", "A4", "C5", "E5", ".", ".", ".",
      "D5", ".", "Bb4", "D5", "F5", ".", "D5", ".",
      "C5", ".", "A4", "C5", "F5", ".", "C5", ".",
      "G4", "Bb4", "D5", "F5", "E5", "D5", "C5", "Bb4",
      "A4", "C5", "F5", ".", "F5", ".", ".", ".",
    ],
    harm: [
      "C4", "F4", "A4", "F4", "C4", "F4", "A4", "F4",
      "C4", "E4", "G4", "E4", "C4", "E4", "G4", "E4",
      "D4", "F4", "A4", "F4", "D4", "F4", "A4", "F4",
      "C4", "E4", "A4", "E4", "C4", "E4", "A4", "E4",
      "Bb3", "D4", "F4", "D4", "Bb3", "D4", "F4", "D4",
      "A3", "C4", "F4", "C4", "A3", "C4", "F4", "C4",
      "Bb3", "D4", "G4", "D4", "C4", "E4", "G4", "E4",
      "A3", "C4", "F4", "C4", "A3", ".", ".", ".",
    ],
    bass: [
      "F2", ".", "C3", ".", "F3", ".", "C3", ".",
      "C3", ".", "G2", ".", "C3", ".", "E3", ".",
      "D3", ".", "A2", ".", "D3", ".", "F3", ".",
      "A2", ".", "E3", ".", "A2", ".", "C3", ".",
      "Bb2", ".", "F2", ".", "Bb2", ".", "D3", ".",
      "F2", ".", "C3", ".", "F3", ".", "C3", ".",
      "G2", ".", "D3", ".", "C3", ".", "G2", ".",
      "F2", ".", "C3", ".", "F2", ".", ".", ".",
    ],
    drums: "K..H.S.HK..H.S.H".repeat(4),
  },

  woods: {
    name: "Clairière d'Automne",
    bpm: 128,
    lead: [
      "D5", ".", "F5", "G5", "A5", ".", "G5", "F5",
      "E5", ".", "C5", "E5", "G5", ".", "E5", ".",
      "F5", "E5", "D5", "C5", "Bb4", ".", "D5", "F5",
      "E5", ".", "C#5", "A4", "E5", ".", ".", ".",
      "D5", "F5", "A5", ".", "G5", "F5", "E5", "D5",
      "G5", ".", "B5", "A5", "G5", ".", "E5", ".",
      "F5", "A5", "D6", "C6", "Bb5", "A5", "G5", "F5",
      "E5", "G5", "C#5", "E5", "D5", ".", ".", ".",
    ],
    harm: [
      "A3", "D4", "F4", "D4", "A3", "D4", "F4", "D4",
      "G3", "C4", "E4", "C4", "G3", "C4", "E4", "C4",
      "F3", "Bb3", "D4", "Bb3", "F3", "Bb3", "D4", "Bb3",
      "A3", "C#4", "E4", "C#4", "A3", "C#4", "E4", "C#4",
      "A3", "D4", "F4", "D4", "A3", "D4", "F4", "D4",
      "B3", "D4", "G4", "D4", "B3", "D4", "G4", "D4",
      "Bb3", "D4", "F4", "D4", "A3", "C#4", "E4", "C#4",
      "A3", "D4", "F4", "D4", "D4", ".", ".", ".",
    ],
    bass: [
      "D2", "D3", "A2", "D3", "D2", "D3", "A2", "D3",
      "C2", "C3", "G2", "C3", "C2", "C3", "G2", "C3",
      "Bb1", "Bb2", "F2", "Bb2", "Bb1", "Bb2", "F2", "Bb2",
      "A1", "A2", "E2", "A2", "A1", "A2", "E2", "A2",
      "D2", "D3", "A2", "D3", "D2", "D3", "A2", "D3",
      "G2", "G3", "D3", "G3", "G2", "G3", "D3", "G3",
      "Bb1", "Bb2", "F2", "Bb2", "A1", "A2", "E2", "A2",
      "D2", ".", "A2", ".", "D2", ".", ".", ".",
    ],
    drums: "K.H.S.H.K.KHS.H.".repeat(4),
  },

  challenge: {
    name: "Duel du Grand Domaine",
    bpm: 148,
    lead: [
      "E5", "G5", "B5", ".", "B5", "A5", "G5", "F#5",
      "E5", ".", "B4", "E5", "G5", ".", "F#5", ".",
      "A5", "G5", "F#5", "E5", "D5", ".", "F#5", "A5",
      "B5", ".", "G5", "E5", "B5", ".", ".", ".",
      "C6", ".", "B5", "A5", "G5", "F#5", "E5", "G5",
      "B5", ".", "A5", "G5", "F#5", ".", "D5", ".",
      "E5", "G5", "B5", "D6", "C6", "B5", "A5", "G5",
      "F#5", "A5", "B5", "D#5", "E5", ".", ".", ".",
    ],
    harm: [
      "B3", "E4", "G4", "E4", "B3", "E4", "G4", "E4",
      "B3", "E4", "G4", "E4", "B3", "D#4", "F#4", "D#4",
      "A3", "D4", "F#4", "D4", "A3", "D4", "F#4", "D4",
      "B3", "E4", "G4", "E4", "B3", "E4", "G4", "E4",
      "C4", "E4", "G4", "E4", "C4", "E4", "A4", "E4",
      "B3", "D4", "G4", "D4", "A3", "D4", "F#4", "D4",
      "C4", "E4", "G4", "E4", "A3", "C4", "E4", "C4",
      "B3", "D#4", "F#4", "D#4", "E4", ".", ".", ".",
    ],
    bass: [
      "E2", "E3", "E2", "E3", "E2", "E3", "G2", "B2",
      "E2", "E3", "G2", "E3", "B2", "B1", "D#2", "F#2",
      "D2", "D3", "D2", "D3", "A2", "D3", "F#2", "A2",
      "E2", "E3", "G2", "B2", "E2", "G2", "B2", "E3",
      "C2", "C3", "G2", "C3", "A2", "A1", "E2", "A2",
      "G2", "G3", "D3", "G3", "D2", "D3", "A2", "D3",
      "C2", "C3", "G2", "C3", "A1", "A2", "E2", "A2",
      "B1", "B2", "F#2", "B2", "E2", ".", "B1", ".",
    ],
    drums: "KHKHS.HKHKHSKHS.".repeat(4),
  },
};

export function pickTrackForLevel(levelObj, isChallenge = false) {
  if (isChallenge || levelObj?.is_challenge || levelObj?.is_daily) return "challenge";
  const arch = (levelObj?.archetype || levelObj?.name || "").toLowerCase();
  if (arch.includes("bois") || arch.includes("boisé")) return "woods";
  if (arch.includes("parc") || arch.includes("potager")) return "park";
  return "garden";
}

export class MusicPlayer {
  constructor(sfxManager) {
    this.sfx = sfxManager;
    this.enabled = true;
    this.ducked = false;
    this.suspendedByState = false;
    this.currentTrackKey = "title";
    this.stepIdx = 0;
    this.nextStepTime = 0;
    this.timerId = null;
    this.masterGain = null;
  }

  _getCtx() {
    if (!this.enabled || this.sfx.muted || this.suspendedByState) return null;
    const ctx = this.sfx._ensureCtx();
    if (!ctx) return null;
    if (!this.masterGain || this.masterGain.context !== ctx) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.ducked ? 0.35 : 1.0;
      this.masterGain.connect(ctx.destination);
    }
    return ctx;
  }

  setTrack(key) {
    const valid = TRACKS[key] ? key : "title";
    if (this.currentTrackKey !== valid) {
      this.currentTrackKey = valid;
      this.stepIdx = 0;
    }
    this.ensureRunning();
  }

  setDucked(isDucked) {
    this.ducked = Boolean(isDucked);
    if (this.masterGain && this.sfx.ctx) {
      this.masterGain.gain.setTargetAtTime(this.ducked ? 0.32 : 1.0, this.sfx.ctx.currentTime, 0.05);
    }
  }

  setSuspended(isSuspended) {
    this.suspendedByState = Boolean(isSuspended);
    if (!this.suspendedByState) this.ensureRunning();
  }

  toggleEnabled() {
    this.enabled = !this.enabled;
    if (this.enabled) this.ensureRunning();
    return this.enabled;
  }

  ensureRunning() {
    if (this.timerId !== null) return;
    this.timerId = window.setInterval(() => this._schedule(), 45);
  }

  unlockAndStart() {
    const ctx = this._getCtx();
    if (ctx && this.nextStepTime < ctx.currentTime) {
      this.nextStepTime = ctx.currentTime + 0.04;
    }
    this.ensureRunning();
  }

  _playVoice(ctx, t0, freq, dur, type, vol) {
    if (!freq || !this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(vol * 0.55, t0 + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.01);
  }

  _playDrum(ctx, t0, kind) {
    if (!this.masterGain) return;
    if (kind === "K") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(140, t0);
      osc.frequency.exponentialRampToValueAtTime(48, t0 + 0.07);
      gain.gain.setValueAtTime(0.09, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.075);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    } else if ((kind === "S" || kind === "H") && this.sfx.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.sfx.noiseBuffer;
      const filt = ctx.createBiquadFilter();
      filt.type = "highpass";
      filt.frequency.setValueAtTime(kind === "S" ? 1800 : 5600, t0);
      const gain = ctx.createGain();
      const dur = kind === "S" ? 0.065 : 0.028;
      gain.gain.setValueAtTime(kind === "S" ? 0.045 : 0.022, t0);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(this.masterGain);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    }
  }

  _schedule() {
    const ctx = this._getCtx();
    if (!ctx || ctx.state !== "running") return;

    const track = TRACKS[this.currentTrackKey] || TRACKS.title;
    const stepDur = 60 / track.bpm / 2; // eighth-note duration

    if (this.nextStepTime < ctx.currentTime - 0.15) {
      this.nextStepTime = ctx.currentTime + 0.03;
    }

    const lookahead = 0.16;
    while (this.nextStepTime < ctx.currentTime + lookahead) {
      const i = this.stepIdx % track.lead.length;
      const t = this.nextStepTime;

      const fLead = noteFreq(track.lead[i]);
      if (fLead) {
        // Slight sustain if next step is a rest/tie "."
        const sustain = track.lead[(i + 1) % track.lead.length] === "." ? 1.65 : 0.88;
        this._playVoice(ctx, t, fLead, stepDur * sustain, "square", 0.052);
      }

      const fHarm = noteFreq(track.harm[i]);
      if (fHarm) {
        this._playVoice(ctx, t, fHarm, stepDur * 0.78, "square", 0.026);
      }

      const fBass = noteFreq(track.bass[i]);
      if (fBass) {
        const bSus = track.bass[(i + 1) % track.bass.length] === "." ? 1.7 : 0.9;
        this._playVoice(ctx, t, fBass, stepDur * bSus, "triangle", 0.088);
      }

      if (track.drums) {
        const dCh = track.drums[i % track.drums.length];
        if (dCh === "K" || dCh === "S" || dCh === "H") {
          this._playDrum(ctx, t, dCh);
        }
      }

      this.nextStepTime += stepDur;
      this.stepIdx = (this.stepIdx + 1) % track.lead.length;
    }
  }
}
