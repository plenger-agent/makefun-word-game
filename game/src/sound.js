// The Vowel Heist — sound. Tiny beeps made with the Web Audio API, no
// audio files and no network. Everything is guarded: if the browser has no
// audio, or the player never interacted, the game stays silent.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.05) {
  const ac = audio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.02);
  } catch {
    // A blocked context is not a game error.
  }
}

/** Named game sounds: 'crack' (two-note chime), 'wrong' (low buzz), 'hint', 'start'. */
export function blip(kind) {
  const ac = audio();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
  if (kind === 'crack') {
    tone(660, 0, 0.12);
    tone(990, 0.1, 0.18);
  } else if (kind === 'wrong') {
    tone(160, 0, 0.22, 'sawtooth', 0.04);
  } else if (kind === 'hint') {
    tone(520, 0, 0.1, 'triangle');
  } else if (kind === 'start') {
    tone(440, 0, 0.1);
    tone(660, 0.09, 0.12);
  }
}
