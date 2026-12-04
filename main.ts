// Starfall Drift — the hand-in program (Node 22, standard library only). The game itself is
// this directory's game/ folder: plain static files a desktop browser plays offline, no
// build step and no network. This program copies game/ and screenshots/ from beside itself
// to /output and writes /output/dossier.json — the summary the make.fun judge reads — with
// buildDossier from the vendored library in vendor/makefun-game.ts, which is the kit's copy,
// unchanged. Serve the game locally with `node serve.ts` (http://localhost:8080). Outside
// the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, as the kit's main.ts sets them: the dossier text is capped at
// 160 KiB; screenshots at 4 files of 256 KiB; game/ at 993 entries, 48 MiB, 1,000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from the entrant, so this local run is where a refusal
  // is read: say plainly what buildDossier refused and stop with a failing exit code.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
