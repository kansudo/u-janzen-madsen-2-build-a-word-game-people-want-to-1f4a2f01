// Screenshot scenes (?shot=start|play|complete|over|blitz): each builds a real
// game state through the same start/submit code the player runs, then raises
// __shotReady once the scene has settled. Nothing here edits pixels by hand,
// and nothing is staged that a real game could not show: the best score is
// a fresh profile's 0, and the feedback lines are the game's own.
import { createGame, startRound, submitGuess, completeRound, isRoundComplete, advanceAfterRound, addLetter, SCREEN_ROUND } from './world.js';
import { streakMultiplier } from './config.js';
import { renderPlay, renderRoundComplete, renderGameOver, renderDemo, showScreen } from './render.js';

const SHOT_SEED = 20261203;

/** Submit `word` through the real rules, letter by letter, as a player types it. */
function playWord(game, word) {
  for (const ch of word) addLetter(game, ch);
  return submitGuess(game);
}

/** Title screen, with the demo word half covered. */
function stageStart(game) {
  renderDemo();
  showScreen('titleScreen');
}

/** A busy mid-round moment: six real words found, letters lit, streak live. */
function stagePlay(game) {
  startRound(game);
  const picks = game.hidden.filter((w) => w.length >= 4).slice(0, 6);
  for (const word of picks) playWord(game, word);
  game.feedback = { kind: 'ok', text: `“${game.found[game.found.length - 1].word.toUpperCase()}” +${game.found[game.found.length - 1].points} points. Streak ×${streakMultiplier(game.streak).toFixed(1)}.` };
  renderPlay(game);
  showScreen('playScreen');
}

/** The round-complete panel: the word covered, bonus on the board. */
function stageComplete(game) {
  startRound(game);
  // Find words until the round really completes: every letter covered AND
  // the 8-word quota met.
  for (const word of game.hidden) {
    if (isRoundComplete(game)) break;
    playWord(game, word);
  }
  const bonus = completeRound(game);
  game.screen = SCREEN_ROUND;
  renderRoundComplete(game, bonus);
  renderPlay(game);
  showScreen('roundScreen');
}

/** The game-over screen: all three Cover rounds played to the finish. */
function stageOver(game) {
  startRound(game);
  for (let round = 0; round < 3; round += 1) {
    for (const word of game.hidden) {
      if (isRoundComplete(game)) break;
      playWord(game, word);
    }
    completeRound(game);
    advanceAfterRound(game);
  }
  renderGameOver(game);
  renderPlay(game);
  showScreen('overScreen');
}

/** Blitz mode mid-round: clock running, words found, gold letter in play. */
function stageBlitz(game) {
  startRound(game);
  game.timeLeft = 47;
  const picks = game.hidden.filter((w) => w.length >= 4).slice(0, 5);
  for (const word of picks) playWord(game, word);
  renderPlay(game);
  showScreen('playScreen');
}

const SCENES = { start: stageStart, play: stagePlay, complete: stageComplete, over: stageOver, blitz: stageBlitz };

/** Build the named scene and return the game it staged. The scene's mode
 *  comes from the shot name unless a mode was passed explicitly. */
export function stageShot(name, mode) {
  const resolved = mode ?? (name === 'blitz' ? 'blitz' : 'cover');
  const game = createGame(resolved, SHOT_SEED);
  game.best = 0;
  (SCENES[name] ?? stageStart)(game);
  window.__shotReady = true;
  return game;
}
