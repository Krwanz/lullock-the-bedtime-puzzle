// LullabyAudio: every sound Lullock makes is synthesised here with the
// Web Audio API, so the game ships no audio files at all. A low pad hums
// under the session and grows quieter as the room dims; each light that
// settles rings one soft chime, lower and quieter than the last; the
// breathing cue swells almost silently with each breath in.
//
// Sound only starts after the player's first gesture, as browsers require,
// and stays silent in screenshot mode, where there is no gesture.

export class LullabyAudio {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.muted = false;
    this.started = false;
    // Volume of the whole session, 1 at the bright opening, near 0 by night.
    this.sessionVolume = 1;
  }

  // Call from the first pointer or key gesture. Safe to call twice.
  unlock() {
    if (this.started) {
      if (this.context && this.context.state === 'suspended') this.context.resume();
      return;
    }
    this.started = true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.context = new AudioContext();
      this.buildPad();
    } catch (err) {
      // No audio on this machine: the game plays silently, which is fine
      // for a bedtime puzzle.
      this.context = null;
    }
  }

  // Two detuned triangle waves through a lowpass filter, breathing slowly
  // on a long LFO, so the pad never sits still and never startles.
  buildPad() {
    const ctx = this.context;
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.4;
    this.padGain.connect(filter);
    filter.connect(ctx.destination);

    const tones = [110, 164.81, 220];
    for (const freq of tones) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 6;
      const voice = ctx.createGain();
      voice.gain.value = 0.05;
      osc.connect(voice);
      voice.connect(this.padGain);
      osc.start();
    }
    // Slow swell: 12 seconds in, 12 seconds out.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1 / 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(this.padGain.gain);
    lfo.start();
    this.padGain.gain.linearRampToValueAtTime(
      0.5 * this.sessionVolume,
      ctx.currentTime + 3,
    );
  }

  // The room dims: the pad follows, smoothly, never in a jump.
  setDim(progress) {
    this.sessionVolume = 1 - progress * 0.85;
    if (this.context && this.padGain) {
      this.padGain.gain.linearRampToValueAtTime(
        0.5 * this.sessionVolume * (this.muted ? 0 : 1),
        this.context.currentTime + 1.5,
      );
    }
  }

  // One soft chime when a light settles: a sine with a faint harmonic,
  // fading over three slow seconds. Later chimes sit lower and quieter.
  chime(freq, settledCount, moteCount) {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const when = ctx.currentTime;
    const level = 0.22 * (1 - (settledCount / moteCount) * 0.6);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = freq * 2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 3);
    const overGain = ctx.createGain();
    overGain.gain.value = 0.25;
    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    overtone.start(when);
    osc.stop(when + 3.1);
    overtone.stop(when + 3.1);
  }

  // A barely-there swell under each breath in of the closing cue.
  breathSwell() {
    if (!this.context || this.muted) return;
    const ctx = this.context;
    const when = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 98;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(0.06 * this.sessionVolume, when + 2);
    gain.gain.linearRampToValueAtTime(0, when + 4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + 4.1);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.context && this.padGain) {
      this.padGain.gain.linearRampToValueAtTime(
        this.muted ? 0 : 0.5 * this.sessionVolume,
        this.context.currentTime + 0.4,
      );
    }
    return this.muted;
  }
}
