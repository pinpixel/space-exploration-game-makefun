[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/pinpixel/space-exploration-game-makefun/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/pinpixel/space-exploration-game-makefun/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

# EMBERWAKE — a starfall survey

An original space exploration game for the desktop browser, written in
vanilla JavaScript and Canvas with no libraries and no network calls.
Twelve survey beacons went silent when the Dimming fell. You fly the survey
skiff **Lantern**: chart a seeded galaxy of **128 star systems** in four
sectors — the Auralis Drift, the Kharon Verge, the Sable Deeps and the Iona
Reach — land on its **383 worlds**, and bring all **12 lost beacons** home.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).

- **Click a star** to plot it; **Jump** burns fuel by distance, and the
  dashed ring is your current jump range.
- **Land** on a world, **Survey** it, and **Mine** its seam. Surveys turn up
  ore, data traces and **48 kinds of discovery** — fossil leviathans, seed
  vaults, smuggler caches, gravitic eddies — and, on twelve worlds, a beacon.
- **Ports** (the ringed stars, one per sector) buy ore and data, sell fuel,
  repair the hull, and fit four upgrade tracks: Ion Engine, Deep Scanner,
  Cargo Racks and Aegis Plating.
- Hazards — micrometeor squalls, flare fronts, distress echoes — arrive as
  choices, and every choice costs or earns something real.
- Recover all 12 beacons to win. Lose the hull, or strand the Lantern out of
  fuel with nothing to sell, and the survey ends.

Keyboard: arrow keys move the plot from star to star, `J` jumps to the
plotted star, `S` surveys, `M` mines, `T` takes off. Landing is a click on
a world in the panel.

## Design notes

The map rewards going further: jump cost grows with distance while fuel is
only sold at four Ports, so a route is a chain of decisions about when to
detour, when to sell, and when to spend on the Ion Engine to stretch the
next leg. Discoveries are not confetti — several hand back fuel, ore or
saleable salvage, so a lucky survey can rescue a lean route, and the Deep
Scanner changes which worlds are worth landing on at all.

## The galaxy is guaranteed, not lucky

Every seed builds the same scope by construction: 128 systems (32 per
sector), world counts on a fixed 3-2-4 cycle for 383 worlds across 12 world
types, exactly 12 beacon worlds (three per sector), exactly 4 Ports. The
seed only decides names, positions, types and yields — so `?seed=7` always
shows the same sky the screenshots were taken in.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `game/index.html`, `game/style.css` — the page and its interface.
- `game/js/rng.js` — seeded randomness; `names.js` — sectors, world types,
  the 48 discoveries; `galaxy.js` — the generator; `events.js` — hazards;
  `state.js` — ship, economy, upgrades; `render.js` — map and surface
  painting; `main.js` — the survey loop and screenshot scenes.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `shots.json` — the four screenshot scenes (`?shot=map|surface|station|event&seed=7`).

## Run the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/game/`, `out/screenshots/` and `out/dossier.json`.

Licensed under the MIT License (see `LICENSE`).
