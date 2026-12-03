# Judge review — WORDCOVER (u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Reviewed against the ranked judge criteria in competition.yaml (Persona block),
after the two-axis code review (Standards: 0 hard violations, 6 smells fixed;
Spec: 5 findings fixed — see below).

## 1. Complete word game, shown in screenshots — strong
- 4 screenshots, all real renders of the game's own code (1280×800 JPEG, 32–97 KiB):
  - 1-cover.jpg: title + how-to-play (rules, controls, twist, 3 modes) with the demo word half covered.
  - 2-play.jpg: a round in progress — MASTERING 9/9 letters covered, 6 found words with points, live feedback `"REMAINS" +570 points. Streak ×1.6`, 6/8 quota shown.
  - 3-complete.jpg: the round end — `"MASTERING" covered!`, +700 bonus, 8 words found.
  - 4-over.jpg: the game end — `All three words covered!`, final score 13,108, 24 words found, best streak 8.
- The game runs start to finish in the browser: title → 3 rounds → game over, all keyboard/mouse, offline, no network requests (play-tested in headless Chrome; zero console errors, zero external requests).
- Rules, controls and the twist are on screen, not hidden: the twist (cover every letter of the big word with the smaller words inside it) is the headline, the demo word, and the coverage bar.

## 2. Fun and depth — strong
- Fresh twist, not a familiar game reskinned: no Wordle/Scrabble/Boggle clone — the win condition is *covering* a big word, with an 8-word quota per round in Cover mode so long words alone cannot end a round in two guesses.
- Depth: 64 big words (9–14 letters), each hiding 15–900 smaller words, from a 9,000-word dictionary of common English (abbreviations and non-words filtered out). Every big word was verified completable: every letter coverable.
- 3 modes (Cover 3 rounds, Blitz 90s with +8s per covered word, Zen endless), streak multiplier to ×2, gold letter ×2, rarity points (Q/Z/J/X pay more), length bonuses, hints, skip.
- Readable feedback on every guess: +points floaters, streak, exact rejection reasons ("Too short", "not in the dictionary", "already found"), and a quota note when all letters are covered but words are still needed.

## 3. Feel and polish — good
- Letterpress-on-a-dark-desk look: paper tiles, ink serif letters, gold key letter, mint covered tiles; one memorable element (the giant source word), everything else quiet.
- Motion answers actions only: tile cover, tray shake on a wrong guess, rising +points floaters. Synthesized WebAudio blips (no files), mutable.
- Fixed during review: H/M keys no longer collide with typed letters (hint is now `?`, mute is button-only); a Menu button was added so a player can leave mid-round.

## 4. Look and originality — strong
- Original name, idea, look and words; no copied game, art, music or levels. Letters, words and feedback are readable at a glance at contact-sheet size (verified by viewing the 1280×800 shots).

## 5. Structure — strong
- Source split one job per file, named for what they do: `config.js` (modes/scoring), `random.js` (seeded RNG), `words.js` (dictionary + source words), `dictionary.js` (lookup/hidden words), `levels.js` (playlist/gold letter), `world.js` (rules), `input.js` (keyboard/mouse), `audio.js` (synth SFX), `render.js` (DOM drawing), `shots.js` (screenshot scenes), `main.js` (boot/state machine/clock).
- Dossier outline shows these names; total source ~96 KiB, under the 160 KiB text cap, so nothing is cut from the outline.

## Fixes applied from the reviews
- Spec #2 (worst): Blitz "+8s" copy now says "Cover a word, win +8s" — the rule as implemented (bonus on covering a word, not per found word).
- Spec #3: Blitz/Zen no longer show a fake "272 hidden" target; the line now reads "Hidden in this word: 272 words".
- Spec #4: dictionary filtered — ~180 abbreviation/non-word tokens (html, www, gps, xnxx, xxx, aaa, …) removed; 0 junk remains.
- Spec #5: staged screenshots no longer fabricate state — best is a fresh profile's 0, Blitz feedback is the game's own last-guess line; shot 4 is now the real game-over screen (was Blitz).
- Standards #1–6: shared `renderStats`, single `streakMultiplier` in config.js, shared `goldDot`, `letterCounts` reused, `distinctLetters` stored once, dead code removed (`hiddenCount`, `uncoverableLetters`, input re-exports, `isMuted`, `lastPoints`, `timeBonusEarned`), `SCREEN_ROUND` constant used in shots, `playWord` goes through `addLetter`.

## Verdict
Prize line: yes. The entry is complete end to end, its twist is original and visible in every screenshot, and its depth (64 words × up to 900 hidden words, 3 modes) is the kind of density that wins head-to-head against a familiar word game with a new skin. The main risk is the judge's taste for wordplay style, not completeness.
