'use strict';
/* EMBERWAKE — main.js
 * Boots the game, wires the canvas and panel, and runs the survey loop:
 * plot a star, jump, land, survey, mine, trade, refit — and bring all
 * twelve lost beacons home. Also stages the deterministic ?shot= scenes
 * the screenshots are taken from. */

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');

let state = null;
let eventStream = null;

function boot(seed) {
  state = newGame(seed);
  eventStream = new Rng(seed + ':events');
  addLog('The Lantern leaves ' + currentSystem(state).stationName + ' with a full chart and an empty log.', 'good');
  addLog('Twelve survey beacons went silent in the Dimming. Recover all twelve to win.', '');
  addLog('Ports (ringed stars) buy ore and data, sell fuel, and fit upgrades.', '');
  refresh();
}

function addLog(text, cls) {
  state.log.unshift({ cycle: state.cycles, text, cls: cls || '' });
  if (state.log.length > 60) state.log.length = 60;
}

/* ---------- rendering the chrome around the canvas ---------- */

function refresh() {
  drawScene(ctx, state);
  drawHud();
  drawPanel();
  drawLog();
}

function drawHud() {
  const s = state.ship;
  setChip('chip-fuel', s.fuel + '/' + s.fuelMax, s.fuel <= 4);
  setChip('chip-ore', s.ore + '/' + oreMax(state), false);
  setChip('chip-credits', String(s.credits), false);
  setChip('chip-data', s.data + '/' + dataMax(state), false);
  const hullPct = Math.round((s.hull / hullMax(state)) * 100);
  setChip('chip-hull', hullPct + '%', hullPct <= 30);
  setChip('chip-beacons', state.beacons + '/12', false);
  setChip('chip-cycles', String(state.cycles), false);
}
function setChip(id, value, low) {
  const el = document.getElementById(id);
  el.querySelector('b').textContent = value;
  el.classList.toggle('low', !!low);
}

function drawPanel() {
  const info = document.getElementById('sysinfo');
  const actions = document.getElementById('actions');
  const world = landedWorld(state);
  if (world) drawLandedPanel(info, actions, world);
  else drawMapPanel(info, actions);
}

function drawMapPanel(info, actions) {
  const sel = selectedSystem(state);
  const here = currentSystem(state);
  const dist = Math.round(distance(here, sel));
  let html = '<h2>' + sel.name + '</h2>';
  html += '<div class="sector">' + SECTORS[sel.sector].name + (sel.station ? ' · ' + sel.stationName : '') + '</div>';
  if (sel === here) html += '<p>The Lantern is here. Choose a world to land on, or plot another star.</p>';
  else html += '<p>' + dist + ' ly from the Lantern. Jump cost: ' + (inRange(state, sel) ? jumpCost(state, sel) + ' fuel' : 'out of range') + '.</p>';
  html += '<div id="worlds">';
  for (const w of sel.worlds) {
    html += '<button class="world" data-world="' + w.id + '"' + (sel === here ? '' : ' disabled style="opacity:.55"') + '>' +
      '<span class="dot" style="background:' + w.type.accent + '"></span>' +
      '<span class="wname">' + w.name + '</span>' +
      '<span class="wmeta">' + worldMeta(state, w) + '</span></button>';
  }
  html += '</div>';
  info.innerHTML = html;
  for (const btn of info.querySelectorAll('.world')) {
    btn.addEventListener('click', () => landOn(Number(btn.dataset.world)));
  }

  let act = '<h3>Actions</h3>';
  if (sel !== here) {
    const cost = jumpCost(state, sel);
    const ok = inRange(state, sel) && state.ship.fuel >= cost && !state.over;
    act += '<button class="act primary" id="act-jump" ' + (ok ? '' : 'disabled') + '>Jump to ' + sel.name +
      '<span class="cost">' + (inRange(state, sel) ? cost + ' fuel' : 'out of range') + '</span></button>';
  }
  if (here.station) act += stationHtml();
  if (sel === here && !here.station) act += '<p style="font-size:12.5px;color:#93a0ba;margin:2px 0">No Port in this system. Ringed stars on the chart hold Ports.</p>';
  actions.innerHTML = act;
  const jumpBtn = document.getElementById('act-jump');
  if (jumpBtn) jumpBtn.addEventListener('click', doJump);
  wireStation(actions);
}

