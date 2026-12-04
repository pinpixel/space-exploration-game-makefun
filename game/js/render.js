'use strict';
/* EMBERWAKE — render.js
 * Everything the canvas shows: the star map (sectors, lanes, the Lantern,
 * signal rings) and the surface view (procedural terrain per world type,
 * with the landed ship). All drawing is derived from the seed, so a scene
 * renders identically every time it is asked for. */

function drawScene(ctx, state) {
  const world = landedWorld(state);
  if (world) drawSurface(ctx, state, world);
  else drawMap(ctx, state);
}

function drawMap(ctx, state) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const g = state.galaxy;
  ctx.fillStyle = '#05070d';
  ctx.fillRect(0, 0, W, H);

  // Sector tints and names, one per quadrant.
  const quads = [
    [0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2],
    [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2],
  ];
  for (let s = 0; s < 4; s++) {
    const [x, y, w, h] = quads[s];
    ctx.fillStyle = SECTORS[s].tint;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(230, 225, 210, 0.16)';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = s % 2 === 0 ? 'left' : 'right';
    const tx = s % 2 === 0 ? x + 16 : x + w - 16;
    ctx.fillText(SECTORS[s].name.toUpperCase(), tx, y + 28);
  }
  ctx.strokeStyle = 'rgba(140, 150, 180, 0.14)';
  ctx.beginPath();
  ctx.moveTo(W / 2, 8); ctx.lineTo(W / 2, H - 8);
  ctx.moveTo(8, H / 2); ctx.lineTo(W - 8, H / 2);
  ctx.stroke();

  // Starfield, fixed by the galaxy seed.
  const stars = new Rng(g.seed + ':starfield');
  for (let i = 0; i < 300; i++) {
    const x = stars.range(0, W), y = stars.range(0, H);
    const r = stars.range(0.4, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,' + stars.range(0.12, 0.6).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  const here = currentSystem(state);

  // Jump range ring and lanes from the Lantern.
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.20)';
  ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.arc(here.x, here.y, jumpRange(state), 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (const sys of g.systems) {
    if (sys === here || !inRange(state, sys)) continue;
    ctx.strokeStyle = sys.id === state.selectedId ? 'rgba(255, 190, 100, 0.85)' : 'rgba(150, 170, 220, 0.16)';
    ctx.lineWidth = sys.id === state.selectedId ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(here.x, here.y); ctx.lineTo(sys.x, sys.y); ctx.stroke();
  }
  ctx.lineWidth = 1;

  // Systems.
  for (const sys of g.systems) {
    const col = SECTORS[sys.sector].star;
    const r = 2.6 + sys.worlds.length * 0.55;
    ctx.fillStyle = col;
    ctx.globalAlpha = sys.visited ? 1 : 0.72;
    ctx.beginPath(); ctx.arc(sys.x, sys.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(sys.x, sys.y, 1.1, 0, Math.PI * 2); ctx.fill();
    if (sys.station) {
      ctx.strokeStyle = '#ffd977';
      ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 4.5, 0, Math.PI * 2); ctx.stroke();
    }
    const hasLiveBeacon = sys.worlds.some((w) => w.beacon && !w.surveyed);
    if (hasLiveBeacon && sys.visited) {
      ctx.strokeStyle = 'rgba(255, 217, 119, 0.75)';
      ctx.setLineDash([2, 4]);
      ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (sys.id === state.selectedId) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(sys.x, sys.y, r + 7, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 12.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sys.name, sys.x, sys.y - r - 13);
    }
  }

  drawShipMarker(ctx, here.x, here.y);
  ctx.fillStyle = 'rgba(200, 205, 220, 0.55)';
  ctx.font = '11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Dashed ring: jump range of the Lantern. Ringed stars hold a Port. Click a star to plot it.', 14, H - 12);
}

function drawShipMarker(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y - 16);
  ctx.fillStyle = '#ffb454';
  ctx.shadowColor = 'rgba(255, 160, 60, 0.9)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, -7); ctx.lineTo(5.5, 5); ctx.lineTo(0, 2); ctx.lineTo(-5.5, 5);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffcf87';
  ctx.font = '700 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN', x, y - 30);
}

/* ---- surface view ---- */

function drawSurface(ctx, state, world) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const t = world.type;
  const rng = new Rng(state.galaxy.seed + ':world:' + world.id);
  const horizon = Math.round(H * 0.62);

  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, t.sky[0]);
  sky.addColorStop(1, t.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon + 2);

  // A low sun or moon, placed by the world's own stream.
  const sunX = rng.range(W * 0.55, W * 0.9), sunY = rng.range(60, 150), sunR = rng.range(22, 40);
  ctx.fillStyle = t.accent;
  ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.18;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  // Two ridge lines for depth.
  ridge(ctx, rng, horizon - 90, horizon - 30, shade(t.ground, -28), W);
  ridge(ctx, rng, horizon - 46, horizon - 6, shade(t.ground, -14), W);

  // Ground.
  ctx.fillStyle = t.ground;
  ctx.fillRect(0, horizon, W, H - horizon);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = 'rgba(255,255,255,' + rng.range(0.02, 0.09).toFixed(2) + ')';
    ctx.fillRect(rng.range(0, W), rng.range(horizon + 4, H - 6), rng.range(1, 3), 1.4);
  }

  drawFeatures(ctx, rng, t, horizon, W);
  drawLander(ctx, 150, horizon + 74, t.accent);

  if (world.surveyed) {
    // The survey marker: a planted beacon-light where the team worked.
    const mx = W * 0.62, my = horizon + 96;
    ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my - 34); ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = '#ffd977';
    ctx.beginPath(); ctx.moveTo(mx, my - 34); ctx.lineTo(mx + 16, my - 29); ctx.lineTo(mx, my - 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 119, 0.25)';
    ctx.beginPath(); ctx.arc(mx, my - 36, 10, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = 'rgba(240, 238, 228, 0.9)';
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SURFACE — ' + world.name + ' · ' + t.name + ' world', 16, 30);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = 'rgba(220, 222, 235, 0.65)';
  ctx.fillText(world.surveyed ? 'Surveyed. The log holds what the team found here.' : 'Unsurveyed. What is here is anybody\'s guess.', 16, 50);
}

