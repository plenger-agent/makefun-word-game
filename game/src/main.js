// The Vowel Heist — boot. Builds one heist from the word bank, wires input,
// runs the 30-second fuse, and renders. The ?shot= parameter (the kit's own
// screenshot convention) jumps straight to a screen for screenshots:
//   ?shot=start  the title / how-to-play screen
//   ?shot=play   a round in progress, mid-guess
//   ?shot=end    the end-of-heist screen
// with ?seed=N fixing the dealt words, so screenshots are reproducible.

import { WORDS } from './words.js';
import { createHeist, currentWord, startPlay, tick } from './engine.js';
import { render } from './render.js';
import { wireInput } from './input.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);

const state = createHeist(WORDS, seed);

// Exposed for debugging and automated play tests; the game never reads it.
window.__heist = state;
let timerId = null;

function runFuse() {
  stopFuse();
  timerId = window.setInterval(() => {
    tick(state, 0.25);
    render(state);
    if (state.screen !== 'play') stopFuse();
  }, 250);
}

function stopFuse() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

wireInput(state, (screen) => {
  if (screen === 'play') runFuse();
  else stopFuse();
});

function seedShotMode() {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    state.screen = 'title';
    return true;
  }
  if (shot === 'play') {
    startPlay(state);
    // A believable mid-heist moment: fourth word, three cracked in a row,
    // one lockpick spent, a guess half typed, the fuse half burned.
    state.index = 3;
    state.score = 187;
    state.streak = 3;
    state.bestStreak = 3;
    state.cracked = 3;
    state.lockpicks = 2;
    state.timeLeft = 18;
    state.guess = currentWord(state).word.slice(0, 5).toLowerCase();
    state.feedback = 'One more letter…';
    state.feedbackKind = 'info';
    const box = document.getElementById('guess');
    box.value = state.guess;
    return true;
  }
  if (shot === 'end') {
    startPlay(state);
    state.screen = 'end';
    state.score = 742;
    state.cracked = 8;
    state.bestStreak = 5;
    state.busted = false;
    return true;
  }
  return false;
}

seedShotMode();
render(state);
