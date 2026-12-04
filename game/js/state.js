'use strict';
/* EMBERWAKE — state.js
 * The survey's whole state: the ship, its four upgrade tracks, where it is,
 * what it has found, and the prices every Port trades at. Pure data and
 * rules; drawing lives in render.js, decisions in main.js. */

const START = { fuel: 22, fuelMax: 30, ore: 0, credits: 130, data: 0, hull: 100 };
const BASE_ORE_MAX = 20;
const BASE_DATA_MAX = 20;
const BASE_HULL_MAX = 100;
const BASE_RANGE = 148; // map pixels the Lantern can jump on one tank burn

const PRICES = { ore: 6, data: 9, fuel: 4 };

const UPGRADES = [
  { id: 'engine',  name: 'Ion Engine',   costs: [40, 70, 110], blurb: 'Jump range +30% a level; longer legs between Ports.' },
  { id: 'scanner', name: 'Deep Scanner', costs: [35, 60, 95],  blurb: 'Surveys yield +1 data a level; level 1 reads yields before you land.' },
  { id: 'cargo',   name: 'Cargo Racks',  costs: [30, 55, 85],  blurb: 'Ore hold +20 and data core +10 a level.' },
  { id: 'plating', name: 'Aegis Plating', costs: [45, 75, 115], blurb: 'Hull +25 a level and repairs 15% cheaper a level.' },
];

function newGame(seed) {
  const galaxy = buildGalaxy(seed);
  return {
    seed,
    galaxy,
    ship: {
      fuel: START.fuel, fuelMax: START.fuelMax,
      ore: START.ore, credits: START.credits, data: START.data,
      hull: START.hull,
    },
    upgrades: { engine: 0, scanner: 0, cargo: 0, plating: 0 },
    systemId: galaxy.homeId,
    selectedId: galaxy.homeId,
    landedId: null, // world id while on a surface, else null
    beacons: 0,
    cycles: 1,
    foundKinds: [],
    freeJump: false,
    over: false,
    won: false,
    log: [],
  };
}

function currentSystem(state) {
  return state.galaxy.systems[state.systemId];
}
function selectedSystem(state) {
  return state.galaxy.systems[state.selectedId];
}
function landedWorld(state) {
  if (state.landedId === null) return null;
  for (const w of currentSystem(state).worlds) if (w.id === state.landedId) return w;
  return null;
}

function oreMax(state) { return BASE_ORE_MAX + 20 * state.upgrades.cargo; }
function dataMax(state) { return BASE_DATA_MAX + 10 * state.upgrades.cargo; }
function hullMax(state) { return BASE_HULL_MAX + 25 * state.upgrades.plating; }
function jumpRange(state) { return Math.round(BASE_RANGE * (1 + 0.3 * state.upgrades.engine)); }

function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function jumpCost(state, target) {
  if (state.freeJump) return 0;
  return Math.max(1, Math.ceil(distance(currentSystem(state), target) / 55));
}
function inRange(state, target) {
  return distance(currentSystem(state), target) <= jumpRange(state);
}

/* Resource moves, clamped to the holds. gain/lose return what truly moved. */
function gain(state, kind, amount) {
  const ship = state.ship;
  if (kind === 'fuel') { const d = Math.min(amount, ship.fuelMax - ship.fuel); ship.fuel += d; return d; }
  if (kind === 'ore') { const d = Math.min(amount, oreMax(state) - ship.ore); ship.ore += d; return d; }
  if (kind === 'data') { const d = Math.min(amount, dataMax(state) - ship.data); ship.data += d; return d; }
  if (kind === 'credits') { ship.credits += amount; return amount; }
  if (kind === 'hull') { const d = Math.min(amount, hullMax(state) - ship.hull); ship.hull += d; return d; }
  return 0;
}
function lose(state, kind, amount) {
  const ship = state.ship;
  const d = Math.min(amount, ship[kind]);
  ship[kind] -= d;
  return d;
}
function damage(state, amount) {
  state.ship.hull = Math.max(0, state.ship.hull - amount);
}
function repairQuote(state, points) {
  const rate = 0.4 * (1 - 0.15 * state.upgrades.plating);
  return Math.max(1, Math.ceil(points * rate));
}
