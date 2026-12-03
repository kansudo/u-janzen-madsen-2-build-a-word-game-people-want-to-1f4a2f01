// Round playlist: which big word comes next, and the round's gold letter.
// Words are dealt shortest first so the game opens gently and grows; within
// one length they are shuffled by the round seed.
import { SOURCE_WORDS } from './dictionary.js';
import { makeRng, shuffled } from './random.js';

/** The ordered playlist for one game, from a seed. */
export function buildPlaylist(seed) {
  const rng = makeRng(seed);
  const byLength = {};
  for (const word of SOURCE_WORDS) (byLength[word.length] ??= []).push(word);
  const playlist = [];
  for (const length of Object.keys(byLength).map(Number).sort((a, b) => a - b)) {
    playlist.push(...shuffled(byLength[length], rng));
  }
  return playlist;
}

/** Pick the round's gold letter: a letter of the word, seeded, preferring a
 *  letter some hidden word actually uses so the bonus is always reachable. */
export function pickGoldLetter(source, hidden, rng) {
  const usable = [...new Set(source)].filter((ch) => hidden.some((w) => w.includes(ch)));
  const pool = usable.length > 0 ? usable : [...new Set(source)];
  return pool[Math.floor(rng() * pool.length)];
}
