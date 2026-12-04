'use strict';
/* EMBERWAKE — names.js
 * The fiction's raw material: four sectors, twelve kinds of world, the
 * forty-eight things a survey can find, and the syllables star names are
 * built from. All names are this game's own. */

const SECTORS = [
  { name: 'Auralis Drift', tint: 'rgba(64, 90, 160, 0.10)', star: '#9db8ff' },
  { name: 'Kharon Verge',  tint: 'rgba(160, 70, 50, 0.10)', star: '#ffb08a' },
  { name: 'Sable Deeps',   tint: 'rgba(40, 130, 120, 0.10)', star: '#8fe8d8' },
  { name: 'Iona Reach',    tint: 'rgba(130, 90, 170, 0.10)', star: '#d3a8ff' },
];

/* Twelve world types. sky/ground/accent drive the surface renderer;
 * feature names the silhouette family drawn on the horizon. */
const WORLD_TYPES = [
  { id: 'rock',    name: 'Barren Rock',  sky: ['#1a1626', '#3a2c33'], ground: '#4a3a34', accent: '#c98a5a', feature: 'spires' },
  { id: 'crystal', name: 'Crystal',      sky: ['#0d2033', '#274b5e'], ground: '#2c4a55', accent: '#a8ecff', feature: 'crystals' },
  { id: 'ice',     name: 'Ice',          sky: ['#16283f', '#3d5a78'], ground: '#b9d4e4', accent: '#ffffff', feature: 'spires' },
  { id: 'ember',   name: 'Ember',        sky: ['#2b0f08', '#5e2410'], ground: '#33180f', accent: '#ff7a33', feature: 'vents' },
  { id: 'ocean',   name: 'Ocean',        sky: ['#0a2e4a', '#1d5e7a'], ground: '#0f4a63', accent: '#7fe8ff', feature: 'waves' },
  { id: 'jungle',  name: 'Jungle',       sky: ['#0d2b16', '#1f5230'], ground: '#173d20', accent: '#8fe87a', feature: 'trees' },
  { id: 'desert',  name: 'Desert',       sky: ['#3a2410', '#7a5220'], ground: '#c99a54', accent: '#ffe1a1', feature: 'dunes' },
  { id: 'tundra',  name: 'Tundra',       sky: ['#232c3d', '#4a5a75'], ground: '#7d8ea3', accent: '#d8ecff', feature: 'spires' },
  { id: 'cloud',   name: 'Cloudsea',     sky: ['#2c1e4a', '#5e4483'], ground: '#4a3573', accent: '#e3c8ff', feature: 'isles' },
  { id: 'ruin',    name: 'Ruined',       sky: ['#26221a', '#52482f'], ground: '#4d4433', accent: '#ffd977', feature: 'ruins' },
  { id: 'ferric',  name: 'Ferric',       sky: ['#2b1414', '#5e2c22'], ground: '#59302a', accent: '#ffab7a', feature: 'arches' },
  { id: 'storm',   name: 'Storm',        sky: ['#101c33', '#2c4470'], ground: '#27354d', accent: '#a8c8ff', feature: 'spires' },
];

/* The forty-eight discoveries. gain is applied on survey:
 * data/ore/credits/fuel are amounts, hull repairs damage. */
