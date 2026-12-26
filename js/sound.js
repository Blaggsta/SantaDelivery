// Sound effects, made by the app itself so there are no sound files to download.
let ctx = null;
export const sound = {
  on: true,

  /** Browsers only allow sound after a tap, so call this from one. */
  unlock() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      // Phones can pause sound after a while without it.
      if (ctx && ctx.state !== "running") ctx.resume().catch(() => {});
    } catch (err) { console.warn("Sound unavailable", err); }
  },

  /** play(name): "right", "wrong", "order", "win", "lose" or "tick" */
  play(name) {
    if (!this.on || !ctx) return;
    SOUNDS[name]();
  },
};

/** One note, sliding from one pitch to another. Times are in seconds. */
function note(from, to, start, length, type = "sine", volume = 0.18) {
  const t = ctx.currentTime + start, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

const SOUNDS = {
  right() { note(300, 1500, 0, 0.18, "sawtooth", 0.07); note(1047, 1047, 0.16, 0.18); note(1568, 1568, 0.25, 0.3); },
  wrong() { note(220, 110, 0, 0.3, "square", 0.08); },
  order() { [784, 988, 1175].forEach((f, i) => note(f, f, 0.4 + i * 0.09, 0.2, "triangle")); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, f, 0.35 + i * 0.13, 0.3, "triangle", 0.22)); },
  lose() { [392, 330, 262].forEach((f, i) => note(f, f * 0.97, i * 0.22, 0.35, "triangle")); },
  tick() { note(880, 880, 0, 0.06, "square", 0.04); },
};
