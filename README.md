# WORDCOVER

![bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kansudo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)
![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kansudo/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)

An original word game for the [Build a Word Game People Want to Play bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01): one big word hides dozens of smaller ones — find them, and cover every letter.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) — it plays offline in a desktop browser, no network requests, no libraries.

- **Type letters** or **click the tiles** to spell a word from the big word, then **Enter** to submit.
- A word counts when it is **3–8 letters**, **real English**, and **fits inside the big word** (each letter only as often as the big word has it).
- Every word you find **covers its letters** in the big word — covered tiles turn mint. **Cover all of them** to finish the round.
- The **gold letter** (marked ×2) doubles the points of any word that uses it. Long words and rare letters (Q, Z, J, X) pay more, and a streak of finds builds a multiplier up to ×2.
- **Hints** (?) reveal a hidden word's first letter and length for 50 points. **Skip** deals a fresh word for 150 points.

## Modes

- **Cover** — 3 rounds, no clock. Cover all three words: find at least 8 words per round *and* cover every letter. Words grow longer each round (9 → 14 letters).
- **Blitz** — 90 seconds. Covering a word wins +8 seconds. Score attack.
- **Zen** — endless words, no clock, no pressure.

64 big words, each hiding 15–900 smaller ones, drawn from a 9,000-word dictionary of the most common English words — abbreviations and non-words filtered out. Every big word was verified to be completable: every letter is coverable by some hidden word. Best scores are kept per mode in the browser.

## Layout

- `main.ts` — the entry program (Node 22, stdlib only): copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` — the page; `game/style.css` — the letterpress-on-a-dark-desk look; `game/src/` is the game, one job per file:
  - `config.js` — modes, scoring, tuning
  - `random.js` — seeded RNG
  - `words.js` — the 9,000-word dictionary and 65 source words (verified completable)
  - `dictionary.js` — word lookup, hidden-word search, coverage checks
  - `levels.js` — round playlist and the gold-letter pick
  - `world.js` — rules: rounds, guesses, scoring, coverage, hints, clock
  - `input.js` — keyboard + mouse
  - `audio.js` — synthesized sound effects (WebAudio, no files)
  - `render.js` — all DOM drawing, HUD, title and game-over screens
  - `shots.js` — screenshot scenes (`?shot=start|play|complete|blitz`)
  - `main.js` — boot, screen state machine, blitz clock
- `screenshots/` — real renders of the game (cover first).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