function worldMeta(state, w) {
  if (w.beacon && w.surveyed) return w.type.name + ' · BEACON RECOVERED';
  if (w.surveyed) return w.type.name + ' · surveyed · ore ' + w.oreYield + ' · data ' + w.dataYield;
  let meta = w.type.name;
  if (state.upgrades.scanner >= 1) meta += ' · ore ' + w.oreYield + ' · data ' + w.dataYield;
  return meta;
}

function drawLandedPanel(info, actions, world) {
  const sys = currentSystem(state);
  let html = '<h2>' + world.name + '</h2>';
  html += '<div class="sector">' + world.type.name + ' world · ' + sys.name + ' · ' + SECTORS[sys.sector].name + '</div>';
  if (world.beacon && world.surveyed) html += '<p>The lost beacon stands here, lit and singing. One more voice back in the choir.</p>';
  else if (world.surveyed) html += '<p>Surveyed. Ore seam: ' + world.oreYield + ' · data traces: ' + world.dataYield + (world.mined ? ' · seam worked out' : '') + '.</p>';
  else if (state.upgrades.scanner >= 1) html += '<p>The deep scanner reads an ore seam of ' + world.oreYield + ' and data traces of ' + world.dataYield + '. A full survey will say more.</p>';
  else html += '<p>Unsurveyed. The survey team is ready when you are.</p>';
  info.innerHTML = html;

  let act = '<h3>Surface actions</h3>';
  if (!world.surveyed) act += '<button class="act primary" id="act-survey">Survey ' + world.name + '</button>';
  if (world.surveyed && !world.mined && world.oreYield > 0) act += '<button class="act" id="act-mine">Mine the seam<span class="cost">+' + world.oreYield + ' ore</span></button>';
  act += '<button class="act" id="act-takeoff">Take off</button>';
  actions.innerHTML = act;
  const sv = document.getElementById('act-survey');
  if (sv) sv.addEventListener('click', doSurvey);
  const mn = document.getElementById('act-mine');
  if (mn) mn.addEventListener('click', doMine);
  document.getElementById('act-takeoff').addEventListener('click', doTakeoff);
}

function stationHtml() {
  const s = state.ship;
  const sys = currentSystem(state);
  let html = '<h3>' + sys.stationName + ' — trade &amp; refit</h3>';
  html += tradeRow('Sell ore (' + s.ore + ' aboard)', 'sell-ore', '+' + PRICES.ore + ' cr each', s.ore <= 0);
  html += tradeRow('Sell data (' + s.data + ' aboard)', 'sell-data', '+' + PRICES.data + ' cr each', s.data <= 0);
  html += tradeRow('Buy fuel', 'buy-fuel', PRICES.fuel + ' cr each', s.credits < PRICES.fuel || s.fuel >= s.fuelMax);
  const missing = hullMax(state) - s.hull;
  html += tradeRow('Repair hull (' + missing + ' pts)', 'repair', missing > 0 ? repairQuote(state, missing) + ' cr' : 'sound', missing <= 0 || s.credits < repairQuote(state, missing));
  for (const up of UPGRADES) {
    const lvl = state.upgrades[up.id];
    const pips = '●'.repeat(lvl) + '○'.repeat(3 - lvl);
    if (lvl >= 3) html += tradeRow(up.name + ' ' + pips, 'up-' + up.id, 'MAX', true);
    else html += tradeRow(up.name + ' ' + pips, 'up-' + up.id, up.costs[lvl] + ' cr', s.credits < up.costs[lvl]);
  }
  return html;
}
function tradeRow(label, id, price, disabled) {
  return '<div class="trade-row"><span>' + label + '</span><button id="trade-' + id + '" ' +
    (disabled ? 'disabled' : '') + '>' + price + '</button></div>';
}
function wireStation(root) {
  const on = (id, fn) => { const el = root.querySelector('#trade-' + id); if (el) el.addEventListener('click', fn); };
  on('sell-ore', () => { const n = state.ship.ore; if (n > 0) { state.ship.ore = 0; gain(state, 'credits', n * PRICES.ore); addLog('Sold ' + n + ' ore at ' + currentSystem(state).stationName + ' for ' + (n * PRICES.ore) + ' credits.', 'good'); afterAction(); } });
  on('sell-data', () => { const n = state.ship.data; if (n > 0) { state.ship.data = 0; gain(state, 'credits', n * PRICES.data); addLog('Sold ' + n + ' data for ' + (n * PRICES.data) + ' credits.', 'good'); afterAction(); } });
  on('buy-fuel', () => { const s = state.ship; const want = s.fuelMax - s.fuel; const afford = Math.floor(s.credits / PRICES.fuel); const n = Math.min(want, afford); if (n > 0) { s.credits -= n * PRICES.fuel; gain(state, 'fuel', n); addLog('Took on ' + n + ' fuel for ' + (n * PRICES.fuel) + ' credits.', ''); afterAction(); } });
  on('repair', () => { const s = state.ship; const missing = hullMax(state) - s.hull; const cost = repairQuote(state, missing); if (missing > 0 && s.credits >= cost) { s.credits -= cost; s.hull = hullMax(state); addLog('Yard crews patch the Lantern back to full hull for ' + cost + ' credits.', 'good'); afterAction(); } });
  for (const up of UPGRADES) {
    on('up-' + up.id, () => {
      const lvl = state.upgrades[up.id];
      if (lvl >= 3 || state.ship.credits < up.costs[lvl]) return;
      state.ship.credits -= up.costs[lvl];
      state.upgrades[up.id]++;
      addLog(up.name + ' fitted to level ' + (lvl + 1) + '. ' + up.blurb, 'good');
      afterAction();
    });
  }
}

