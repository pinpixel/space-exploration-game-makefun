'use strict';
/* EMBERWAKE — galaxy.js
 * Builds the whole sky from one seed. The advertised scope is guaranteed
 * by construction, not by luck:
 *  - exactly 128 systems, 32 in each of the four sectors;
 *  - world counts follow the fixed cycle 3,2,4 across the system list, so
 *    the galaxy always holds 383 worlds (never fewer than 340), whatever
 *    the seed; the RNG only decides names, types and yields;
 *  - exactly 12 beacon worlds, three per sector, on twelve systems;
 *  - exactly 4 stations, one per sector; the sector-0 station is home. */

const GALAXY_SYSTEMS = 128;
const WORLD_COUNT_CYCLE = [3, 2, 4];
const MAP_W = 896;
const MAP_H = 664;

function buildGalaxy(seed) {
  const rng = new Rng(seed);
  const systems = [];
  const usedNames = new Set();

  const quadrants = [
    { x0: 24, y0: 24, x1: MAP_W / 2 - 14, y1: MAP_H / 2 - 12 },
    { x0: MAP_W / 2 + 14, y0: 24, x1: MAP_W - 24, y1: MAP_H / 2 - 12 },
    { x0: 24, y0: MAP_H / 2 + 12, x1: MAP_W / 2 - 14, y1: MAP_H - 24 },
    { x0: MAP_W / 2 + 14, y0: MAP_H / 2 + 12, x1: MAP_W - 24, y1: MAP_H - 24 },
  ];

  for (let s = 0; s < 4; s++) {
    const q = quadrants[s];
    for (let k = 0; k < 32; k++) {
      const id = systems.length;
      let name = starName(rng);
      while (usedNames.has(name)) name = starName(rng);
      usedNames.add(name);

      // Position with a few retries to keep stars from stacking.
      let x = 0, y = 0, tries = 0;
      do {
        x = rng.range(q.x0, q.x1);
        y = rng.range(q.y0, q.y1);
        tries++;
      } while (tries < 12 && systems.some((o) => Math.hypot(o.x - x, o.y - y) < 26));

      const worldCount = WORLD_COUNT_CYCLE[id % 3];
      const worlds = [];
      for (let w = 0; w < worldCount; w++) {
        const type = WORLD_TYPES[rng.int(0, WORLD_TYPES.length - 1)];
        worlds.push({
          id: id * 10 + w,
          name: name + ' ' + WORLD_SUFFIX[w],
          type,
          oreYield: Math.max(0, rng.int(-2, 9)),
          dataYield: rng.int(0, 6),
          discovery: rng.chance(0.52) ? rng.int(0, DISCOVERIES.length - 1) : -1,
          hazard: rng.chance(0.16),
          beacon: false,
          surveyed: false,
          mined: false,
        });
      }
      systems.push({
        id, name, sector: s, x, y, worlds,
        station: false, stationName: '', isHome: false, visited: false,
      });
    }
  }

  // Stations: one per sector. Beacons: three per sector, never on a station.
  for (let s = 0; s < 4; s++) {
    const inSector = systems.filter((o) => o.sector === s);
    const stationSys = rng.pick(inSector);
    stationSys.station = true;
    stationSys.stationName = 'Port ' + stationSys.name.split(' ')[0];
    const beaconHosts = rng.shuffle(inSector.filter((o) => o !== stationSys)).slice(0, 3);
    for (const host of beaconHosts) {
      const world = rng.pick(host.worlds);
      world.beacon = true;
      world.discovery = -1; // the beacon itself is the find
    }
  }

  const home = systems.find((o) => o.station && o.sector === 0);
  home.isHome = true;
  home.visited = true;

  return { seed, systems, homeId: home.id };
}

function totalWorlds(galaxy) {
  return galaxy.systems.reduce((sum, s) => sum + s.worlds.length, 0);
}
function beaconWorlds(galaxy) {
  const out = [];
  for (const s of galaxy.systems) for (const w of s.worlds) if (w.beacon) out.push({ system: s, world: w });
  return out;
}
