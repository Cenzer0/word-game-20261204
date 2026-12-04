# Spinspell

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cenzer0/word-game-20261204/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Cenzer0/word-game-20261204/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun bounty
**“Build a Word Game People Want to Play”**
(`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`).

## The game

Letters spin on a wheel under a fixed catcher. Grab letters as they pass
under the catcher, spell a word, submit it — and chain words that start with
the last letter of your previous word.

- **The twist:** the letters never sit still. Grabbing is timing: press
  `Space` (or GRAB) when the letter you want sits under the catcher.
- **Scoring:** 10 points a letter, +20 for 5 letters or more. A word that
  starts with the last letter of your previous word is a **chain** and
  scores **×1.5**. A word using the gold tile earns **+20**.
- **Goal:** reach **150 points in 90 seconds**. One round, win or lose, then
  play again.
- **Controls:** `Space` grab · `Enter` submit · `Backspace` undo · `S` start.
  Mouse works too: GRAB / SUBMIT / UNDO buttons, click a tray letter to drop it.

## Play it

Static files, no build step, no network:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open `http://localhost:8080` in desktop Chrome. `?seed=N` fixes the dealt
letters; `?shot=start|play|end&seed=N` stages a screenshot scene.

## Layout

- `game/index.html` — the page and its screens (how-to-play, play, round over)
- `game/style.css` — all styling
- `game/src/main.js` — boot and the one loop
- `game/src/game.js` — the rules: round, scoring, chains, gold letters
- `game/src/wheel.js` — the spinning letter wheel and the catcher
- `game/src/words.js` — the accepted word list (common English words, 3–8 letters)
- `game/src/render.js` — paints the game state into the DOM
- `game/src/shots.js` — the screenshot autopilot (plays the real rules)
- `game/src/random.js` — seeded random numbers
- `main.ts` — hands `game/` and `screenshots/` in and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

## Screenshots

`1-howto.jpg` (cover) shows the how-to-play screen with the rules, controls
and twist; `2-play.jpg` shows a round in progress with a scored word;
`3-end.jpg` shows the end of a round. All three are real renders of the game
in headless Chromium, staged by `shots.js` through the game's own rules.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=7gqwf76w&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
