// Everything the player sees: the title screen, the tiles, the tray, the
// found words, the round and game-over panels. Reads the game state and
// writes the DOM; it never changes the rules.
import { coverage, wordsStillNeeded } from './world.js';
import { streakMultiplier, MAX_WORD } from './config.js';
import { letterCounts } from './dictionary.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['titleScreen', 'playScreen', 'roundScreen', 'overScreen'];

export function showScreen(name) {
  for (const id of SCREENS) $(id).hidden = id !== name;
}

function tileEl(letter, classes) {
  const el = document.createElement('div');
  el.className = classes;
  el.dataset.letter = letter;
  el.textContent = letter.toUpperCase();
  return el;
}

/** The ×2 mark on the round's gold letter. */
function goldDot(el) {
  const dot = document.createElement('span');
  dot.className = 'key-dot';
  dot.textContent = '×2';
  el.appendChild(dot);
}

/** The title screen's demo word: CELEBRATIONS, half covered, to show the twist at a glance. */
export function renderDemo() {
  const demo = $('demoWord');
  demo.textContent = '';
  const word = 'celebrations';
  const covered = new Set(['c', 'e', 'l', 'a', 't', 'i']);
  const gold = 'o';
  for (const ch of word) {
    const classes = ['tile', 'demo'];
    if (covered.has(ch)) classes.push('covered');
    if (ch === gold) classes.push('gold');
    const el = tileEl(ch, classes.join(' '));
    if (ch === gold) goldDot(el);
    demo.appendChild(el);
  }
}

/** The big source word: gold letter marked, covered letters mint, letters
 *  already spent in the guess dimmed. */
export function renderSourceTiles(game) {
  const box = $('sourceTiles');
  box.textContent = '';
  const remaining = letterCounts(game.source);
  for (const ch of game.guess) remaining[ch] -= 1;
  for (const ch of game.source) {
    const classes = ['tile'];
    if (game.covered.has(ch)) classes.push('covered');
    if (ch === game.goldLetter) classes.push('gold');
    if ((remaining[ch] ?? 0) <= 0) classes.push('used');
    const el = tileEl(ch, classes.join(' '));
    if (ch === game.goldLetter) goldDot(el);
    box.appendChild(el);
  }
}

/** The guess tray: one paper tile per letter, gold when it is the gold letter. */
export function renderTray(game) {
  const tray = $('guessTray');
  tray.textContent = '';
  if (game.guess.length === 0) {
    const hint = document.createElement('span');
    hint.className = 'tray-hint';
    hint.textContent = 'Type or click tiles to spell a word…';
    tray.appendChild(hint);
    return;
  }
  for (const ch of game.guess) {
    const el = document.createElement('span');
    el.className = 'guess-letter' + (ch === game.goldLetter ? ' gold' : '');
    el.textContent = ch.toUpperCase();
    tray.appendChild(el);
  }
  for (let i = game.guess.length; i < MAX_WORD; i += 1) {
    const pad = document.createElement('span');
    pad.className = 'guess-letter';
    pad.style.visibility = 'hidden';
    pad.textContent = '·';
    tray.appendChild(pad);
  }
}

/** Feedback line under the tray, coloured by kind. */
export function renderFeedback(game) {
  const fb = $('feedback');
  fb.textContent = game.feedback.text;
  fb.className = 'feedback ' + game.feedback.kind;
}

