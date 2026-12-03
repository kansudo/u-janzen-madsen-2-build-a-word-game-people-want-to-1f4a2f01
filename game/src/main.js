// WORDCOVER — boot, screen state machine, clock, and the wiring between
// input, rules (world.js) and drawing (render.js).
import { bindInput } from './input.js';
import { sfx, toggleMute } from './audio.js';
import {
  createGame, startRound, addLetter, removeLetter, clearGuess, submitGuess,
  useHint, skipWord, completeRound, advanceAfterRound, isRoundComplete,
  isGameOver, tickClock, SCREEN_PLAY, SCREEN_ROUND, SCREEN_OVER,
} from './world.js';
import {
  showScreen, renderDemo, renderPlay, renderRoundComplete, renderGameOver,
  floater, shakeTray,
} from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const BEST_KEY = (mode) => `wordcover-best-${mode}`;

let game = createGame('cover', (Math.random() * 0x7fffffff) | 0);
let lastTick = Date.now();

function loadBest(mode) {
  try { return Number(localStorage.getItem(BEST_KEY(mode)) ?? 0) || 0; } catch { return 0; }
}
function saveBest(mode, score) {
  try { localStorage.setItem(BEST_KEY(mode), String(score)); } catch { /* offline play still works */ }
}

function startMode(mode) {
  game = createGame(mode, (Math.random() * 0x7fffffff) | 0);
  game.best = loadBest(mode);
  startRound(game);
  renderPlay(game);
  showScreen('playScreen');
}

function showOver() {
  if (game.score > game.best) {
    game.best = game.score;
    saveBest(game.mode, game.score);
  }
  renderGameOver(game);
  showScreen('overScreen');
}

function afterSubmit(result) {
  if (!result.ok) {
    sfx.wrong();
    shakeTray();
    renderPlay(game);
    return;
  }
  sfx.found();
  const tray = document.getElementById('guessTray').getBoundingClientRect();
  floater(`+${result.points}`, tray.left + tray.width / 2 - 20, tray.top - 8);
  if (isRoundComplete(game)) {
    const bonus = completeRound(game);
    sfx.complete();
    renderPlay(game);
    renderRoundComplete(game, bonus);
    showScreen('roundScreen');
    game.screen = SCREEN_ROUND;
    return;
  }
  renderPlay(game);
}

function nextAfterRound() {
  advanceAfterRound(game);
  if (game.screen === SCREEN_OVER || isGameOver(game)) {
    game.screen = SCREEN_OVER;
    showOver();
    return;
  }
  renderPlay(game);
  showScreen('playScreen');
}

bindInput({
  onGuess(letter) {
    if (game.screen !== SCREEN_PLAY) return;
    if (addLetter(game, letter)) { sfx.key(); renderPlay(game); }
  },
  onSubmit() {
    if (game.screen !== SCREEN_PLAY) return;
    afterSubmit(submitGuess(game));
  },
  onClearLetter() {
    if (game.screen !== SCREEN_PLAY) return;
    removeLetter(game);
    renderPlay(game);
  },
  onClear() {
    if (game.screen !== SCREEN_PLAY) return;
    clearGuess(game);
    renderPlay(game);
  },
  onHint() {
    if (game.screen !== SCREEN_PLAY) return;
    if (useHint(game)) sfx.click();
    renderPlay(game);
  },
  onSkip() {
    if (game.screen !== SCREEN_PLAY) return;
    skipWord(game);
    sfx.click();
    renderPlay(game);
  },
  onNext() {
    if (game.screen === SCREEN_ROUND) nextAfterRound();
  },
  onRestart() {
    if (game.screen === SCREEN_OVER || game.screen === SCREEN_ROUND) startMode(game.mode);
  },
  onMenu() {
    game = createGame('cover', (Math.random() * 0x7fffffff) | 0);
    renderDemo();
    showScreen('titleScreen');
  },
  onMode(mode) { startMode(mode); },
  onMute() {
    const muted = toggleMute();
    document.getElementById('muteBtn').classList.toggle('muted', muted);
  },
});

// The blitz clock: one second at a time, from the wall clock so a hidden tab
// does not eat the round. Only re-renders when a second actually passed.
setInterval(() => {
  if (game.mode !== 'blitz' || game.screen !== SCREEN_PLAY) { lastTick = Date.now(); return; }
  const now = Date.now();
  const elapsed = Math.floor((now - lastTick) / 1000);
  if (elapsed <= 0) return;
  lastTick = now;
  let over = false;
  for (let i = 0; i < elapsed; i += 1) {
    if (game.timeLeft <= 10 && game.timeLeft > 0) sfx.tick();
    if (tickClock(game)) { over = true; break; }
  }
  if (over) showOver();
  else renderPlay(game);
}, 250);

// Screenshot scenes (?shot=start|play|complete|blitz) build a real game state
// and raise __shotReady; a normal visit shows the title screen.
const shot = params.get('shot');
if (shot) {
  game = stageShot(shot, params.get('mode'));
} else {
  game.best = loadBest('cover');
  renderDemo();
  showScreen('titleScreen');
}

// Test handle for the play-test script: state and HUD without touching DOM.
window.__wordcover = {
  state: () => game,
  hud: () => ({ screen: game.screen, score: game.score, guess: game.guess, found: game.found.length, timeLeft: game.timeLeft }),
};