function drawLog() {
  const el = document.getElementById('log');
  el.innerHTML = state.log.map((e) => '<li class="' + e.cls + '"><span class="when">c' + e.cycle + '</span>' + e.text + '</li>').join('');
}

/* ---------- the survey loop ---------- */

function landOn(worldId) {
  if (state.over || state.systemId !== state.selectedId) return;
  state.landedId = worldId;
  addLog('Down on ' + landedWorld(state).name + '.', '');
  refresh();
}
function doTakeoff() {
  addLog('The Lantern lifts off ' + landedWorld(state).name + '.', '');
  state.landedId = null;
  afterAction();
}
function doJump() {
  const target = selectedSystem(state);
  const cost = jumpCost(state, target);
  if (!inRange(state, target) || state.ship.fuel < cost) return;
  state.ship.fuel -= cost;
  if (state.freeJump) state.freeJump = false;
  state.systemId = target.id;
  state.selectedId = target.id;
  target.visited = true;
  state.cycles++;
  addLog('Jumped to ' + target.name + ' (' + SECTORS[target.sector].name + '). Fuel -' + cost + '.', '');
  if (eventStream.chance(0.07)) { refresh(); openEvent(eventStream.pick(EVENTS)); return; }
  afterAction();
}
function doSurvey() {
  const world = landedWorld(state);
  if (!world || world.surveyed) return;
  world.surveyed = true;
  state.cycles++;
  const dataGain = world.dataYield + state.upgrades.scanner;
  if (dataGain > 0) { const got = gain(state, 'data', dataGain); addLog('Survey of ' + world.name + ' charts data traces. Data +' + got + '.', ''); }
  if (world.beacon) {
    state.beacons++;
    gain(state, 'data', 4);
    showBanner('BEACON RECOVERED — ' + state.beacons + ' OF 12', 'The ' + world.name + ' beacon rejoins the choir. Data +4.');
    addLog('BEACON RECOVERED on ' + world.name + ' — ' + state.beacons + ' of 12 back in the choir.', 'found');
    afterAction();
    return;
  }
  if (world.discovery >= 0) {
    const d = DISCOVERIES[world.discovery];
    state.foundKinds.push(d.name);
    const parts = [];
    for (const kind of Object.keys(d.gain)) {
      const got = gain(state, kind, d.gain[kind]);
      if (got > 0) parts.push(kind + ' +' + got);
    }
    showBanner('FOUND — ' + d.name.toUpperCase(), d.note + (parts.length ? ' (' + parts.join(', ') + ')' : ''));
    addLog('Found on ' + world.name + ': ' + d.name + '. ' + d.note, 'found');
  } else {
    addLog('Survey of ' + world.name + ': honest ' + world.type.name.toLowerCase() + ' country, nothing remarkable.', '');
  }
  if (world.hazard) { refresh(); openEvent(eventStream.pick(EVENTS)); return; }
  afterAction();
}
function doMine() {
  const world = landedWorld(state);
  if (!world || !world.surveyed || world.mined || world.oreYield <= 0) return;
  world.mined = true;
  const got = gain(state, 'ore', world.oreYield);
  addLog('Mined ' + got + ' ore from the ' + world.name + ' seam.', got > 0 ? 'good' : '');
  if (got < world.oreYield) addLog('The hold is full; the rest stays in the ground.', 'bad');
  afterAction();
}

