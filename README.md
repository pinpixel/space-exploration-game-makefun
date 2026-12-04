# STARFALL DRIFT

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/pinpixel/space-exploration-game-makefun/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/pinpixel/space-exploration-game-makefun/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An entry for the make.fun bounty "Make the best space exploration game".

**STARFALL DRIFT** is an original canvas game about charting the Drift, a procedurally generated expanse of **128 star systems across 4 sectors**, holding **340+ worlds** you can scan, land on and mine. Along the way you will log **48 kinds of discovery**, dock at trade stations, work through **four ship upgrade tracks**, and face hazards that force real choices — asteroid fields, solar storms, pirates. The voyage has a goal: recover the **12 lost beacons** of the old Drift Survey.

Everything is vanilla JavaScript and canvas. The music and sound effects are synthesised in code with WebAudio; there is no network access and no library code. Every name, picture and sound in the game is the game's own.

## How to play

- **Chart the map.** Your ship sits on the star map of the current sector. Pick a neighbouring system and jump — every jump burns fuel, so plan routes that pass trade stations.
- **Survey worlds.** Land on a world to scan it. Surveys log discoveries (48 kinds), and some worlds can be mined for ore to sell.
- **Trade and refit.** Stations buy ore and data, sell fuel, repair your hull, and host the Upgrade Bench: four tracks (engine, scanner, cargo, shields) that decide how deep into the Drift you can push.
- **Mind the hazards.** Asteroid fields, solar storms and pirates present choices, not cutscenes — pay, run or fight, and live with the fuel and hull bill.
- **Win the voyage.** Recover all 12 lost beacons of the old Drift Survey, scattered across the four sectors, to complete the game.

## Running it locally

Serve this folder and open it in a desktop browser:

```
node serve.ts
# then open http://localhost:8080
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Outside the grader, set `MAKEFUN_OUTPUT_DIR` to a writable folder to dry-run it.
