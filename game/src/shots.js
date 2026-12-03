// The screenshot scenes behind ?shot=howto|play|forge|summary. Each one
// plays the real rules forward from a fresh game for a fixed script of
// moves, so the frame is what a real game looks like and the same seed
// always gives the same frame.
import {
  SCREEN_PLAY,
  advanceAfterCelebration,
  currentWord,
  forge,
  startGame,
  typeLetter,
} from './forge.js';

/** Place every letter of the current word, then forge it. */
function forgeCurrentWord(state) {
  const word = currentWord(state);
  for (const letter of word.word) typeLetter(state, letter);
  return forge(state);
}

/** How far into the current word to lay tiles for the play scene. */
const PLAY_PLACED = 4;

/**
 * Set `state` to the named scene (howto, play, forge or summary; any
 * other name is howto) and return the screen to draw over it.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    startGame(state);
    forgeCurrentWord(state);
    advanceAfterCelebration(state);
    const word = currentWord(state);
    for (let i = 0; i < PLAY_PLACED; i += 1) typeLetter(state, word.word[i]);
    state.timeLeft = 58;
    return SCREEN_PLAY;
  }
  if (name === 'forge') {
    startGame(state);
    forgeCurrentWord(state);
    return SCREEN_PLAY;
  }
  if (name === 'summary') {
    startGame(state);
    const count = state.words.length;
    for (let i = 0; i < count; i += 1) {
      forgeCurrentWord(state);
      advanceAfterCelebration(state);
    }
    return state.screen;
  }
  return state.screen;
}

/** The rack index of the first unused tile carrying `letter`. */
export function rackIndexFor(state, letter) {
  return state.rack.findIndex((tile) => !tile.used && tile.letter === letter);
}
