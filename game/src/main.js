// Boot and the one loop: input is read every frame, the wheel turns and the clock
// runs in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between three screens: how-to-play, play and round over.
//
// ?seed=N fixes the dealt letters. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { createRandom } from './random.js';
import { createGame, startRound, grabLetter, undoLetter, submitWord, tickGame, readBest, saveBest } from './game.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(createRandom(seed));
const renderer = createRenderer();
let best = readBest();

// Exposed for automated playtests, not part of the game itself.
window.__game = game;

function draw() {
  renderer.render(game, best);
}

function runShot(name) {
  stageShot(name, game);
  if (game.screen === 'over' && game.score > best) {
    best = game.score;
    saveBest(best);
  }
  let painted = 0;
  function paint() {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function endRound() {
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
  }

  function start() {
    startRound(game);
    draw();
  }

  document.getElementById('start-btn').addEventListener('click', start);
  document.getElementById('again-btn').addEventListener('click', start);
  document.getElementById('grab-btn').addEventListener('click', () => { grabLetter(game); draw(); });
  document.getElementById('submit-btn').addEventListener('click', () => { submitWord(game); draw(); });
  document.getElementById('undo-btn').addEventListener('click', () => { undoLetter(game); draw(); });

  document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (game.screen === 'play') { grabLetter(game); draw(); }
    } else if (event.code === 'Enter') {
      if (game.screen === 'play') { submitWord(game); draw(); }
    } else if (event.code === 'Backspace') {
      event.preventDefault();
      if (game.screen === 'play') { undoLetter(game); draw(); }
    } else if (event.code === 'KeyS') {
      if (game.screen !== 'play') start();
    }
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const wasOver = game.screen === 'over';
    while (accumulator >= STEP) {
      tickGame(game, STEP);
      accumulator -= STEP;
      if (game.screen === 'over' && !wasOver) endRound();
    }
    draw();
  }

  draw();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
