// EMBERWAKE — the hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ beside this file: plain HTML,
// CSS and classic scripts that a desktop browser opens offline. This program
// delivers it. It copies game/ and screenshots/ into the output directory
// (/output in the grader; MAKEFUN_OUTPUT_DIR stands in for it locally) and
// writes dossier.json there with buildDossier from the vendored make.fun
// library, under the competition's caps.
//
// Run it locally before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pre-flight: refuse early and plainly when the hand-in is incomplete, so a
// broken entry fails on the maker's own machine with a readable reason
// instead of surfacing as a scorer refusal after submission.
const missing: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) missing.push('game/index.html (the page the browser opens)');
if (!existsSync(join(here, 'screenshots'))) missing.push('screenshots/ (3 or 4 renders of the game)');
if (missing.length > 0) {
  console.error('main.ts: cannot hand in: missing ' + missing.join(' and ') + '.');
  process.exit(1);
}

// The caps the scorer grades against: at most 4 screenshots of 256 KiB,
// a game tree of at most 993 entries and 48 MiB, paths of at most 1000
// bytes, and the dossier's source text held to 160 KiB.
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
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: dossier refused: ' + err.message);
  process.exitCode = 1;
}
