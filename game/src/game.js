// The rules of Spinspell: one round, a timer, a target score, and the scoring
// of every word a player submits. Pure state, no DOM: the renderer paints it,
// the autopilot in shots.js plays it, and main.js drives it.
import { isWord } from './words.js';
import { createWheel, grabAtCatcher, newHotSlot, tickWheel } from './wheel.js';

export const ROUND_SECONDS = 90;
export const TARGET_SCORE = 150;
export const TRAY_MAX = 8;
export const BEST_KEY = 'spinspell-best';

/** Points for a word: 10 per letter, +20 for 5 letters or more. */
export function basePoints(word) {
  return word.length * 10 + (word.length >= 5 ? 20 : 0);
}

export function createGame(random) {
  return {
    random,
    wheel: createWheel(random),
    /** Tray tiles, in grab order: { letter, hot }. */
    tray: [],
    score: 0,
    timeLeft: ROUND_SECONDS,
    /** Last accepted word, for the chain rule; '' before the first word. */
    lastWord: '',
    /** Accepted words this round, newest last: { word, points }. */
    words: [],
    screen: 'howto',
    won: false,
    /** Last feedback line shown to the player, and its kind. */
    message: 'Press SPACE or GRAB when your letter is under the catcher.',
    messageKind: 'info',
  };
}

/** Start (or restart) a round from a fresh wheel. */
export function startRound(game) {
  game.wheel = createWheel(game.random);
  game.tray = [];
  game.score = 0;
  game.timeLeft = ROUND_SECONDS;
  game.lastWord = '';
  game.words = [];
  game.screen = 'play';
  game.won = false;
  game.message = 'Grab letters, spell a word, submit it. Good luck!';
  game.messageKind = 'info';
}

/** The letters in the tray, as one word. */
export function trayWord(game) {
  return game.tray.map((t) => t.letter).join('');
}

/** Grab the letter under the catcher into the tray. */
export function grabLetter(game) {
  if (game.screen !== 'play') return;
  if (game.tray.length >= TRAY_MAX) {
    game.message = 'Tray is full — submit the word or undo a letter.';
    game.messageKind = 'bad';
    return;
  }
  const taken = grabAtCatcher(game.wheel, game.random);
  game.tray.push(taken);
  game.message = `Grabbed ${taken.letter}${taken.hot ? ' — gold letter!' : ''}.`;
  game.messageKind = 'info';
}

/** Drop the last tray letter. It is gone, not returned to the wheel. */
export function undoLetter(game) {
  if (game.screen !== 'play') return;
  const dropped = game.tray.pop();
  if (dropped) {
    game.message = `Dropped ${dropped.letter}.`;
    game.messageKind = 'info';
  }
}

/**
 * Submit the tray as a word. A real word scores; anything else stays in the tray
 * so the player can fix it. A word that starts with the last letter of the
 * previous word is a chain and scores 1.5x; a word using the gold letter earns +20.
 * Returns the scored word, or null when the tray is not a word.
 */
export function submitWord(game) {
  if (game.screen !== 'play') return null;
  const word = trayWord(game);
  if (word.length < 3) {
    game.message = 'Need at least 3 letters before you submit.';
    game.messageKind = 'bad';
    return null;
  }
  if (!isWord(word)) {
    game.message = `${word} is not in the word list — fix a letter and try again.`;
    game.messageKind = 'bad';
    return null;
  }
  const chain = game.lastWord !== '' && word[0] === game.lastWord[game.lastWord.length - 1];
  const hot = game.tray.some((t) => t.hot);
  let points = basePoints(word);
  if (chain) points = Math.round(points * 1.5);
  if (hot) points += 20;
  game.score += points;
  game.words.push({ word, points });
  game.lastWord = word;
  game.tray = [];
  newHotSlot(game.wheel, game.random);
  const parts = [`${word} scores ${points}!`];
  if (chain) parts.push('Chain ×1.5');
  if (hot) parts.push('Gold +20');
  game.message = parts.join(' · ');
  game.messageKind = 'good';
  if (game.score >= TARGET_SCORE) {
    game.won = true;
    game.screen = 'over';
  }
  return { word, points, chain, hot };
}

/** Advance the wheel and the clock by `dt` seconds. Time running out ends the round. */
export function tickGame(game, dt) {
  tickWheel(game.wheel, dt);
  if (game.screen !== 'play') return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = 'over';
  }
}

/** The letter the next word must start with to chain, or '' when any word chains. */
export function chainLetter(game) {
  return game.lastWord === '' ? '' : game.lastWord[game.lastWord.length - 1];
}

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}
