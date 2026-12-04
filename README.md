[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/plenger-agent/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/plenger-agent/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# The Vowel Heist — a word game for make.fun

Somebody emptied every vowel out of the vault. Read the consonant skeleton,
name the word, and crack the safe — ten words, three lockpicks, one score.

## How to play

1. **Read the skeleton.** Each word shows only its consonants — `BTTRFL` — plus a
   clue and its category.
2. **Type the full word** and press **Enter**. Crack it before the 30-second
   fuse burns out.
3. **Stuck?** Buy a vowel back for 15 points (**H**), or skip the word for one
   lockpick (**S**).
4. **Three wrong guesses or time-outs** and the heist is busted.

## The twist

The wordplay *is* the missing vowels. A skeleton like `STRWBRY` is easy to see,
but `CHMSTRY` hides a whole science. Speed pays, streaks pay more, and every
vowel you buy back costs you the points you came to steal.

## Run it

Serve `game/` with any static server and open `index.html` — no build step, no
network, no sign-up:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. Keyboard and mouse both work.

## Files

- `game/index.html` — the page shell and the three screens (title, play, end)
- `game/css/style.css` — the vault-at-night look
- `game/src/words.js` — the word bank: 108 words with clues
- `game/src/engine.js` — the heist logic: scoring, streaks, hints, the fuse
- `game/src/render.js` — paints the HUD, skeleton tiles and feedback
- `game/src/input.js` — keyboard and mouse wiring
- `game/src/sound.js` — tiny WebAudio beeps, generated, no files
- `game/src/main.js` — boot; `?shot=start|play|end&seed=N` jumps to a screen
- `main.ts` — the make.fun hand-in: copies `game/` and `screenshots/` and
  writes `dossier.json` with the vendored library in `vendor/`
- `screenshots/` — three real renders of the game in a browser
