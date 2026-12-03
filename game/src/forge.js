// Wordforge's rules, with no DOM in them: a state machine the renderer
// paints and the tests drive. A game is three rounds; each round shows a
// clue and a rack of letter tiles, and the player forges the compound word
// the clue describes by placing its letters on the anvil, in order. A
// right forge heats the furnace and scores; a wrong one cools it and costs
// time.
import {
  CELEBRATION_SECONDS,
  DECOY_LETTERS,
  HEAT,
  HEAT_BANDS,
  ROUND_TIME,
  ROUND_WORDS,
  SCORE,
  STREAK_MAX,
  STREAK_STEP,
  WRONG_TIME_PENALTY,
} from './config.js';
import { buildRack, pickWords } from './words.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'round-end';
export const SCREEN_GAME_OVER = 'game-over';

export const EVENT_NONE = 0;
export const EVENT_FORGED = 1;
export const EVENT_WRONG = 2;
export const EVENT_ROUND_END = 4;
export const EVENT_GAME_OVER = 8;

/** A fresh game: on the how-to screen, nothing forged yet. */
export function createGame(random) {
  return {
    random,
    screen: SCREEN_HOWTO,
    round: 0,
    words: [],
    wordIndex: 0,
    rack: [],
    slots: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    heat: HEAT.start,
    timeLeft: ROUND_TIME[1],
    forged: 0,
    missed: 0,
    paused: false,
    celebration: null,
    celebrationLeft: 0,
    message: '',
    messageKind: '',
    roundForged: 0,
    roundScore: 0,
  };
}

/** The word the player is forging now, or null between rounds. */
export function currentWord(state) {
  return state.words[state.wordIndex] ?? null;
}

/** The letters placed on the anvil so far, as one string. */
export function placedWord(state) {
  return state.slots.map((tile) => (tile === null ? '' : tile.letter)).join('');
}

/** The furnace's band at the current heat: name and points multiplier. */
export function heatBand(state) {
  for (const band of HEAT_BANDS) {
    if (state.heat >= band.min) return band;
  }
  return HEAT_BANDS[HEAT_BANDS.length - 1];
}

/** Points a correct forge of `word` is worth right now. */
export function forgePoints(state, word) {
  const base = SCORE.base + SCORE.perLetter * word.length;
  const streakMult = 1 + Math.min(state.streak * STREAK_STEP, STREAK_MAX);
  return Math.round(base * heatBand(state).mult * streakMult);
}

/** Start a whole new game: round 1, score and heat reset. */
export function startGame(state) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.heat = HEAT.start;
  state.forged = 0;
  state.missed = 0;
  state.round = 1;
  state.message = '';
  state.messageKind = '';
  startRound(state);
}

/** Set up a round: draw its words, open its first word's rack. */
export function startRound(state) {
  state.words = pickWords(state.round - 1, ROUND_WORDS[state.round], state.random);
  state.wordIndex = 0;
  state.timeLeft = ROUND_TIME[state.round];
  state.roundForged = 0;
  state.roundScore = 0;
  state.celebration = null;
  state.screen = SCREEN_PLAY;
  openWord(state);
}

/** Lay out the current word's rack and empty anvil slots. */
function openWord(state) {
  const word = currentWord(state);
  state.rack = buildRack(word.word, DECOY_LETTERS, state.random);
  state.slots = Array.from({ length: word.word.length }, () => null);
  state.message = '';
  state.messageKind = '';
}

/**
 * Place rack tile `rackIndex` into the first empty anvil slot.
 * Returns false when the tile is already used or the anvil is full.
 */
export function placeTile(state, rackIndex) {
  if (state.screen !== SCREEN_PLAY || state.celebration !== null) return false;
  const tile = state.rack[rackIndex];
  if (tile === undefined || tile.used) return false;
  const slot = state.slots.indexOf(null);
  if (slot === -1) return false;
  tile.used = true;
  state.slots[slot] = tile;
  return true;
}

/** Take the tile back off anvil slot `slotIndex`. */
export function removeSlot(state, slotIndex) {
  if (state.screen !== SCREEN_PLAY || state.celebration !== null) return false;
  const tile = state.slots[slotIndex];
  if (tile === null || tile === undefined) return false;
  tile.used = false;
  state.slots[slotIndex] = null;
  return true;
}

