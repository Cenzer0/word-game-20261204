// The renderer: paints the game state into the DOM. It never changes the rules;
// every frame it reads the game and moves tiles, numbers and messages to match.
import { SLOT_COUNT, catcherSlot, slotAngle } from './wheel.js';
import { TARGET_SCORE, TRAY_MAX, chainLetter } from './game.js';

const WHEEL_CENTRE = 260;
const WHEEL_RADIUS = 195;

/** Format seconds left as m:ss. */
function clock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer() {
  const $ = (id) => document.getElementById(id);
  const els = {
    score: $('score'), targetFill: $('target-fill'), time: $('time'), best: $('best'),
    wheel: $('wheel'), tray: $('tray'), trayCount: $('tray-count'),
    message: $('message'), chainHint: $('chain-hint'), foundList: $('found-list'),
    howto: $('howto'), end: $('end'), endTitle: $('end-title'), endStats: $('end-stats'),
    status: $('status'),
  };

  // One tile element per wheel slot, reused every frame.
  const tiles = [];
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    els.wheel.appendChild(tile);
    tiles.push(tile);
  }

  function renderWheel(game) {
    const atCatcher = catcherSlot(game.wheel);
    for (let i = 0; i < SLOT_COUNT; i += 1) {
      const a = (slotAngle(game.wheel, i) * Math.PI) / 180;
      const x = WHEEL_CENTRE + WHEEL_RADIUS * Math.sin(a);
      const y = WHEEL_CENTRE - WHEEL_RADIUS * Math.cos(a);
      const tile = tiles[i];
      tile.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      tile.textContent = game.wheel.letters[i];
      tile.classList.toggle('hot', i === game.wheel.hotSlot);
      tile.classList.toggle('at-catcher', i === atCatcher);
    }
  }

  function renderTray(game) {
    els.tray.innerHTML = '';
    for (let i = 0; i < TRAY_MAX; i += 1) {
      const slot = document.createElement('div');
      const taken = game.tray[i];
      slot.className = taken ? `tray-tile${taken.hot ? ' hot' : ''}` : 'tray-tile empty';
      slot.textContent = taken ? taken.letter : '';
      if (taken) {
        slot.title = 'Click to drop this letter';
        slot.addEventListener('click', () => {
          game.tray.splice(i, 1);
          game.message = `Dropped ${taken.letter}.`;
          game.messageKind = 'info';
        });
      }
      els.tray.appendChild(slot);
    }
    els.trayCount.textContent = `${game.tray.length}/${TRAY_MAX}`;
  }

  function renderFound(game) {
    els.foundList.innerHTML = '';
    const recent = game.words.slice(-5);
    if (recent.length === 0) {
      const li = document.createElement('li');
      li.className = 'none';
      li.textContent = 'No words yet — grab a letter to begin.';
      els.foundList.appendChild(li);
      return;
    }
    for (const entry of recent) {
      const li = document.createElement('li');
      li.innerHTML = '';
      const word = document.createElement('b');
      word.textContent = entry.word;
      const points = document.createElement('span');
      points.textContent = `+${entry.points}`;
      li.append(word, points);
      els.foundList.appendChild(li);
    }
  }

  return {
    render(game, best) {
      els.score.textContent = String(game.score);
      els.targetFill.style.width = `${Math.min(100, (game.score / TARGET_SCORE) * 100)}%`;
      els.time.textContent = clock(game.timeLeft);
      els.time.classList.toggle('low', game.timeLeft <= 10 && game.screen === 'play');
      els.best.textContent = String(Math.max(best, game.score));
      renderWheel(game);
      renderTray(game);
      renderFound(game);
      els.message.textContent = game.message;
      els.message.className = `message ${game.messageKind}`;
      const chain = chainLetter(game);
      els.chainHint.textContent = game.screen === 'play'
        ? (chain === '' ? 'First word: any word scores. Longer words score more.' : `Chain bonus: start your next word with ${chain} for ×1.5.`)
        : '';
      els.status.textContent = `${game.message} Score ${game.score} of ${TARGET_SCORE}. ${clock(game.timeLeft)} left.`;

      els.howto.classList.toggle('hidden', game.screen !== 'howto');
      els.end.classList.toggle('hidden', game.screen !== 'over');
      if (game.screen === 'over') {
        els.endTitle.textContent = game.won ? 'YOU WIN!' : "TIME'S UP";
        els.endTitle.className = game.won ? 'win' : 'lose';
        const bestWord = game.words.reduce((a, b) => (b.points > a.points ? b : a), { word: '—', points: 0 });
        els.endStats.innerHTML = '';
        const lines = [
          ['Score', `${game.score} / ${TARGET_SCORE}`],
          ['Words found', String(game.words.length)],
          ['Best word', `${bestWord.word} (+${bestWord.points})`],
          ['Best score', String(Math.max(best, game.score))],
        ];
        for (const [label, value] of lines) {
          const row = document.createElement('div');
          row.className = 'stat-row';
          const k = document.createElement('span');
          k.textContent = label;
          const v = document.createElement('b');
          v.textContent = value;
          row.append(k, v);
          els.endStats.appendChild(row);
        }
      }
    },
  };
}
