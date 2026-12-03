// Every tuning number and colour in one place. The playfield is a fixed
// 1280x800 logical area; the renderer lays the DOM out in it, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 800 };

/** Seconds on the clock for each round, by round number (1-based). */
export const ROUND_TIME = { 1: 75, 2: 100, 3: 120 };

/** How many words each round asks the smith to forge. */
export const ROUND_WORDS = { 1: 3, 2: 4, 3: 4 };

/** Decoy letters added to the rack beside the word's own letters. */
export const DECOY_LETTERS = 3;

/** Furnace heat: starts here, moves on every forge, 0 to 100. */
export const HEAT = { start: 50, correct: 15, wrong: -25, min: 0, max: 100 };

/** Seconds lost on a wrong forge. */
export const WRONG_TIME_PENALTY = 5;

/** Points: base + per-letter, times the heat and streak multipliers. */
export const SCORE = { base: 100, perLetter: 12 };

/** Heat bands: the furnace's name and the points multiplier at each band. */
export const HEAT_BANDS = [
  { min: 75, name: 'BLAZING', mult: 1.5 },
  { min: 50, name: 'HOT', mult: 1.25 },
  { min: 25, name: 'WARM', mult: 1.0 },
  { min: 0, name: 'COLD', mult: 0.75 },
];

/** Streak bonus: +10% a forge, up to +50%. */
export const STREAK_STEP = 0.1;
export const STREAK_MAX = 0.5;

/** Seconds the forged-word celebration shows before the next word. */
export const CELEBRATION_SECONDS = 1.8;

/** Grades handed out at the end of the game, by total score. */
export const GRADES = [
  { min: 2400, title: 'Master Smith', line: 'The forge sings your name.' },
  { min: 1600, title: 'Journeyman Smith', line: 'Fine work — the anvil knows you.' },
  { min: 900, title: 'Apprentice Smith', line: 'A good first day at the forge.' },
  { min: 0, title: 'Kindling Keeper', line: 'Every smith starts with sparks.' },
];

export const PALETTE = {
  backdrop: '#171009',
  panel: '#241a10',
  panelEdge: '#4a3419',
  ember: '#ff7a1a',
  emberBright: '#ffb347',
  gold: '#f2c94c',
  steel: '#c9d1d9',
  steelDark: '#6b7280',
  text: '#fdf3e3',
  muted: '#c9a37e',
  leaf: '#8bc34a',
  danger: '#e5534b',
  good: '#7dd069',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordforge.best';
