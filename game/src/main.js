// Boot and the one loop: input is read as it happens, the world advances
// in real time, and the renderer paints what is there. The game moves
// between four screens: how-to, play, round end and game over.
// ?seed=N fixes the word draw and the rack shuffles. ?shot=howto|play|
// forge|summary (with &seed=N) stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import {
  EVENT_FORGED,
  EVENT_GAME_OVER,
  EVENT_ROUND_END,
  EVENT_WRONG,
  SCREEN_GAME_OVER,
  SCREEN_HOWTO,
  SCREEN_PLAY,
  SCREEN_ROUND_END,
  clearSlots,
  createGame,
  currentWord,
  forge,
  nextRound,
  placeTile,
  placedWord,
  removeLast,
  removeSlot,
  shuffleRack,
  startGame,
  tick,
  typeLetter,
} from './forge.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const state = createGame(createRandom(seed));
const audio = createAudio();
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** What the play test drives: the live state and its word helpers. */
window.__wordforge = {
  state,
  currentWord: () => currentWord(state),
  placedWord: () => placedWord(state),
};

function paint() {
  renderer.draw(state, best, audio.muted);
}

const renderer = createRenderer({
  onStart() {
    audio.unlock();
    startGame(state);
    paint();
  },
  onForge() {
    audio.unlock();
    strikeAnvil();
  },
  onClear() {
    if (clearSlots(state)) audio.remove();
    paint();
  },
  onShuffle() {
    if (shuffleRack(state)) audio.tick();
    paint();
  },
  onNext() {
    audio.unlock();
    const event = nextRound(state);
    if (event & EVENT_GAME_OVER) {
      audio.roundEnd();
      if (state.score > best) {
        best = state.score;
        saveBest(best);
      }
    }
    paint();
  },
  onAgain() {
    audio.unlock();
    startGame(state);
    paint();
  },
  onResume() {
    state.paused = false;
    paint();
  },
  onMute() {
    audio.toggleMute();
    paint();
  },
  onTile(index) {
    audio.unlock();
    if (placeTile(state, index)) audio.tick();
    paint();
  },
  onSlot(index) {
    if (removeSlot(state, index)) audio.remove();
    paint();
  },
});

/** Strike the anvil and answer the result with sound. */
function strikeAnvil() {
  const event = forge(state);
  if (event & EVENT_FORGED) audio.forge();
  else if (event & EVENT_WRONG) audio.wrong();
  paint();
}

createInput({
  confirm() {
    audio.unlock();
    if (state.screen === SCREEN_HOWTO) startGame(state);
    else if (state.screen === SCREEN_ROUND_END) {
      const event = nextRound(state);
      if (event & EVENT_GAME_OVER) {
        audio.roundEnd();
        if (state.score > best) {
          best = state.score;
          saveBest(best);
        }
      }
    } else if (state.screen === SCREEN_GAME_OVER) startGame(state);
    else if (state.paused) state.paused = false;
    else strikeAnvil();
    paint();
  },
  pause() {
    if (state.screen === SCREEN_PLAY) {
      state.paused = !state.paused;
      paint();
    }
  },
  mute() {
    audio.toggleMute();
    paint();
  },
  backspace() {
    if (removeLast(state)) audio.remove();
    paint();
  },
  letter(letter) {
    audio.unlock();
    if (state.screen === SCREEN_PLAY && typeLetter(state, letter)) audio.tick();
    paint();
  },
});

if (shot !== null) {
  stageShot(shot, state);
  let painted = 0;
  function paintShot() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  paint();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const event = tick(state, dt);
    if (event & EVENT_ROUND_END) {
      audio.roundEnd();
      if (state.score > best) {
        best = state.score;
        saveBest(best);
      }
    }
    paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