/** Take the last placed tile back off the anvil. */
export function removeLast(state) {
  for (let i = state.slots.length - 1; i >= 0; i -= 1) {
    if (state.slots[i] !== null) return removeSlot(state, i);
  }
  return false;
}

/** Return every placed tile to the rack. */
export function clearSlots(state) {
  if (state.screen !== SCREEN_PLAY || state.celebration !== null) return false;
  let cleared = false;
  for (let i = 0; i < state.slots.length; i += 1) {
    if (state.slots[i] !== null) cleared = removeSlot(state, i) || cleared;
  }
  return cleared;
}

/** Place the first unused rack tile carrying `letter` (keyboard play). */
export function typeLetter(state, letter) {
  const index = state.rack.findIndex((tile) => !tile.used && tile.letter === letter);
  return index === -1 ? false : placeTile(state, index);
}

/** Shuffle the unused rack tiles, leaving placed ones where they are. */
export function shuffleRack(state) {
  if (state.screen !== SCREEN_PLAY || state.celebration !== null) return false;
  const free = state.rack.filter((tile) => !tile.used);
  for (let i = free.length - 1; i > 0; i -= 1) {
    const j = Math.floor(state.random() * (i + 1));
    const tmp = free[i];
    free[i] = free[j];
    free[j] = tmp;
  }
  let at = 0;
  state.rack = state.rack.map((tile) => (tile.used ? tile : free[at++]));
  return true;
}

/**
 * Strike the anvil: judge the placed letters. A full, right word forges;
 * a full, wrong word cools the furnace and costs time; a half-filled
 * anvil does nothing. Returns an EVENT_* flag.
 */
export function forge(state) {
  if (state.screen !== SCREEN_PLAY || state.celebration !== null) return EVENT_NONE;
  const word = currentWord(state);
  if (word === null || state.slots.includes(null)) return EVENT_NONE;
  const attempt = placedWord(state);
  if (attempt === word.word) {
    const points = forgePoints(state, word.word);
    state.score += points;
    state.roundScore += points;
    state.forged += 1;
    state.roundForged += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.heat = Math.min(HEAT.max, state.heat + HEAT.correct);
    state.celebration = { word: word.word, parts: word.parts.slice(), points };
    state.celebrationLeft = CELEBRATION_SECONDS;
    state.message = '';
    state.messageKind = '';
    return EVENT_FORGED;
  }
  state.heat = Math.max(HEAT.min, state.heat + HEAT.wrong);
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
  state.streak = 0;
  state.missed += 1;
  state.message = `"${attempt}" won't hold — the furnace cools! −${WRONG_TIME_PENALTY}s`;
  state.messageKind = 'bad';
  return EVENT_WRONG;
}

/** Move on after a celebration: next word, or the round's end. */
export function advanceAfterCelebration(state) {
  state.celebration = null;
  state.wordIndex += 1;
  if (state.wordIndex >= state.words.length) {
    endRound(state);
    return EVENT_ROUND_END;
  }
  openWord(state);
  return EVENT_NONE;
}

/** Close a round: show its summary. */
function endRound(state) {
  state.screen = SCREEN_ROUND_END;
  state.message = '';
  state.messageKind = '';
}

/** The next round, or the game's end when round 3 is done. */
export function nextRound(state) {
  if (state.round >= 3) {
    state.screen = SCREEN_GAME_OVER;
    return EVENT_GAME_OVER;
  }
  state.round += 1;
  startRound(state);
  return EVENT_NONE;
}

/**
 * Run the clock down by `dt` seconds. Returns EVENT_ROUND_END when the
 * round's time runs out, EVENT_GAME_OVER when that ends the game.
 */
export function tick(state, dt) {
  if (state.screen !== SCREEN_PLAY || state.paused) return EVENT_NONE;
  if (state.celebration !== null) {
    state.celebrationLeft -= dt;
    if (state.celebrationLeft <= 0) return advanceAfterCelebration(state);
    return EVENT_NONE;
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endRound(state);
    return EVENT_ROUND_END;
  }
  return EVENT_NONE;
}