const DISCOVERIES = [
  { name: 'Singing Crystal Field',    note: 'Crystals hum a fifth apart when the wind crosses them.', gain: { data: 3 } },
  { name: 'Glass Dunes',              note: 'Dunes of fused sand, ringing faintly underfoot.', gain: { data: 2 } },
  { name: 'Frozen Geyser Choir',      note: 'Ice geysers vent in sequence, like stops on an organ.', gain: { data: 3 } },
  { name: 'Ember Vent Crown',         note: 'A ring of vents breathing slow fire into the dusk.', gain: { fuel: 3 } },
  { name: 'Whispering Canyon',        note: 'The canyon repeats your last word back, half a tone down.', gain: { data: 2 } },
  { name: 'Mirror Lake',              note: 'A still lake showing two moons where the sky holds one.', gain: { data: 4 } },
  { name: 'Petrified Forest',         note: 'Stone trees, rings intact, older than the sector charts.', gain: { data: 3 } },
  { name: 'Singing Sands',            note: 'The whole slope drones when the survey boots disturb it.', gain: { data: 2 } },
  { name: 'Aurora Falls',             note: 'A frozen waterfall lit from inside by charged ice.', gain: { data: 4 } },
  { name: 'Basalt Organ Pipes',       note: 'Hexagonal columns tall as a dock tower.', gain: { ore: 3 } },
  { name: 'Glowmoss Hollow',          note: 'Moss that lights where you step and fades behind you.', gain: { data: 3 } },
  { name: 'Salt Cathedral',           note: 'Salt arches vaulted over a dry seabed.', gain: { data: 2 } },
  { name: 'Ironwood Grove',           note: 'Trees with ferric bark; the compass spins walking through.', gain: { ore: 4 } },
  { name: 'Mist Labyrinth',           note: 'Fog corridors that rearrange at noon. Mapped, barely.', gain: { data: 4 } },
  { name: 'Obsidian Garden',          note: 'Black glass blades grown in rows no one planted.', gain: { ore: 3 } },
  { name: 'Echoing Sinkhole',         note: 'A shout returns nine times, each older-sounding.', gain: { data: 2 } },
  { name: 'Opal Vein',                note: 'Fire opal in a basalt seam. The geologist wept.', gain: { credits: 30 } },
  { name: 'Impact Glass Field',       note: 'A crater floor paved in green bottle-glass.', gain: { ore: 2, data: 1 } },
  { name: 'Sleeping Caldera',         note: 'Warm stone, slow heartbeat of magma below.', gain: { fuel: 2 } },
  { name: 'Amber Tide Pools',         note: 'Pools preserving insects from before the Dimming.', gain: { data: 4 } },
  { name: 'Fossil Leviathan',         note: 'A ribcage the size of a hangar, half in the cliff.', gain: { data: 5 } },
  { name: 'Derelict Probe',           note: 'An old survey probe, memory core intact and chatty.', gain: { data: 4 } },
  { name: 'Crashed Courier Drone',    note: 'Its parcel: seeds, addressed to a world that moved.', gain: { credits: 18 } },
  { name: 'Abandoned Survey Camp',    note: 'Tents, a cold stove, and a logbook ending mid-sentence.', gain: { data: 3 } },
  { name: 'Old Mining Claim',         note: 'A worked-out claim; the tailings still carry ore.', gain: { ore: 5 } },
  { name: 'Weather Kite Relic',       note: 'A survey kite tangled in a spire, instruments whole.', gain: { data: 2 } },
  { name: 'Empty Escape Pod',         note: 'Scorched, empty, hatch blown from inside.', gain: { credits: 12 } },
  { name: 'Pilgrim Shrine',           note: 'Stacked stones and burnt offerings at a crossroads of trails.', gain: { data: 3 } },
  { name: 'Smuggler Cache',           note: 'Sealed crates under a false cairn. No questions asked.', gain: { credits: 34 } },
  { name: 'Lost Mail Capsule',        note: 'Letters home, forty years late. Posted them onward.', gain: { credits: 15 } },
  { name: 'Dead Maintenance Drone',   note: 'A beacon-keeper drone, battery long gone, log readable.', gain: { data: 3 } },
  { name: "Cartographer's Grave",     note: 'A cairn and a brass plate: "The map was wrong. I was not."', gain: { data: 4 } },
  { name: 'Signal Mirror Array',      note: 'Heliograph mirrors still tracking a sun that left.', gain: { data: 3 } },
  { name: 'Ruined Listening Post',    note: 'Dishes aimed at a star that stopped transmitting.', gain: { data: 4 } },
  { name: 'Seed Vault',               note: 'A buried vault of grain seed, viable and catalogued.', gain: { credits: 22 } },
  { name: 'Frozen Supply Barge',      note: 'A barge locked in ice, hold full of refined fuel.', gain: { fuel: 5 } },
  { name: 'Ion Storm Scar',           note: 'Glassified earth where a storm kissed the ground for a year.', gain: { data: 3 } },
  { name: 'Magnetic Anomaly',         note: 'A buried mass bending every needle in the kit.', gain: { data: 4 } },
  { name: 'Gravitic Eddy',            note: 'Pebbles orbit a point of nothing, slowly, forever.', gain: { data: 5 } },
  { name: 'Flare Garden',             note: 'Metal flowers opened by an ancient solar flare.', gain: { ore: 3 } },
  { name: 'Plasma Rain Pool',         note: 'A pool that ticks with stored charge. Sampled carefully.', gain: { fuel: 3 } },
  { name: 'Comet Fragment',           note: 'A splinter of comet ice, outgassing in the sun.', gain: { fuel: 4 } },
  { name: 'Dark Sand Gyre',           note: 'Black sand turning in a slow mile-wide spiral.', gain: { data: 2 } },
  { name: 'Quantum Frost',            note: 'Hoarfrost grown in perfect, repeating fern lattices.', gain: { data: 4 } },
  { name: 'Radiation Bloom',          note: 'Pale flowers thriving where the counters sing.', gain: { data: 3 } },
  { name: 'Static Meadow',            note: 'Grass that stands toward you, crackling, as you pass.', gain: { data: 2 } },
  { name: 'Subsurface Vent Field',    note: 'Warm vents under thin ice; the samples team cheered.', gain: { fuel: 3, data: 1 } },
  { name: 'Starlight Cenote',         note: 'A sinkhole of black water holding the whole sky at noon.', gain: { data: 5 } },
];

const STAR_A = ['Au', 'Kha', 'Ve', 'Io', 'Sa', 'Mor', 'Ta', 'Esh', 'Ori', 'Bel', 'Cas', 'Rhu', 'An', 'Osh', 'Il', 'Vor'];
const STAR_B = ['ra', 'lis', 'on', 'eth', 'ara', 'une', 'is', 'or', 'ane', 'il', 'oth', 'ea', 'um', 'ar', 'ex', 'yn'];
const STAR_C = ['', '', '', ' Prime', ' Minor', ' Major', "'s Rest", "'s Eye", ' Verge', ' Deep'];
const WORLD_SUFFIX = ['I', 'II', 'III', 'IV'];

function starName(rng) {
  return rng.pick(STAR_A) + rng.pick(STAR_B) + rng.pick(STAR_C);
}
