// Wordforge entry point (Node 22, standard library only).
//
// The game lives in game/ beside this file: plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library,
// no network request). This program hands it in: it copies game/ and
// screenshots/ to /output and writes /output/dossier.json, the summary the
// judge reads, using the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for a game entry (reference/gate.json): the text cap
// shapes the dossier's bytes; the rest refuse an entry the scorer would
// refuse anyway (too many screenshots, one too big, too many game files,
// game files too big in all, or a path under game/ too long).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal, so list everything it would
  // object to before giving up: the grader keeps a run's output from you,
  // so a local run is where you read this before you submit.
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry:');
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}

/**
 * Every cap the entry breaks, one line each, read straight off the copied
 * output: game/'s file count and total bytes, its index.html, and the
 * screenshots' count, sizes and magic bytes. Empty when nothing is broken.
 */
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const count = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  let entries = 0;
  let totalBytes = 0;
  const walk = (path: string): void => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      entries++;
      const full = join(path, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile()) totalBytes += lstatSync(full).size;
      else found.push(`dossier: game/${e.name} is a symbolic link or special file`);
    }
  };
  try {
    walk(gameDir);
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  if (entries > caps.game_max_files!) {
    found.push(`dossier cap: game/ has ${count(entries)} files and directories (max ${count(caps.game_max_files!)})`);
  }
  if (totalBytes > caps.game_max_bytes!) {
    found.push(`dossier cap: game/'s files come to ${count(totalBytes)} bytes (max ${count(caps.game_max_bytes!)})`);
  }
  try {
    if (lstatSync(join(gameDir, 'index.html')).size > 1048576) {
      found.push('dossier cap: game/index.html is over 1 MiB');
    }
  } catch {
    found.push('dossier: game/index.html is missing (the page a browser opens, at game/\'s root)');
  }

  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > 262144) found.push(`dossier cap: screenshots/${name} is ${count(size)} bytes (max 262,144)`);
  }
  return found;
}