/* ---------- events ---------- */

const fx = {
  gain: (kind, n) => gain(state, kind, n),
  lose: (kind, n) => lose(state, kind, n),
  damage: (n) => damage(state, n),
};
Object.defineProperty(fx, 'freeJump', {
  get() { return state.freeJump; },
  set(v) { state.freeJump = !!v; },
});

function openEvent(ev) {
  const modal = document.getElementById('modal');
  document.getElementById('modal-title').textContent = ev.title;
  document.getElementById('modal-text').textContent = ev.text;
  const box = document.getElementById('modal-choices');
  box.innerHTML = '';
  for (const choice of ev.choices) {
    const btn = document.createElement('button');
    btn.innerHTML = choice.label + '<span class="hint">' + choice.hint + '</span>';
    btn.addEventListener('click', () => {
      const outcome = choice.apply(fx);
      modal.classList.add('hidden');
      addLog(ev.title + ' — ' + outcome, 'bad');
      afterAction();
    });
    box.appendChild(btn);
  }
  modal.classList.remove('hidden');
}

/* ---------- banners, endings, turn bookkeeping ---------- */

function showBanner(title, sub) {
  const b = document.getElementById('banner');
  b.innerHTML = title + '<small>' + sub + '</small>';
  b.classList.remove('hidden');
  if (!shotMode) setTimeout(() => b.classList.add('hidden'), 5200);
}

function afterAction() {
  if (!state.over) {
    if (state.beacons >= 12) endGame(true, 'All twelve beacons sing again. The Dimming is charted, the lanes are lit, and the Lantern comes home by a sky full of voices. Final tally: ' + state.foundKinds.length + ' discoveries logged over ' + state.cycles + ' cycles.');
    else if (state.ship.hull <= 0) endGame(false, 'The Lantern breaks up under the strain. The beacons she recovered keep singing; another crew will finish the chart. Discoveries logged: ' + state.foundKinds.length + '.');
    else if (isStranded()) endGame(false, 'Out of fuel with nothing left to sell and no Port in reach, the Lantern drifts. The chart she made drifts with her — ' + state.foundKinds.length + ' discoveries, ' + state.beacons + ' beacons lit.');
  }
  refresh();
}
function isStranded() {
  const s = state.ship;
  if (s.fuel > 0 || state.freeJump) return false;
  const here = currentSystem(state);
  if (here.station && (s.credits >= PRICES.fuel || s.ore > 0 || s.data > 0)) return false;
  if (state.landedId !== null) {
    const w = landedWorld(state);
    if (!w.surveyed) return false; // a survey might still strike fuel
  }
  return true;
}
function endGame(won, text) {
  state.over = true;
  state.won = won;
  document.getElementById('end-title').textContent = won ? 'THE CHOIR COMPLETE' : 'THE LANTERN GOES DARK';
  document.getElementById('end-text').textContent = text;
  document.getElementById('endscreen').classList.remove('hidden');
  addLog(won ? 'All twelve beacons recovered. The survey is complete.' : 'The survey ends here.', won ? 'found' : 'bad');
}

/* ---------- input ---------- */

canvas.addEventListener('click', (ev) => {
  if (state.landedId !== null || state.over) return;
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  let best = null, bestD = 22;
  for (const sys of state.galaxy.systems) {
    const d = Math.hypot(sys.x - x, sys.y - y);
    if (d < bestD) { bestD = d; best = sys; }
  }
  if (best) { state.selectedId = best.id; refresh(); }
});

