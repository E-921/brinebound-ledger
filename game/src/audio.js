// Synthesised sound: short WebAudio blips, no audio files, no network.
// Starts on the first click or keypress, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const now = ac.currentTime;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain || 0.08, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playSound(name) {
  if (name === 'card') tone(520, 0.09, 'triangle', 0.05, 760);
  else if (name === 'hit') tone(180, 0.14, 'square', 0.06, 90);
  else if (name === 'block') tone(300, 0.1, 'sine', 0.07, 240);
  else if (name === 'brine') tone(880, 0.16, 'sine', 0.05, 1320);
  else if (name === 'kill') { tone(420, 0.2, 'triangle', 0.08, 120); tone(210, 0.3, 'sine', 0.06, 70); }
  else if (name === 'hurt') tone(140, 0.18, 'sawtooth', 0.05, 80);
  else if (name === 'coin') { tone(990, 0.08, 'square', 0.04); setTimeout(() => tone(1320, 0.12, 'square', 0.04), 70); }
  else if (name === 'turn') tone(392, 0.1, 'triangle', 0.05, 523);
  else if (name === 'win') { tone(523, 0.16, 'triangle', 0.08); setTimeout(() => tone(659, 0.16, 'triangle', 0.08), 140); setTimeout(() => tone(784, 0.3, 'triangle', 0.09), 280); }
  else if (name === 'lose') tone(330, 0.5, 'sine', 0.08, 110);
  else if (name === 'select') tone(660, 0.06, 'sine', 0.04);
}
