// The game state and its rules: rounds, guesses, scoring, coverage, hints.
// No DOM here — render.js draws whatever this state says.
import {
  MODES, MIN_WORD, MAX_WORD, HINT_COST, SKIP_COST,
  ROUND_COMPLETE_BONUS, ROUND_WORD_BONUS, scoreWord,
} from './config.js';
import { WORD_SET, LETTER_POINTS, letterCounts, fitsInside, hiddenWords } from './dictionary.js';
import { buildPlaylist, pickGoldLetter } from './levels.js';
import { makeRng } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

/** A fresh game in the given mode, dealt from `seed`. */
export function createGame(mode, seed) {
  const rng = makeRng(seed);
  const game = {
    mode,
    modeDef: MODES[mode],
    screen: SCREEN_TITLE,
    seed,
    rng,
    playlist: buildPlaylist(seed),
    roundIndex: 0,
    source: '',
    sourceCounts: {},
    hidden: [],
    goldLetter: '',
    guess: '',
    found: [], // { word, points, gold }
    covered: new Set(), // letters of the source already used by a found word
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: MODES[mode].hintCount,
    timeLeft: MODES[mode].timeLimit,
    wordsFoundTotal: 0,
    roundsDone: 0,
    feedback: { kind: 'info', text: 'Find a word hidden in the big word.' },
    best: 0,
  };
  return game;
}

/** Start (or restart) the round at `game.roundIndex`. */
export function startRound(game) {
  const source = game.playlist[game.roundIndex % game.playlist.length];
  game.source = source;
  game.sourceCounts = letterCounts(source);
  game.distinctLetters = new Set(source).size;
  game.hidden = hiddenWords(source);
  game.goldLetter = pickGoldLetter(source, game.hidden, game.rng);
  game.guess = '';
  game.found = [];
  game.covered = new Set();
  game.streak = 0;
  game.hintsLeft = game.modeDef.hintCount;
  game.feedback = { kind: 'info', text: `Cover every letter of ${source.toUpperCase()} — ${game.hidden.length} words hide inside it.` };
  game.screen = SCREEN_PLAY;
}

/** Letters of the guess still unused in the source word. */
export function remainingCounts(game) {
  const counts = { ...game.sourceCounts };
  for (const ch of game.guess) counts[ch] -= 1;
  return counts;
}

/** Can the letter be added to the guess? Only while the source still has one. */
export function canAddLetter(game, letter) {
  if (game.guess.length >= MAX_WORD) return false;
  return (remainingCounts(game)[letter] ?? 0) > 0;
}

export function addLetter(game, letter) {
  if (!canAddLetter(game, letter)) return false;
  game.guess += letter;
  return true;
}

export function removeLetter(game) {
  game.guess = game.guess.slice(0, -1);
}

export function clearGuess(game) {
  game.guess = '';
}

/** How much of the source word is covered: distinct letters used so far. */
export function coverage(game) {
  return { covered: game.covered.size, total: game.distinctLetters };
}

export function isRoundComplete(game) {
  if (game.covered.size < game.distinctLetters) return false;
  return game.found.length >= (game.modeDef.wordsPerRound ?? 0);
}

/** Words still to find before the round can complete (cover mode's quota). */
export function wordsStillNeeded(game) {
  return Math.max(0, (game.modeDef.wordsPerRound ?? 0) - game.found.length);
}

/**
 * Submit the guess. Returns { ok, points?, reason? } and updates the score,
 * streak, found list and coverage. A wrong guess breaks the streak.
 */
export function submitGuess(game) {
  const word = game.guess.toLowerCase();
  const fail = (reason) => {
    game.streak = 0;
    game.guess = '';
    game.feedback = { kind: 'bad', text: reason };
    return { ok: false, reason };
  };
  if (word.length < MIN_WORD) return fail(`Too short — words need at least ${MIN_WORD} letters.`);
  if (!WORD_SET.has(word)) return fail(`“${word.toUpperCase()}” is not in the dictionary.`);
  if (game.found.some((f) => f.word === word)) return fail(`You already found “${word.toUpperCase()}”.`);
  // fitsInside is guaranteed by addLetter, but check anyway for safety.
  if (!fitsInside(word, game.sourceCounts)) return fail(`“${word.toUpperCase()}” does not fit inside ${game.source.toUpperCase()}.`);

  const usesGold = word.includes(game.goldLetter);
  const { points, mult } = scoreWord(word, LETTER_POINTS, game.streak, usesGold);
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.found.push({ word, points, gold: usesGold });
  game.wordsFoundTotal += 1;
  for (const ch of word) game.covered.add(ch);
  game.guess = '';
  const goldNote = usesGold ? ' Gold letter — points doubled!' : '';
  const multNote = mult > 1 ? ` Streak ×${mult.toFixed(1)}.` : '';
  const stillNeeded = wordsStillNeeded(game);
  const quotaNote = game.covered.size >= game.distinctLetters && stillNeeded > 0
    ? ` All letters covered — find ${stillNeeded} more word${stillNeeded === 1 ? '' : 's'} to finish the round.`
    : '';
  game.feedback = { kind: 'ok', text: `“${word.toUpperCase()}” +${points} points.${multNote}${goldNote}${quotaNote}` };
  return { ok: true, points, word };
}

/** Reveal a clue about an unfound word. Costs points, 3 per round at most. */
export function useHint(game) {
  if (game.hintsLeft <= 0) {
    game.feedback = { kind: 'bad', text: 'No hints left this round.' };
    return null;
  }
  const missing = game.hidden.filter((w) => !game.found.some((f) => f.word === w));
  if (missing.length === 0) return null;
  const pick = missing[Math.floor(game.rng() * missing.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.feedback = { kind: 'info', text: `Hint: a ${pick.length}-letter word starting with “${pick[0].toUpperCase()}” (−${HINT_COST} points).` };
  return pick;
}

/** Skip the current word: costs points, breaks the streak, deals a new word. */
export function skipWord(game) {
  game.score = Math.max(0, game.score - SKIP_COST);
  game.streak = 0;
  game.roundIndex += 1;
  startRound(game);
  game.feedback = { kind: 'info', text: `Skipped (−${SKIP_COST} points). A fresh word is dealt.` };
}

/** Finish a completed round: bonus, and either the next round or game over. */
export function completeRound(game) {
  const bonus = ROUND_COMPLETE_BONUS + game.found.length * ROUND_WORD_BONUS;
  game.score += bonus;
  game.roundsDone += 1;
  if (game.modeDef.timeBonus > 0) {
    game.timeLeft = Math.min(game.modeDef.timeLimit, game.timeLeft + game.modeDef.timeBonus);
  }
  return bonus;
}

/** True when the game is over: cover mode finished its rounds, or blitz ran out of time. */
export function isGameOver(game) {
  if (game.mode === 'cover') return game.roundsDone >= game.modeDef.rounds;
  if (game.mode === 'blitz') return game.timeLeft <= 0;
  return false; // zen never ends on its own
}

/** Advance after a completed round: next round, or the game-over screen. */
export function advanceAfterRound(game) {
  if (isGameOver(game)) {
    game.screen = SCREEN_OVER;
    return;
  }
  game.roundIndex += 1;
  startRound(game);
}

/** One second of blitz clock. Returns true when time just ran out. */
export function tickClock(game) {
  if (game.mode !== 'blitz' || game.screen !== SCREEN_PLAY) return false;
  game.timeLeft = Math.max(0, game.timeLeft - 1);
  if (game.timeLeft === 0) {
    game.screen = SCREEN_OVER;
    return true;
  }
  return false;
}
