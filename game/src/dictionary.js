// The dictionary: word lookup, sub-word checks, and everything a round
// needs to know about what hides inside a source word.
import { WORDS_TEXT, SOURCE_WORDS, LETTER_POINTS } from './words.js';

export const WORD_SET = new Set(WORDS_TEXT.split(' '));
export { SOURCE_WORDS, LETTER_POINTS };

/** Letter counts of a word, as { letter: how many }. */
export function letterCounts(word) {
  const counts = {};
  for (const ch of word) counts[ch] = (counts[ch] ?? 0) + 1;
  return counts;
}

/** True when `word` can be spelled from the letters of `source`. */
export function fitsInside(word, sourceCounts) {
  const need = letterCounts(word);
  for (const ch of Object.keys(need)) {
    if ((sourceCounts[ch] ?? 0) < need[ch]) return false;
  }
  return true;
}

/** Every dictionary word hidden inside `source`, longest first. */
export function hiddenWords(source) {
  const counts = letterCounts(source);
  const found = [];
  for (const word of WORD_SET) {
    if (word.length >= 3 && fitsInside(word, counts)) found.push(word);
  }
  found.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
  return found;
}