export function renderFound(game) {
  $('foundCount').textContent = String(game.found.length);
  const list = $('foundList');
  list.textContent = '';
  const sorted = game.found.slice().sort((a, b) => b.points - a.points);
  for (const entry of sorted) {
    const li = document.createElement('li');
    const word = document.createElement('b');
    word.textContent = entry.word.toUpperCase() + (entry.gold ? ' ★' : '');
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${entry.points}`;
    li.append(word, pts);
    list.appendChild(li);
  }
}

export function renderHud(game) {
  $('hudScore').textContent = String(game.score);
  $('hudBest').textContent = String(Math.max(game.best, game.score));
  $('topMode').textContent = `${game.modeDef.label} — cover the word`;
  const timerWrap = $('timerWrap');
  timerWrap.hidden = game.mode !== 'blitz';
  if (game.mode === 'blitz') {
    $('hudTime').textContent = String(game.timeLeft);
    $('hudTime').style.color = game.timeLeft <= 10 ? 'var(--coral)' : '';
  }
}

export function renderRound(game) {
  const totalRounds = game.modeDef.rounds;
  $('roundLabel').textContent = totalRounds > 0
    ? `Round ${Math.min(game.roundIndex + 1, totalRounds)} of ${totalRounds}`
    : `Word ${game.roundIndex + 1} — ${game.source.toUpperCase()}`;
  $('coverLabel').textContent = `Cover every letter of ${game.source.toUpperCase()}`;
  $('streakLabel').textContent = `Streak ×${streakMultiplier(game.streak).toFixed(1)}`;
  const { covered, total } = coverage(game);
  $('coverFill').style.width = `${total === 0 ? 0 : (covered / total) * 100}%`;
  $('coverText').textContent = `${covered} / ${total} letters covered`;
  if (game.modeDef.wordsPerRound > 0) {
    $('wordsLabel').textContent = 'Words to finish the round:';
    $('wordsLeft').textContent = `${game.found.length} / ${game.modeDef.wordsPerRound} found`;
  } else {
    // Blitz/Zen have no word quota: the hidden count is information, not a goal.
    $('wordsLabel').textContent = 'Hidden in this word:';
    $('wordsLeft').textContent = `${game.hidden.length} words`;
  }
  $('goldLetter').textContent = game.goldLetter.toUpperCase();
  $('hintsLeft').textContent = String(game.hintsLeft);
  $('hintBtn').disabled = game.hintsLeft <= 0;
}

/** The three stat cells (value over label) shared by the round and game-over panels. */
function renderStats(el, cells) {
  el.innerHTML = '';
  for (const [value, label] of cells) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const b = document.createElement('b');
    b.textContent = String(value);
    const span = document.createElement('span');
    span.textContent = label;
    cell.append(b, span);
    el.appendChild(cell);
  }
}

export function renderRoundComplete(game, bonus) {
  $('roundTitle').textContent = `“${game.source.toUpperCase()}” covered!`;
  $('roundSub').textContent = `Every letter is lit. Round bonus +${bonus} points.`;
  renderStats($('roundStats'), [
    [game.score, 'total score'],
    [game.found.length, 'words found'],
    [game.bestStreak, 'best streak'],
  ]);
  $('nextBtn').textContent = game.mode === 'cover' && game.roundsDone >= game.modeDef.rounds
    ? 'See results →' : 'Next word →';
}

export function renderGameOver(game) {
  const titles = {
    cover: 'All three words covered!',
    blitz: 'Time!',
    zen: 'Words covered',
  };
  $('overTitle').textContent = titles[game.mode] ?? 'Game over';
  $('overSub').textContent = game.mode === 'cover'
    ? 'You covered every letter of all three words.'
    : `You found ${game.wordsFoundTotal} words and covered ${game.roundsDone} whole words.`;
  renderStats($('overStats'), [
    [game.score, 'final score'],
    [game.wordsFoundTotal, 'words found'],
    [game.bestStreak, 'best streak'],
  ]);
}

/** Draw the whole play screen from the game state. */
export function renderPlay(game) {
  renderHud(game);
  renderRound(game);
  renderSourceTiles(game);
  renderTray(game);
  renderFeedback(game);
  renderFound(game);
}

/** A floating "+points" that rises from the tray and fades. */
export function floater(text, x, y) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

/** Shake the tray once: the visible answer to a wrong guess. */
export function shakeTray() {
  const tray = $('guessTray');
  tray.classList.remove('shake');
  void tray.offsetWidth;
  tray.classList.add('shake');
}
