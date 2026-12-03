// WORDCOVER tuning: modes, scoring, timers. One place for every number the
// rules use, so a balance change never means hunting through the game.
export const MODES = {
  // cover: finish a round by finding at least 8 words AND covering every
  // letter — long words alone must not end a round in two guesses.
  cover: { label: 'Cover', rounds: 3, timeLimit: 0, timeBonus: 0, hintCount: 3, wordsPerRound: 8 },
  blitz: { label: 'Blitz', rounds: 0, timeLimit: 90, timeBonus: 8, hintCount: 2, wordsPerRound: 0 },
  zen: { label: 'Zen', rounds: 0, timeLimit: 0, timeBonus: 0, hintCount: 5, wordsPerRound: 0 },
};

export const MIN_WORD = 3;
export const MAX_WORD = 8;
export const HINT_COST = 50;
export const SKIP_COST = 150;
export const ROUND_COMPLETE_BONUS = 500;
export const ROUND_WORD_BONUS = 25;
export const LENGTH_BONUS = { 6: 50, 7: 100, 8: 150 };
export const GOLD_MULTIPLIER = 2;
export const STREAK_STEP = 0.1;
export const STREAK_CAP = 2.0;

// The streak multiplier, in one place: scoring and the display must never drift apart.
export function streakMultiplier(streak) {
  return Math.min(1 + streak * STREAK_STEP, STREAK_CAP);
}

// A word's score: its letters' rarity points x10, plus a length bonus, times
// the streak multiplier; x2 when it uses the round's gold letter.
export function scoreWord(word, letterPoints, streak, usesGold) {
  let base = 0;
  for (const ch of word) base += letterPoints[ch] ?? 1;
  base *= 10;
  base += LENGTH_BONUS[word.length] ?? 0;
  const mult = streakMultiplier(streak);
  let points = Math.round(base * mult);
  if (usesGold) points *= GOLD_MULTIPLIER;
  return { points, mult, gold: usesGold };
}
