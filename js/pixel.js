/* ─────────────────────────────────────────────────────────────
   Shared pixel-art helpers: palette, tiny drawing functions and
   scenery pieces. Used by the house (home.js) and the page banners
   (banners.js). Draw on a canvas context at 1 px = 1 pixel.
   ───────────────────────────────────────────────────────────── */

// ── colour palette ──
const C = {
  wood: '#a06c46', woodDark: '#7a4b2c', woodDeep: '#5a3420', woodLight: '#c48a5a',
  plank: '#8a5a3a', floor: '#5c3a24', floorLine: '#4a2c1a',
  roof: '#6e3420', roofDark: '#4e2214', roofLine: '#8a4428',
  skyDay: ['#8fd3ff', '#a8ddff', '#c4e9ff', '#dff4ff'],
  skyNight: ['#120b2a', '#1a1035', '#221548', '#2a1d58'],
  hillDay: '#5fae6a', hillDayFar: '#7cc283', hillNight: '#1e3a3a', hillNightFar: '#24304a',
  grass: '#6ab04c', grassDark: '#4e8f38', grassNight: '#1f3d2a', grassNightDark: '#17301f',
  leaf: '#3f8a4a', leafDark: '#2e6b3a', trunk: '#7a5a3a', trunkDark: '#5e4329',
  cream: '#f4efe2', paper: '#f6f2e6', ink: '#2a2238', teal: '#2a9a80', tealLight: '#35c4a0',
  glow: '#ffd27a', glowSoft: '#ffe9b0', black: '#1b1626', white: '#ffffff',
  gold: '#d6a84a', goldDark: '#a07a2a', red: '#c8463a', navy: '#2a2f5a', skin: '#e3b48f',
  grey: '#8d8a99', greyLight: '#c9c6d3', greyDark: '#4b4858',
};

// ── tiny drawing helpers (draw on a canvas context at 1 px = 1 logical pixel) ──
function R(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function P(ctx, x, y, c) { R(ctx, x, y, 1, 1, c); }
function outlineRect(ctx, x, y, w, h, c) {
  R(ctx, x, y, w, 1, c); R(ctx, x, y + h - 1, w, 1, c);
  R(ctx, x, y, 1, h, c); R(ctx, x + w - 1, y, 1, h, c);
}
function circle(ctx, cx, cy, r, c) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
    if (x * x + y * y <= r * r + r * 0.6) P(ctx, cx + x, cy + y, c);
}
// tiny 3×5 pixel font for the few letters drawn inside sprites
const FONT = {
  C: ['111', '100', '100', '100', '111'], V: ['101', '101', '101', '101', '010'],
  Q: ['111', '101', '101', '111', '001'], R: ['110', '101', '110', '101', '101'],
};
function text(ctx, s, x, y, c) {
  [...s].forEach((ch, i) => (FONT[ch] || []).forEach((row, ry) =>
    [...row].forEach((b, rx) => { if (b === '1') P(ctx, x + i * 4 + rx, y + ry, c); })));
}
function seeded(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

// ── shared scenery ──
function sky(ctx, x, y, w, h, night) {
  const bands = night ? C.skyNight : C.skyDay;
  const bh = Math.ceil(h / bands.length);
  bands.forEach((c, i) => R(ctx, x, y + i * bh, w, bh, c));
  if (night) {
    const rnd = seeded(7);
    for (let i = 0; i < Math.floor(w * h / 120); i++)
      P(ctx, x + Math.floor(rnd() * w), y + Math.floor(rnd() * h * 0.7), rnd() > 0.7 ? C.glowSoft : '#b9b4e0');
  }
}
function hills(ctx, x0, w, baseY, night) {
  for (let x = x0; x < x0 + w; x++) {
    const far = baseY - 10 - Math.round(6 * Math.sin(x / 23) + 4 * Math.sin(x / 9));
    R(ctx, x, far, 1, baseY - far + 40, night ? C.hillNightFar : C.hillDayFar);
    const near = baseY - Math.round(5 * Math.sin(x / 31 + 2) + 3 * Math.sin(x / 13));
    R(ctx, x, near, 1, 40, night ? C.hillNight : C.hillDay);
  }
}
function coconut(ctx, x, groundY, h, night, lean = 1) {
  const trunk = night ? '#3a2c2a' : C.trunk, trunkD = night ? '#2c2121' : C.trunkDark;
  let tx = x;
  for (let i = 0; i < h; i++) {
    if (i % 9 === 8) tx += lean;
    R(ctx, tx, groundY - i, 3, 1, i % 3 === 0 ? trunkD : trunk);
  }
  const topY = groundY - h, cx = tx + 1;
  const leaf = night ? '#1f4a33' : C.leaf, leafD = night ? '#173826' : C.leafDark;
  const fronds = [[-1, 0], [1, 0], [-0.7, -0.5], [0.7, -0.5], [-0.9, 0.5], [0.9, 0.5], [0, -0.8]];
  fronds.forEach(([dx, dy], fi) => {
    for (let i = 0; i < 14; i++) {
      const px = Math.round(cx + dx * i), py = Math.round(topY + dy * i + (i * i) / 22);
      R(ctx, px, py, 2, 1, fi % 2 ? leafD : leaf);
      if (i % 3 === 1) P(ctx, px, py + 1, leafD);
    }
  });
  R(ctx, cx - 2, topY + 1, 2, 2, night ? '#3b3020' : '#6b4a1e'); R(ctx, cx + 1, topY + 2, 2, 2, night ? '#3b3020' : '#6b4a1e');
}


// Fatnin's pixel self (tudung, teal baju) — 24 × 24, used in speech bubbles
function drawAvatar(ctx) {
  R(ctx, 0, 0, 24, 24, '#bfe3d8');
  R(ctx, 5, 3, 14, 4, C.navy); R(ctx, 4, 5, 16, 14, C.navy);          // tudung
  R(ctx, 3, 14, 18, 7, C.navy);
  R(ctx, 7, 7, 10, 9, C.skin);                                          // face
  R(ctx, 9, 10, 2, 2, C.ink); R(ctx, 13, 10, 2, 2, C.ink);              // eyes
  P(ctx, 9, 10, '#fff'); P(ctx, 13, 10, '#fff');
  R(ctx, 10, 13, 4, 1, '#c0706a'); P(ctx, 8, 12, '#e8a090'); P(ctx, 15, 12, '#e8a090');
  R(ctx, 2, 20, 20, 4, C.teal); R(ctx, 9, 19, 6, 2, C.navy);            // baju
  P(ctx, 6, 4, '#4a5090'); P(ctx, 7, 4, '#4a5090');
}