function ridge(ctx, rng, yBase, yVar, color, W) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, yBase + rng.range(-yVar, yVar) * 0.2);
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    ctx.lineTo((W / steps) * i, yBase + rng.range(-yVar, yVar));
  }
  ctx.lineTo(W, 664); ctx.lineTo(0, 664);
  ctx.closePath(); ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function drawFeatures(ctx, rng, t, horizon, W) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    const x = 60 + (W - 160) * (i / (n - 1)) + rng.range(-26, 26);
    const h = rng.range(46, 120);
    const base = horizon + rng.range(2, 16);
    ctx.fillStyle = shade(t.ground, -20);
    ctx.strokeStyle = t.accent;
    if (t.feature === 'crystals') {
      ctx.globalAlpha = 0.9;
      for (let c = 0; c < 3; c++) {
        const cx = x + (c - 1) * 13, ch = h * (1 - Math.abs(c - 1) * 0.3);
        ctx.beginPath();
        ctx.moveTo(cx - 8, base); ctx.lineTo(cx, base - ch); ctx.lineTo(cx + 8, base);
        ctx.closePath();
        ctx.fillStyle = shade(t.ground, 6); ctx.fill();
        ctx.strokeStyle = t.accent; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (t.feature === 'trees') {
      ctx.fillStyle = '#241a10';
      ctx.fillRect(x - 3, base - h * 0.45, 6, h * 0.45);
      ctx.fillStyle = shade(t.accent, -60);
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x + rng.range(-14, 14), base - h * 0.45 - rng.range(0, 22), rng.range(13, 24), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (t.feature === 'vents') {
      ctx.beginPath();
      ctx.moveTo(x - 22, base); ctx.lineTo(x - 6, base - h * 0.5); ctx.lineTo(x + 6, base - h * 0.5); ctx.lineTo(x + 22, base);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.moveTo(x - 4, base - h * 0.5); ctx.lineTo(x, base - h * 0.5 - rng.range(14, 26)); ctx.lineTo(x + 4, base - h * 0.5);
      ctx.closePath(); ctx.fill();
    } else if (t.feature === 'ruins') {
      const w = rng.range(26, 44);
      ctx.fillRect(x - w / 2, base - h * 0.62, w, h * 0.62);
      ctx.fillRect(x - w / 2 - 5, base - h * 0.62 - 6, w + 10, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x - 4, base - h * 0.4, 8, h * 0.4);
    } else if (t.feature === 'arches') {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(x, base, h * 0.5, Math.PI, 0); ctx.stroke();
      ctx.lineWidth = 1;
    } else if (t.feature === 'isles') {
      ctx.fillStyle = shade(t.ground, 8);
      ctx.beginPath(); ctx.ellipse(x, base - h, h * 0.55, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - h * 0.3, base - h + 8); ctx.lineTo(x, base - h + 30); ctx.lineTo(x + h * 0.3, base - h + 8);
      ctx.closePath(); ctx.fill();
    } else if (t.feature === 'waves') {
      ctx.lineWidth = 2.4;
      for (let r = 0; r < 3; r++) {
        ctx.beginPath();
        ctx.arc(x, base + 12 + r * 16, 20 + r * 13, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
    } else if (t.feature === 'dunes') {
      ctx.fillStyle = shade(t.ground, 12);
      ctx.beginPath(); ctx.ellipse(x, base + 8, h * 0.9, 17, 0, Math.PI, 0); ctx.fill();
    } else { // spires
      ctx.beginPath();
      ctx.moveTo(x - 15, base); ctx.lineTo(x, base - h); ctx.lineTo(x + 15, base);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
    }
  }
}

function drawLander(ctx, x, y, accent) {
  // The Lantern, landed: hull, legs, lit window, dish.
  ctx.fillStyle = '#c8ccd8';
  ctx.strokeStyle = '#5a6274';
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 22, y - 30); ctx.lineTo(x + 22, y - 30); ctx.lineTo(x + 30, y);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 30, 13, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(x, y - 33, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a90a2'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 36, y + 16); ctx.moveTo(x + 24, y); ctx.lineTo(x + 36, y + 16);
  ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = '#ffb454';
  ctx.fillRect(x - 42, y + 16, 14, 3); ctx.fillRect(x + 28, y + 16, 14, 3);
  ctx.fillStyle = 'rgba(20,22,30,0.85)';
  ctx.font = '700 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN', x, y - 12);
}
