// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh round for a fixed number of steps, steered by a simple
// autopilot (wait for the next letter the target word needs to reach the catcher,
// grab it, submit the word), so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { WORD_SET } from './words.js';
import { startRound, submitWord, grabLetter, undoLetter, tickGame, trayWord, chainLetter } from './game.js';
import { catcherSlot } from './wheel.js';

const STEP = 1 / 60;
const START_SECONDS = 2;
const PLAY_WORDS = 1;
const END_LIMIT_SECONDS = 90;

/** Can `word` be spelled from the wheel letters plus the letters already in the tray? */
function spellableFrom(word, tray, wheelLetters) {
  const counts = {};
  for (const letter of wheelLetters) counts[letter] = (counts[letter] ?? 0) + 1;
  for (let i = tray.length; i < word.length; i += 1) {
    const letter = word[i];
    if ((counts[letter] ?? 0) <= 0) return false;
    counts[letter] -= 1;
  }
  return true;
}

/**
 * The longest word the tray's letters start and the wheel can finish, preferring
 * a chain word (one starting with the last letter of the previous word) when the
 * tray is empty. '' when no word is reachable.
 */
function targetWord(game) {
  const tray = trayWord(game);
  const chain = chainLetter(game);
  let best = '';
  for (const word of WORD_SET) {
    if (word.length < 3 || word.length > 8) continue;
    if (tray !== '' && !word.startsWith(tray)) continue;
    if (!spellableFrom(word, tray, game.wheel.letters)) continue;
    const chains = tray === '' && chain !== '' && word[0] === chain;
    const bestChains = best !== '' && tray === '' && chain !== '' && best[0] === chain;
    if (word.length > best.length || (word.length === best.length && chains && !bestChains)) best = word;
  }
  return best;
}

/** One autopilot step: grab the next needed letter, submit a finished word, or cycle a letter. */
function pilotStep(game) {
  if (game.screen !== 'play') return;
  const target = targetWord(game);
  if (target === '') {
    // No word is reachable: grab whatever is at the catcher and drop it, so the
    // wheel deals a fresh letter. A player can do exactly the same.
    grabLetter(game);
    undoLetter(game);
    return;
  }
  const tray = trayWord(game);
  if (tray === target) {
    submitWord(game);
    return;
  }
  const needed = target[tray.length];
  const slot = catcherSlot(game.wheel);
  if (game.wheel.letters[slot] === needed) grabLetter(game);
}

/** Advance the game `seconds` of simulated time, one pilot step per frame. */
function runFor(game, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps && game.screen === 'play'; i += 1) {
    pilotStep(game);
    tickGame(game, STEP);
  }
}

/**
 * Set the game to the named scene (start, play or end; any other name is start)
 * and return the screen to show.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = 'howto';
    tickGame(game, START_SECONDS);
    return 'howto';
  }
  startRound(game);
  if (name === 'play') {
    // Play until the first word scores, then grab two letters toward the next word.
    let guard = 0;
    while (game.words.length < PLAY_WORDS && game.screen === 'play' && guard < 60 / STEP) {
      pilotStep(game);
      tickGame(game, STEP);
      guard += 1;
    }
    const scored = game.message;
    const scoredKind = game.messageKind;
    let grabbed = 0;
    guard = 0;
    while (grabbed < 2 && game.screen === 'play' && guard < 30 / STEP) {
      const before = game.tray.length;
      pilotStep(game);
      tickGame(game, STEP);
      if (game.tray.length > before) grabbed += 1;
      guard += 1;
    }
    // Keep the scoring feedback on screen: it is the round's readable feedback.
    game.message = scored;
    game.messageKind = scoredKind;
    return 'play';
  }
  // End: play the whole round out, to a win or to the clock running out.
  runFor(game, END_LIMIT_SECONDS);
  return 'over';
}
