// The word bank: every forgeable word is a compound of two plain parts, and
// its clue describes what it means without naming either part, so the
// player has to split the meaning in two and find both halves on the rack.
// Each round draws its words from its own pool, so no word repeats in a game.
import { shuffled } from './random.js';

/**
 * One word: the compound, its two parts, and a clue that never contains
 * either part as a whole word.
 */
export const ROUNDS = [
  {
    name: 'Kindling',
    pool: [
      { word: 'SUNFLOWER', parts: ['SUN', 'FLOWER'], clue: 'A tall garden bloom with a big golden face that tracks the daylight.' },
      { word: 'RAINBOW', parts: ['RAIN', 'BOW'], clue: 'A band of colours arched in the sky after a shower.' },
      { word: 'BUTTERFLY', parts: ['BUTTER', 'FLY'], clue: 'A fluttering garden insect with bright patterned wings.' },
      { word: 'CUPCAKE', parts: ['CUP', 'CAKE'], clue: 'A tiny frosted treat baked in a paper case, just one serving.' },
      { word: 'STARFISH', parts: ['STAR', 'FISH'], clue: 'A five-armed creature of the shallows that is no swimmer at all.' },
      { word: 'SEASHELL', parts: ['SEA', 'SHELL'], clue: 'A hard case a shore creature leaves behind on the beach.' },
      { word: 'FIREFLY', parts: ['FIRE', 'FLY'], clue: 'A beetle that blinks with its own cold light on summer nights.' },
      { word: 'SNOWMAN', parts: ['SNOW', 'MAN'], clue: 'A figure rolled up in a winter garden, with a carrot for a nose.' },
      { word: 'POPCORN', parts: ['POP', 'CORN'], clue: 'Kernels that burst into white puffs in a hot pan.' },
      { word: 'PANCAKE', parts: ['PAN', 'CAKE'], clue: 'A flat golden round fried for breakfast, served with syrup.' },
    ],
  },
  {
    name: 'Embers',
    pool: [
      { word: 'MOONLIGHT', parts: ['MOON', 'LIGHT'], clue: 'The pale silver glow that lights a clear night.' },
      { word: 'FIREWORKS', parts: ['FIRE', 'WORKS'], clue: 'Bursts of coloured light that crackle in the night sky.' },
      { word: 'WATERFALL', parts: ['WATER', 'FALL'], clue: 'A river tumbling over a cliff edge.' },
      { word: 'BLACKBIRD', parts: ['BLACK', 'BIRD'], clue: 'A dark-feathered songbird with a yellow beak.' },
      { word: 'STARLIGHT', parts: ['STAR', 'LIGHT'], clue: 'The faint twinkle of far-off suns on a clear night.' },
      { word: 'EARTHQUAKE', parts: ['EARTH', 'QUAKE'], clue: 'When the ground itself shakes and trembles.' },
      { word: 'SNOWFLAKE', parts: ['SNOW', 'FLAKE'], clue: 'A single crystal of winter, no two alike.' },
      { word: 'JELLYFISH', parts: ['JELLY', 'FISH'], clue: 'A drifting sea creature with a wobbling dome and stinging threads.' },
      { word: 'KEYBOARD', parts: ['KEY', 'BOARD'], clue: 'Rows of keys you tap to write on a computer.' },
      { word: 'HONEYCOMB', parts: ['HONEY', 'COMB'], clue: 'Waxy hexagons built by bees to store their golden harvest.' },
    ],
  },
  {
    name: 'Masterwork',
    pool: [
      { word: 'THUNDERSTORM', parts: ['THUNDER', 'STORM'], clue: 'A sky that rumbles, flashes and pours all at once.' },
      { word: 'WATERMELON', parts: ['WATER', 'MELON'], clue: 'A big green fruit, red and juicy inside, full of seeds.' },
      { word: 'GRASSHOPPER', parts: ['GRASS', 'HOPPER'], clue: 'A long-legged insect that leaps through the meadow.' },
      { word: 'STRAWBERRY', parts: ['STRAW', 'BERRY'], clue: 'A small red fruit with seeds on its skin.' },
      { word: 'LIGHTHOUSE', parts: ['LIGHT', 'HOUSE'], clue: 'A tall tower whose lamp guides ships safely home at night.' },
      { word: 'SKYSCRAPER', parts: ['SKY', 'SCRAPER'], clue: 'A tower so tall it seems to scrape the clouds.' },
      { word: 'UNDERGROUND', parts: ['UNDER', 'GROUND'], clue: 'Tunnels and trains running deep beneath the streets.' },
      { word: 'CROSSROADS', parts: ['CROSS', 'ROADS'], clue: 'Where two ways meet and a traveller must choose.' },
      { word: 'PLAYGROUND', parts: ['PLAY', 'GROUND'], clue: 'A yard of swings and slides where children spend the afternoon.' },
      { word: 'DRAGONFLY', parts: ['DRAGON', 'FLY'], clue: 'A darting insect with jewelled wings over the pond.' },
    ],
  },
];

/** The alphabet, for picking decoy letters that are not in a word. */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Pick `count` words for a round from its pool, in a seeded order.
 * Returns fresh copies, so a game never mutates the bank.
 */
export function pickWords(roundIndex, count, random) {
  return shuffled(ROUNDS[roundIndex].pool, random)
    .slice(0, count)
    .map((entry) => ({ word: entry.word, parts: entry.parts.slice(), clue: entry.clue }));
}

/**
 * Build the rack for a word: its own letters plus `decoys` extra letters
 * that are not in the word, shuffled. Each tile knows its letter and
 * whether it has been placed on the anvil.
 */
export function buildRack(word, decoys, random) {
  const letters = word.split('');
  const spare = LETTERS.split('').filter((letter) => !letters.includes(letter));
  const decoyLetters = shuffled(spare, random).slice(0, decoys);
  return shuffled(
    letters.concat(decoyLetters).map((letter) => ({ letter, used: false })),
    random,
  );
}
