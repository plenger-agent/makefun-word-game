// The Vowel Heist — the renderer. It owns the DOM and nothing else: given
// the engine state it shows the right screen and paints the HUD, the
// skeleton tiles, the timer and the feedback. It never changes game state.

import { VOWELS, currentWord, rankFor, visibleSkeleton } from './engine.js';

const $ = (id) => document.getElementById(id);

const screens = {
  title: $('screen-title'),
  play: $('screen-play'),
  end: $('screen-end'),
};

function showScreen(name) {
  for (const [key, el] of Object.entries(screens)) {
    el.classList.toggle('hidden', key !== name);
  }
}

function renderSkeleton(state) {
  const box = $('skeleton');
  box.innerHTML = '';
  const word = currentWord(state).word;
  [...word].forEach((ch, i) => {
    const tile = document.createElement('span');
    if (VOWELS.has(ch)) {
      tile.className = 'tile vowel' + (state.revealed.has(i) ? ' revealed' : '');
      tile.textContent = state.revealed.has(i) ? ch : '';
      tile.title = 'stolen vowel';
    } else {
      tile.className = 'tile';
      tile.textContent = ch;
    }
    box.appendChild(tile);
  });
}

function renderHud(state) {
  $('hud-score').textContent = String(state.score);
  $('hud-streak').textContent = String(state.streak);
  const picks = '●'.repeat(Math.max(0, state.lockpicks)) + '○'.repeat(Math.max(0, 3 - state.lockpicks));
  $('hud-picks').textContent = picks;
}

function renderPlay(state) {
  const word = currentWord(state);
  $('round-label').textContent = `WORD ${state.index + 1} / ${state.words.length}`;
  $('word-category').textContent = word.category;
  $('word-clue').textContent = word.clue;
  renderSkeleton(state);
  const pct = Math.max(0, (state.timeLeft / 30) * 100);
  const fill = $('timer-fill');
  fill.style.width = `${pct}%`;
  fill.classList.toggle('low', state.timeLeft <= 5);
  $('timer-label').textContent = `${Math.ceil(state.timeLeft)}s`;
  const guess = $('guess');
  if (document.activeElement !== guess && state.guess !== guess.value) guess.value = state.guess;
  $('btn-hint').disabled = state.score < 15;
}

function renderFeedback(state) {
  const fb = $('feedback');
  fb.textContent = state.feedback || ' ';
  fb.className = 'feedback' + (state.feedbackKind ? ` ${state.feedbackKind}` : '');
  $('status').textContent = state.feedback || '';
}

function renderEnd(state) {
  $('end-kicker').textContent = state.busted ? 'BUSTED!' : 'HEIST COMPLETE';
  $('end-title').textContent = state.busted
    ? 'The vault slammed shut.'
    : 'The vault is open.';
  $('end-line').textContent = state.busted
    ? `You cracked ${state.cracked} of ${state.words.length} words before the lockpicks ran out.`
    : `You cracked ${state.cracked} of ${state.words.length} words.`;
  $('end-score').textContent = String(state.score);
  $('end-cracked').textContent = `${state.cracked} / ${state.words.length}`;
  $('end-streak').textContent = String(state.bestStreak);
  $('end-rank').textContent = rankFor(state.score);
}

export function render(state) {
  showScreen(state.screen);
  renderHud(state);
  renderFeedback(state);
  if (state.screen === 'play') renderPlay(state);
  if (state.screen === 'end') renderEnd(state);
}

/** Flash the guess box after a wrong answer; green flash after a crack. */
export function flashGuess(kind) {
  const guess = $('guess');
  guess.classList.remove('shake', 'good');
  void guess.offsetWidth; // restart the animation
  if (kind === 'wrong') guess.classList.add('shake');
  if (kind === 'cracked') guess.classList.add('good');
}