document.addEventListener('keydown', (ev) => {
  if (state.over) return;
  if (!document.getElementById('modal').classList.contains('hidden')) return;
  const key = ev.key.toLowerCase();
  const world = landedWorld(state);
  if (world) {
    if (key === 's') { const b = document.getElementById('act-survey'); if (b) b.click(); }
    if (key === 'm') { const b = document.getElementById('act-mine'); if (b) b.click(); }
    if (key === 't') doTakeoff();
    return;
  }
  if (key === 'j') { const b = document.getElementById('act-jump'); if (b) b.click(); }
  const dirs = { arrowright: [1, 0], arrowleft: [-1, 0], arrowdown: [0, 1], arrowup: [0, -1] };
  const dir = dirs[ev.key.toLowerCase()];
  if (dir) {
    ev.preventDefault();
    const sel = selectedSystem(state);
    let best = null, bestScore = Infinity;
    for (const sys of state.galaxy.systems) {
      if (sys === sel) continue;
      const dx = sys.x - sel.x, dy = sys.y - sel.y;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 4) continue;
      const score = Math.hypot(dx, dy) + Math.abs(dx * dir[1] - dy * dir[0]) * 1.6;
      if (score < bestScore) { bestScore = score; best = sys; }
    }
    if (best) { state.selectedId = best.id; refresh(); }
  }
});

function newSurvey() {
  document.getElementById('endscreen').classList.add('hidden');
  document.getElementById('banner').classList.add('hidden');
  boot(Math.floor(Math.random() * 900000) + 1);
}
document.getElementById('restart').addEventListener('click', newSurvey);
document.getElementById('end-restart').addEventListener('click', newSurvey);

/* ---------- screenshot scenes ---------- */

function stageShot(shot, seed) {
  boot(seed);
  const g = state.galaxy;
  if (shot === 'surface') {
    // Land on the first crystal world in the sky, mid-discovery.
    let target = null;
    for (const sys of g.systems) for (const w of sys.worlds) if (w.type.id === 'crystal' && !w.beacon && !target) target = { sys, w };
    state.systemId = target.sys.id;
    state.selectedId = target.sys.id;
    target.sys.visited = true;
    state.landedId = target.w.id;
    target.w.hazard = false; // the staged scene is the find, not an interruption
    if (target.w.discovery < 0) target.w.discovery = 0; // the Singing Crystal Field
    state.ship.fuel = 19; state.ship.ore = 6; state.ship.data = 8; state.ship.credits = 164; state.ship.hull = 92;
    state.cycles = 7;
    addLog('Down on ' + target.w.name + ' to run the crystal survey.', '');
    doSurvey();
    document.getElementById('banner').classList.remove('hidden');
    return;
  }
  if (shot === 'station') {
    state.ship.fuel = 14; state.ship.ore = 11; state.ship.data = 9; state.ship.credits = 186; state.ship.hull = 78;
    state.upgrades.scanner = 1;
    state.cycles = 11;
    addLog('Docked at ' + currentSystem(state).stationName + ' with ore and data to sell.', 'good');
    addLog('The yard quotes hull work and a deeper scanner. Credits are healthy.', '');
    refresh();
    return;
  }
  // 'map' and 'event' share a mid-survey chart.
  const home = currentSystem(state);
  const first = home.worlds[0];
  first.surveyed = true;
  state.foundKinds.push('Glass Dunes');
  const beaconHost = beaconWorlds(g).find((b) => b.system.sector === 0);
  beaconHost.world.surveyed = true;
  beaconHost.system.visited = true;
  state.beacons = 1;
  state.foundKinds.push('Beacon of ' + beaconHost.system.name);
  state.ship.fuel = 17; state.ship.ore = 9; state.ship.data = 7; state.ship.credits = 186; state.ship.hull = 88;
  state.cycles = 9;
  addLog('Found on ' + first.name + ': Glass Dunes. Dunes of fused sand, ringing faintly underfoot.', 'found');
  addLog('BEACON RECOVERED at ' + beaconHost.system.name + ' — 1 of 12 back in the choir.', 'found');
  addLog('Sold 6 ore at ' + home.stationName + '. The chart grows; the Verge is next.', 'good');
  let best = null, bestD = Infinity;
  for (const sys of g.systems) {
    if (sys === home || !inRange(state, sys)) continue;
    const d = distance(home, sys);
    if (d < bestD) { bestD = d; best = sys; }
  }
  if (best) state.selectedId = best.id;
  refresh();
  if (shot === 'event') openEvent(EVENTS[0]);
}

/* ---------- boot ---------- */

if (shotMode) {
  stageShot(shotMode, parseInt(params.get('seed') || '7', 10) || 7);
} else {
  const seedParam = parseInt(params.get('seed') || '', 10);
  boot(Number.isFinite(seedParam) && seedParam > 0 ? seedParam : Math.floor(Math.random() * 900000) + 1);
}
