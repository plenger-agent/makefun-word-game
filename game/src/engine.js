// The Vowel Heist — the game engine. Pure logic, no DOM: it takes a word
// list and a seed and runs one heist of ten words. The renderer reads the
// state this module owns and draws it; the input module calls its moves.

export const WORDS_PER_HEIST = 10;
export const WORD_SECONDS = 30;
export const LOCKPICKS = 3;
export const HINT_COST = 15;
export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** A small deterministic PRNG so ?seed= replays the same heist. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The consonant skeleton: vowels become blank slots, consonants stay. */
export function skeletonOf(word) {
  return [...word].map((ch) => (VOWELS.has(ch) ? '' : ch));
}

/** The skeleton as the player sees it: consonants plus any vowels bought back. */
export function visibleSkeleton(state) {
  const word = currentWord(state).word;
  return [...word].map((ch, i) =>
    VOWELS.has(ch) ? (state.revealed.has(i) ? ch : '') : ch,
  );
}

/** How far through the heist the player is, 0..1. */
export function progress(state) {
  return Math.min(1, state.index / state.words.length);
}

/** Rank titles for the end screen, by final score. A full heist pays roughly
 * 90–140 points a word, so Legend needs a near-perfect run. */
export function rankFor(score) {
  if (score >= 900) return 'Legend of the Loot';
  if (score >= 600) return 'Master Thief';
  if (score >= 300) return 'Safe Cracker';
  if (score > 0) return 'Petty Pickpocket';
  return 'Caught Red-Handed';
}

export function createHeist(wordList, seed) {
  const rand = mulberry32(seed);
  const pool = [...wordList];
  const dealt = [];
  while (dealt.length < Math.min(WORDS_PER_HEIST, pool.length)) {
    dealt.push(pool.splice(Math.floor(rand() * pool.length), 1)[0]);
  }
  return {
    screen: 'title',
    words: dealt,
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    cracked: 0,
    lockpicks: LOCKPICKS,
    timeLeft: WORD_SECONDS,
    revealed: new Set(), // indices of revealed vowels in the current word
    guess: '',
    feedback: '',
    feedbackKind: '',
    busted: false,
    lastGain: 0,
  };
}

export function currentWord(state) {
  return state.words[state.index];
}

export function startPlay(state) {
  state.screen = 'play';
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.cracked = 0;
  state.lockpicks = LOCKPICKS;
  state.timeLeft = WORD_SECONDS;
  state.revealed = new Set();
  state.guess = '';
  state.feedback = '';
  state.feedbackKind = '';
  state.busted = false;
  state.lastGain = 0;
}

function nextWord(state) {
  state.index += 1;
  state.timeLeft = WORD_SECONDS;
  state.revealed = new Set();
  state.guess = '';
  if (state.index >= state.words.length) endHeist(state, false);
}

function endHeist(state, busted) {
  state.screen = 'end';
  state.busted = busted;
}

function loseLockpick(state, why) {
  state.lockpicks -= 1;
  state.streak = 0;
  if (state.lockpicks <= 0) {
    state.feedback = `BUSTED! ${why} — no lockpicks left.`;
    state.feedbackKind = 'bad';
    endHeist(state, true);
    return true;
  }
  return false;
}

/** A guess: returns 'cracked' | 'wrong' | 'ignored'. */
export function submitGuess(state, raw) {
  if (state.screen !== 'play') return 'ignored';
  const guess = raw.trim().toUpperCase();
  if (!guess) return 'ignored';
  const word = currentWord(state).word;
  if (guess === word) {
    const timeBonus = Math.min(20, Math.ceil(state.timeLeft));
    const streakBonus = Math.min(50, state.streak * 5);
    const gain = word.length * 10 + timeBonus + streakBonus;
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.cracked += 1;
    state.feedback = `CRACKED! +${gain} points${state.streak > 1 ? ` — streak x${state.streak}` : ''}`;
    state.feedbackKind = 'good';
    nextWord(state);
    return 'cracked';
  }
  state.feedback = `"${guess}" is not the word — the vault stays shut.`;
  state.feedbackKind = 'bad';
  loseLockpick(state, 'Three strikes');
  if (state.screen === 'play') state.guess = '';
  return 'wrong';
}

/** Buy one vowel back: reveals the next hidden vowel, costs points. */
export function buyVowel(state) {
  if (state.screen !== 'play') return null;
  const word = currentWord(state).word;
  for (let i = 0; i < word.length; i++) {
    if (VOWELS.has(word[i]) && !state.revealed.has(i)) {
      if (state.score < HINT_COST) {
        state.feedback = `A vowel costs ${HINT_COST} points — you only have ${state.score}.`;
        state.feedbackKind = 'info';
        return null;
      }
      state.score -= HINT_COST;
      state.revealed.add(i);
      state.feedback = `Bought back "${word[i]}" for ${HINT_COST} points.`;
      state.feedbackKind = 'info';
      return word[i];
    }
  }
  state.feedback = 'Every vowel is already showing.';
  state.feedbackKind = 'info';
  return null;
}

/** Skip the word for one lockpick. */
export function skipWord(state) {
  if (state.screen !== 'play') return;
  state.feedback = `Skipped "${currentWord(state).word}" — one lockpick gone.`;
  state.feedbackKind = 'bad';
  if (loseLockpick(state, 'Skipped too often')) return;
  nextWord(state);
}

/** Advance the fuse by dt seconds; a time-out costs a lockpick. */
export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) {
    state.feedback = `Time's up — the word was "${currentWord(state).word}".`;
    state.feedbackKind = 'bad';
    if (loseLockpick(state, 'The fuse burned out')) return;
    nextWord(state);
  }
}
