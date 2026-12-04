// The Vowel Heist — input. Keyboard and mouse, wired to the engine.
// It keeps the guess box in sync with engine state and hands every move to
// the engine; rendering stays the renderer's job.

import { buyVowel, skipWord, startPlay, submitGuess } from './engine.js';
import { flashGuess, render } from './render.js';
import { blip } from './sound.js';

export function wireInput(state, onScreenChange) {
  const guess = document.getElementById('guess');

  const afterMove = (result) => {
    if (result === 'cracked') {
      flashGuess('cracked');
      blip('crack');
    } else if (result === 'wrong') {
      flashGuess('wrong');
      blip('wrong');
    }
    render(state);
    onScreenChange(state.screen);
  };

  const submit = () => {
    const value = guess.value;
    const result = submitGuess(state, value);
    if (result === 'ignored') return;
    guess.value = '';
    afterMove(result);
  };

  guess.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    }
  });
  guess.addEventListener('input', () => {
    state.guess = guess.value;
  });

  document.getElementById('btn-hint').addEventListener('click', () => {
    const bought = buyVowel(state);
    if (bought) blip('hint');
    render(state);
  });

  document.getElementById('btn-skip').addEventListener('click', () => {
    skipWord(state);
    blip('wrong');
    guess.value = '';
    render(state);
    onScreenChange(state.screen);
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    startPlay(state);
    blip('start');
    render(state);
    onScreenChange(state.screen);
    guess.focus();
  });

  document.getElementById('btn-again').addEventListener('click', () => {
    startPlay(state);
    blip('start');
    render(state);
    onScreenChange(state.screen);
    guess.focus();
  });

  document.addEventListener('keydown', (event) => {
    // The guess box handles its own Enter; the same keypress must not also
    // trigger the title/end shortcuts as it bubbles up to the document.
    if (event.target === guess) return;
    if (state.screen === 'title' && event.key === 'Enter') {
      document.getElementById('btn-start').click();
      return;
    }
    if (state.screen === 'end' && event.key === 'Enter') {
      document.getElementById('btn-again').click();
      return;
    }
    if (state.screen !== 'play') return;
    // H / S are shortcuts only when the player is not typing a guess:
    // H and S are ordinary letters inside words, so they must reach the box.
    if (document.activeElement === guess) return;
    if (event.key === 'h' || event.key === 'H') {
      event.preventDefault();
      document.getElementById('btn-hint').click();
    }
    if (event.key === 's' || event.key === 'S') {
      event.preventDefault();
      document.getElementById('btn-skip').click();
    }
  });
}
