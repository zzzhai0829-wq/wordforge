# zzzhai0829-wq/wordforge

[![make.fun · build-a-word-game-people-want-to-play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzzhai0829-wq/wordforge/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzzhai0829-wq/wordforge/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Wordforge**: a forge-themed compound-word game played in the browser. Read a clue, split its meaning in two, and hammer both halves into one word on the anvil — SUN + FLOWER = SUNFLOWER. A true word heats the furnace (a hotter furnace pays more points); a wrong one cools it and costs 5 seconds. Three rounds — Kindling, Embers, Masterwork — against the clock, with streaks, a best score and a smith's grade at the end.

Built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests, just static files under `game/`.

## Controls

- **Click letter tiles** or **type letters** to lay them on the anvil · click a placed letter to take it back
- **Enter** forge the word · **Backspace** take back the last letter
- **P** pause · **M** mute · **Clear** empties the anvil · **Shuffle rack** re-deals the free tiles

## What's inside

- `game/index.html` — the page; `game/src/` — the game, one file per job:
  - `words.js` — the word bank: 30 compound words in 3 rounds, each with a clue that never names its parts
  - `forge.js` — the rules: rounds, rack, anvil, furnace heat, streaks, scoring, the clock
  - `render.js` — the forge itself: clue card, anvil, letter rack, heat bar, celebration, summaries
  - `audio.js` — synthesised hammer clangs and fanfares (WebAudio, no files)
  - `input.js` — keyboard · `random.js` — seeded randomness · `shots.js` — the four staged screenshot scenes · `main.js` — the loop
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
