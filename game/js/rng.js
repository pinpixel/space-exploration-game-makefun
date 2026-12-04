'use strict';
/* EMBERWAKE — rng.js
 * Deterministic randomness. Every galaxy, world and event in the game is
 * derived from one numeric seed through a mulberry32 stream, so a seed
 * always builds the same sky. Nothing here touches Math.random. */

function hashSeed(text) {
  // FNV-1a over the seed text, folded to 32 bits.
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Rng {
  constructor(seed) {
    this.next = mulberry32(typeof seed === 'number' ? seed : hashSeed(seed));
  }
  float() { return this.next(); }
  range(min, max) { return min + this.next() * (max - min); }
  int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  // A forked stream: same seed material, independent sequence. Used so a
  // world's terrain never shifts when the player does something elsewhere.
  fork(tag) {
    return new Rng(Math.floor(this.next() * 0xffffffff) ^ hashSeed(tag));
  }
}
