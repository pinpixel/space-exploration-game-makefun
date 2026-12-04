// STARFALL DRIFT — hand-in program for the make.fun space exploration bounty.
//
// The game is the game/ folder sitting next to this file: static HTML, CSS and
// JavaScript that a desktop browser runs fully offline (no build step, no
// network calls). This program's only job is to hand that folder in: it copies
// game/ and screenshots/ into the output directory and then asks the vendored
// make.fun library (vendor/makefun-game.ts, the kit's own copy, unmodified) to
// summarise the result as dossier.json, which is what the judge reads.
//
// The grader provides /output; for a local dry run point MAKEFUN_OUTPUT_DIR
// somewhere writable instead:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play the game itself, serve this folder with `node serve.ts` and open
// http://localhost:8080 in a browser.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one payload folder from beside this file into the output directory.
// The destination is created first so an empty source still leaves a folder
// behind; a missing source is skipped silently (screenshots/ is optional at
// this step — buildDossier is the one that refuses an entry with none).
function stageFolder(name: string): void {
  const from = join(entryDir, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

// Pre-flight guard: without game/index.html there is no game to hand in, and
// cpSync's raw "no such file or directory" stack would not say that plainly.
// Refuse up front, in words, before anything is copied.
if (!existsSync(join(entryDir, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing beside main.ts — there is no game to hand in.');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
stageFolder('game');
stageFolder('screenshots');

// The judge's caps, exactly as the competition's gate sets them: dossier text
// up to 160 KiB; at most 4 screenshots of 256 KiB each; game/ up to 993
// entries and 48 MiB in total, with no single path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(outputDir, caps));
  // A local dry run is the only run whose output the entrant can see, so say
  // plainly that the hand-in completed and where the dossier went.
  console.log(`main.ts: handed in game/ and screenshots/; dossier written to ${dossierPath}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader does not show a run's output to the entrant, so a local run is
  // the only place this refusal can be read. State it plainly and fail.
  console.error(`main.ts: dossier.json not written — ${err.message}`);
  process.exitCode = 1;
}
