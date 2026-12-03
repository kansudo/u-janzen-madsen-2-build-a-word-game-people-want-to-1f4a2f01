// Synthesized sound effects (WebAudio, no audio files): a click for each
// letter, a rising chime for a found word, a low buzz for a wrong one, and a
// little fanfare when a word is covered. Nothing plays before the first
// interaction, and M mutes everything.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.12) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

export const sfx = {
  key() { tone(520, 0, 0.06, 'triangle', 0.06); },
  found() { tone(523, 0, 0.12); tone(659, 0.08, 0.12); tone(784, 0.16, 0.18); },
  wrong() { tone(160, 0, 0.18, 'sawtooth', 0.07); },
  complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22)); },
  tick() { tone(880, 0, 0.05, 'square', 0.04); },
  click() { tone(440, 0, 0.05, 'triangle', 0.05); },
};
