// Keyboard and mouse input: letters spell, Enter submits, the buttons do
// what their labels say. One place owns every key so the rules stay in sync.

/**
 * Wire the game's input. `hooks` is what the game does about each action:
 * onGuess (a letter was typed or a tile clicked), onSubmit, onHint, onSkip,
 * onClear, onPauseKey, onRestart, onMute, onMode (a mode button was picked).
 */
export function bindInput(hooks) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      hooks.onGuess(key.toLowerCase());
      event.preventDefault();
      return;
    }
    if (key === 'Enter') { hooks.onSubmit(); event.preventDefault(); return; }
    if (key === 'Backspace') { hooks.onClearLetter(); event.preventDefault(); return; }
    if (key === 'Escape') { hooks.onClear(); event.preventDefault(); return; }
    // '?' is the hint key: H and M are letters a player types into a guess,
    // so they must never double as shortcuts while playing.
    if (key === '?') { hooks.onHint(); return; }
    if (key === 'r' || key === 'R') { hooks.onRestart(); return; }
  });

  // Clicking a source tile adds its letter (when the word still has one).
  document.getElementById('sourceTiles').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) hooks.onGuess(tile.dataset.letter);
  });

  document.getElementById('hintBtn').addEventListener('click', () => hooks.onHint());
  document.getElementById('clearBtn').addEventListener('click', () => hooks.onClear());
  document.getElementById('skipBtn').addEventListener('click', () => hooks.onSkip());
  document.getElementById('muteBtn').addEventListener('click', () => hooks.onMute());
  document.getElementById('nextBtn').addEventListener('click', () => hooks.onNext());
  document.getElementById('againBtn').addEventListener('click', () => hooks.onRestart());
  document.getElementById('menuBtn').addEventListener('click', () => hooks.onMenu());
  document.getElementById('topMenuBtn').addEventListener('click', () => hooks.onMenu());
  for (const btn of document.querySelectorAll('.mode-btn')) {
    btn.addEventListener('click', () => hooks.onMode(btn.dataset.mode));
  }
}
