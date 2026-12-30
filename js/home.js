/* ─────────────────────────────────────────────────────────────
   Rumah — kampung-house home page
   Every object in the house is drawn here as placeholder pixel art.
   To use your own drawing for an object, put a PNG in images/house/
   and set its `img` field below (e.g. img: 'images/house/vr.png').
   The PNG should be drawn at the object's w × h size (in pixels).
   ───────────────────────────────────────────────────────────── */

const W = 320, H = 180;           // logical pixel size of the scene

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

/* ═══════════════════════════  OUTSIDE (cover)  ═══════════════════════════ */
function drawOutside(ctx, night) {
  sky(ctx, 0, 0, W, 130, night);
  if (night) { circle(ctx, 266, 28, 9, '#f3ecc8'); circle(ctx, 270, 25, 8, C.skyNight[0]); }
  else { circle(ctx, 266, 28, 10, '#ffe27a'); circle(ctx, 266, 28, 8, '#fff2b0'); }
  hills(ctx, 0, W, 128, night);
  // ground
  R(ctx, 0, 140, W, 40, night ? C.grassNight : C.grass);
  const rnd = seeded(3);
  for (let i = 0; i < 160; i++) P(ctx, Math.floor(rnd() * W), 140 + Math.floor(rnd() * 40), night ? C.grassNightDark : C.grassDark);
  // sand path to the stairs
  for (let y = 150; y < 180; y++) {
    const half = 10 + Math.floor((y - 150) * 0.7);
    R(ctx, 160 - half, y, half * 2, 1, night ? '#5e5140' : '#d9c08a');
  }
  coconut(ctx, 34, 146, 74, night, 1);
  coconut(ctx, 286, 146, 64, night, -1);
  coconut(ctx, 58, 146, 46, night, 1);

  // shadow under the house
  R(ctx, 96, 140, 128, 6, night ? '#152618' : '#4f8a3a');
  // stilts (tiang)
  for (const sx of [100, 122, 144, 174, 196, 218]) {
    R(ctx, sx, 112, 4, 32, night ? '#3d2618' : C.woodDark);
    R(ctx, sx, 112, 1, 32, night ? '#4a2e1e' : C.wood);
    R(ctx, sx - 1, 142, 6, 3, night ? '#555' : '#9a968e'); // stone footing
  }
  // floor beam
  R(ctx, 94, 106, 132, 6, night ? '#3d2416' : C.woodDeep);
  R(ctx, 94, 106, 132, 1, night ? '#55331f' : C.woodDark);
  // walls: vertical planks
  for (let x = 98; x < 222; x++) R(ctx, x, 66, 1, 40, (x % 6 === 0) ? (night ? '#4a2e1e' : C.plank) : (night ? '#5e3b26' : C.wood));
  R(ctx, 98, 66, 124, 2, night ? '#3d2416' : C.woodDeep);
  // windows with open shutters
  for (const wx of [108, 192]) {
    R(ctx, wx - 7, 76, 6, 20, night ? '#4a2e1e' : C.woodLight);
    R(ctx, wx + 21, 76, 6, 20, night ? '#4a2e1e' : C.woodLight);
    for (let i = 0; i < 20; i += 3) { R(ctx, wx - 7, 76 + i, 6, 1, night ? '#3d2416' : C.woodDark); R(ctx, wx + 21, 76 + i, 6, 1, night ? '#3d2416' : C.woodDark); }
    R(ctx, wx, 76, 20, 20, night ? C.glow : '#3a2a20');
    if (night) R(ctx, wx + 2, 78, 16, 16, C.glowSoft);
    outlineRect(ctx, wx - 1, 75, 22, 22, C.woodDeep);
    R(ctx, wx + 9, 76, 2, 20, C.woodDeep);
    // carved panel under the window (kerawang)
    for (let i = 0; i < 20; i += 4) P(ctx, wx + i + 1, 100, night ? '#7a5a3a' : C.woodLight), P(ctx, wx + i + 2, 101, night ? '#7a5a3a' : C.woodLight);
  }
  // door
  R(ctx, 150, 76, 20, 30, night ? '#2e1a10' : C.woodDeep);
  R(ctx, 152, 78, 7, 28, night ? '#6a4128' : C.woodLight);
  R(ctx, 161, 78, 7, 28, night ? '#6a4128' : C.woodLight);
  if (night) R(ctx, 159, 78, 2, 28, C.glow);
  P(ctx, 158, 92, C.gold); P(ctx, 162, 92, C.gold);
  // roof (atap) — steep gable
  for (let y = 0; y < 44; y++) {
    const half = Math.round(y * 1.75) + 2;
    R(ctx, 160 - half, 24 + y, half * 2, 1, (y % 4 === 3) ? (night ? '#2e130b' : C.roofDark) : (night ? '#3e1c10' : C.roof));
  }
  // eaves overhang
  R(ctx, 80, 66, 160, 3, night ? '#2e130b' : C.roofDark);
  // gable end (tebar layar) with slats
  for (let y = 0; y < 30; y++) {
    const half = Math.round(y * 1.1);
    for (let x = -half; x <= half; x++)
      P(ctx, 160 + x, 34 + y, (x % 3 === 0) ? (night ? '#5a3a24' : C.woodDark) : (night ? '#7a5034' : '#d29a62'));
  }
  // sun-ray carving on the gable
  for (let i = 0; i < 7; i++) { P(ctx, 160, 46 + i, C.woodDeep); P(ctx, 160 - i, 52, C.woodDeep); P(ctx, 160 + i, 52, C.woodDeep); }
  // ridge ornament (silang gunting)
  R(ctx, 159, 18, 2, 7, C.roofDark); P(ctx, 157, 18, C.roofDark); P(ctx, 162, 18, C.roofDark); P(ctx, 156, 17, C.roofDark); P(ctx, 163, 17, C.roofDark);
  // stairs (tangga)
  for (let i = 0; i < 6; i++) {
    const y = 112 + i * 6;
    R(ctx, 150 - i, y, 20 + i * 2, 2, night ? '#5e3b26' : C.woodLight);
    R(ctx, 150 - i, y + 2, 20 + i * 2, 1, night ? '#3d2416' : C.woodDark);
  }
  R(ctx, 147, 110, 2, 36, night ? '#3d2416' : C.woodDeep); R(ctx, 171, 110, 2, 36, night ? '#3d2416' : C.woodDeep);
  // tempayan (water jar) by the stairs
  R(ctx, 182, 132, 10, 10, night ? '#4a3a3a' : '#8a5a4a'); R(ctx, 183, 130, 8, 2, night ? '#5a4a4a' : '#a06c5a');
  R(ctx, 184, 134, 6, 1, night ? '#3a2a2a' : '#6e4438');
  // fence + flowers
  for (let x = 236; x < 272; x += 5) R(ctx, x, 132, 2, 12, night ? '#5a4a3a' : '#c9b48a');
  R(ctx, 236, 135, 36, 1, night ? '#5a4a3a' : '#c9b48a');
  for (const [fx, fc] of [[238, '#e0567a'], [248, '#ffb347'], [259, '#e0567a'], [268, '#f6e05e']])
    { P(ctx, fx, 141, night ? '#6a3a4a' : fc); P(ctx, fx + 1, 140, night ? '#6a3a4a' : fc); P(ctx, fx, 142, C.grassDark); }
}

/* ═══════════════════════════  INSIDE (ruang tamu)  ═══════════════════════════ */
function drawInside(ctx, night) {
  // wall planks
  for (let x = 0; x < W; x++) R(ctx, x, 0, 1, 132, (x % 8 === 0) ? C.plank : C.wood);
  const rnd = seeded(11);
  for (let i = 0; i < 90; i++) P(ctx, Math.floor(rnd() * W), Math.floor(rnd() * 130), C.plank);
  R(ctx, 0, 0, W, 4, C.woodDeep);              // ceiling beam
  R(ctx, 0, 126, W, 6, C.woodDeep);            // skirting
  R(ctx, 0, 126, W, 1, C.woodDark);
  // floor
  for (let y = 132; y < H; y++) R(ctx, 0, y, W, 1, (y % 7 === 0) ? C.floorLine : C.floor);
  for (let y = 132; y < H; y += 7) for (let x = (y * 13) % 40; x < W; x += 40) R(ctx, x, y, 1, 7, C.floorLine);
  // window: view of the kampung
  const wx = 114, wy = 22, ww = 88, wh = 60;
  sky(ctx, wx, wy, ww, wh, night);
  if (night) { circle(ctx, wx + 70, wy + 12, 6, '#f3ecc8'); circle(ctx, wx + 73, wy + 10, 5, C.skyNight[0]); }
  else circle(ctx, wx + 70, wy + 12, 6, '#ffe27a');
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  hills(ctx, wx, ww, wy + 46, night);
  R(ctx, wx, wy + 50, ww, 12, night ? C.grassNight : C.grass);
  coconut(ctx, wx + 18, wy + 54, 34, night, 1);
  coconut(ctx, wx + 58, wy + 54, 26, night, -1);
  ctx.restore();
  outlineRect(ctx, wx - 2, wy - 2, ww + 4, wh + 4, C.woodDeep);
  outlineRect(ctx, wx - 1, wy - 1, ww + 2, wh + 2, C.woodDeep);
  R(ctx, wx + ww / 2 - 1, wy, 2, wh, C.woodDeep);   // middle bar
  R(ctx, wx, wy + 24, ww, 1, C.woodDeep);            // grille
  for (let x = wx + 4; x < wx + ww; x += 8) R(ctx, x, wy + 24, 1, wh - 24, C.woodDeep);
  R(ctx, wx - 6, wy + wh + 2, ww + 12, 4, C.woodLight);          // sill
  R(ctx, wx - 6, wy + wh + 6, ww + 12, 1, C.woodDeep);
  // carved ventilation panel above the window (kerawang)
  for (let x = wx; x < wx + ww; x += 6) { P(ctx, x + 2, 10, C.woodDeep); P(ctx, x + 1, 11, C.woodDeep); P(ctx, x + 3, 11, C.woodDeep); P(ctx, x + 2, 12, C.woodDeep); }
  // door
  R(ctx, 262, 44, 40, 82, C.woodDeep);
  R(ctx, 265, 47, 16, 79, C.woodLight); R(ctx, 283, 47, 16, 79, C.woodLight);
  for (const dx of [265, 283]) { outlineRect(ctx, dx + 3, 52, 10, 26, C.woodDark); outlineRect(ctx, dx + 3, 84, 10, 34, C.woodDark); }
  if (night) R(ctx, 281, 47, 2, 79, '#2a160c');
  P(ctx, 280, 100, C.gold); P(ctx, 284, 100, C.gold);
  // wall shelf
  R(ctx, 10, 80, 90, 3, C.woodDeep); R(ctx, 10, 80, 90, 1, C.woodLight);
  R(ctx, 16, 83, 3, 5, C.woodDeep); R(ctx, 90, 83, 3, 5, C.woodDeep);
  // tikar (mat) under the table
  for (let y = 140; y < 160; y++) for (let x = 88; x < 236; x++)
    P(ctx, x, y, ((x + y) % 6 < 3) ? '#d8b56a' : '#c29a4e');
  outlineRect(ctx, 88, 140, 148, 20, '#a07a34');
  // low table (meja kopi)
  R(ctx, 100, 112, 124, 4, C.woodDeep); R(ctx, 100, 112, 124, 1, C.woodLight);
  R(ctx, 104, 116, 4, 26, C.woodDeep); R(ctx, 216, 116, 4, 26, C.woodDeep);
  R(ctx, 108, 118, 108, 2, C.woodDark);
  // radio shelf/stool by the door
  R(ctx, 232, 120, 24, 3, C.woodDeep); R(ctx, 234, 123, 3, 18, C.woodDeep); R(ctx, 251, 123, 3, 18, C.woodDeep);
  // night: dim the room, warm pool of lamp light
  if (night) {
    ctx.fillStyle = 'rgba(14, 8, 36, 0.55)'; ctx.fillRect(0, 0, W, H);
    for (let r = 70; r > 0; r -= 10) {
      ctx.fillStyle = `rgba(255, 200, 110, ${0.035})`;
      ctx.beginPath(); ctx.ellipse(160, 70, r * 1.6, r, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/* ═══════════════════════════  OBJECTS  ═══════════════════════════ */
const SPRITES = {
  frame(ctx) { // portrait → About
    R(ctx, 0, 0, 22, 26, C.goldDark); R(ctx, 1, 1, 20, 24, C.gold); R(ctx, 3, 3, 16, 20, '#bfe3d8');
    R(ctx, 6, 9, 10, 14, C.navy); R(ctx, 7, 7, 8, 5, C.navy);           // tudung
    R(ctx, 8, 10, 6, 6, C.skin); P(ctx, 9, 12, C.ink); P(ctx, 12, 12, C.ink); P(ctx, 10, 14, '#c0706a'); P(ctx, 11, 14, '#c0706a');
    R(ctx, 5, 19, 12, 4, C.teal);                                         // baju
    P(ctx, 2, 2, '#fff3c4'); P(ctx, 19, 23, C.goldDark);
  },
  clock(ctx) { // punch clock → ALMS
    R(ctx, 0, 0, 18, 24, C.greyDark); R(ctx, 1, 1, 16, 22, '#d9d2c3');
    circle(ctx, 9, 8, 5, C.white); outlineRect(ctx, 4, 3, 11, 11, C.greyDark);
    R(ctx, 9, 5, 1, 4, C.ink); R(ctx, 9, 8, 3, 1, C.red);
    R(ctx, 4, 16, 10, 3, C.ink);                                          // card slot
    R(ctx, 6, 12, 6, 9, C.paper); R(ctx, 7, 14, 4, 1, C.grey); R(ctx, 7, 16, 4, 1, C.grey); R(ctx, 7, 18, 3, 1, C.red);
  },
  clipboard(ctx) { // résumé
    R(ctx, 0, 2, 22, 26, '#6e4428'); R(ctx, 1, 3, 20, 24, '#8a5a34');
    R(ctx, 3, 5, 16, 21, C.paper);
    R(ctx, 7, 0, 8, 4, C.grey); R(ctx, 8, 1, 6, 2, C.greyLight);
    text(ctx, 'CV', 7, 7, C.teal);
    for (let y = 14; y < 25; y += 2) R(ctx, 5, y, y % 4 ? 12 : 9, 1, C.greyLight);
  },
  envelope(ctx) { // contact
    R(ctx, 0, 0, 18, 12, '#d9c79c'); R(ctx, 1, 1, 16, 10, '#f2e6c8');
    for (let i = 0; i < 8; i++) { P(ctx, 1 + i, 1 + Math.floor(i * 0.6), '#c9b07a'); P(ctx, 16 - i, 1 + Math.floor(i * 0.6), '#c9b07a'); }
    R(ctx, 8, 5, 3, 3, C.red); P(ctx, 9, 6, '#e8857a');
  },
  lamp(ctx, night) { // control: lights
    R(ctx, 5, 0, 1, 10, C.greyDark);
    R(ctx, 2, 10, 7, 2, C.goldDark); R(ctx, 1, 12, 9, 7, night ? C.glowSoft : '#e6d9b0'); outlineRect(ctx, 1, 12, 9, 7, C.goldDark);
    R(ctx, 4, 14, 3, 3, night ? C.glow : '#c9b07a'); R(ctx, 2, 19, 7, 2, C.goldDark);
  },
  vr(ctx) { // FYP
    R(ctx, 0, 3, 26, 9, C.black); R(ctx, 1, 4, 24, 7, '#3a3848');
    R(ctx, 3, 5, 8, 5, '#20202a'); R(ctx, 15, 5, 8, 5, '#20202a');
    P(ctx, 4, 6, C.tealLight); P(ctx, 16, 6, C.tealLight);
    R(ctx, 2, 0, 22, 3, '#55536a'); R(ctx, 11, 10, 4, 2, '#20202a');
    R(ctx, 24, 6, 2, 3, C.teal);
  },
  bubbletea(ctx) { // YooYoo
    R(ctx, 6, 0, 1, 6, C.teal); P(ctx, 7, 0, C.teal);
    R(ctx, 1, 5, 9, 2, C.greyLight);
    for (let y = 7; y < 19; y++) { const inset = y > 15 ? 1 : 0; R(ctx, 1 + inset, y, 9 - inset * 2, 1, y < 9 ? '#f6ead8' : '#d7ad80'); }
    for (const [x, y] of [[3, 16], [5, 17], [7, 16], [4, 14], [6, 15]]) P(ctx, x, y, '#3a2418');
    P(ctx, 2, 9, C.white); P(ctx, 2, 10, '#f0d2b0');
  },
  qr(ctx) { // Yeppeo
    R(ctx, 0, 0, 16, 16, C.greyLight); R(ctx, 1, 1, 14, 14, C.white);
    const q = ['111010111', '101001101', '111011111', '000100000', '110111011', '001010100', '111000101', '101011010', '111010111'];
    q.forEach((row, y) => [...row].forEach((b, x) => { if (b === '1') P(ctx, 3 + x, 3 + y, C.ink); }));
    R(ctx, 6, 16, 4, 2, C.greyDark); R(ctx, 3, 18, 10, 2, C.greyDark);
  },
  router(ctx, night) { // Persiskom internship
    R(ctx, 3, 0, 1, 8, C.greyDark); R(ctx, 20, 0, 1, 8, C.greyDark); R(ctx, 12, 2, 1, 6, C.greyDark);
    R(ctx, 0, 8, 24, 8, C.white); outlineRect(ctx, 0, 8, 24, 8, C.grey);
    R(ctx, 1, 14, 22, 2, C.greyLight);
    [C.tealLight, C.tealLight, night ? C.glow : '#9ad', C.tealLight].forEach((c, i) => P(ctx, 4 + i * 3, 11, c));
    P(ctx, 2, 0, C.teal); P(ctx, 19, 0, C.teal);
  },
  gamebox(ctx) { // Haunted Board
    R(ctx, 0, 0, 24, 14, '#2a1d48'); R(ctx, 1, 1, 22, 12, '#3b2a66');
    R(ctx, 9, 3, 6, 7, '#e8e4f8'); R(ctx, 9, 10, 2, 1, '#e8e4f8'); R(ctx, 13, 10, 2, 1, '#e8e4f8');   // ghost
    P(ctx, 10, 5, C.ink); P(ctx, 13, 5, C.ink); R(ctx, 11, 7, 2, 1, C.ink);
    R(ctx, 2, 11, 5, 1, C.red); R(ctx, 17, 2, 5, 1, C.gold);
  },
  padlock(ctx) { // ALMS Secure Web
    R(ctx, 3, 0, 8, 2, C.greyDark); R(ctx, 2, 2, 2, 6, C.greyDark); R(ctx, 10, 2, 2, 6, C.greyDark);
    R(ctx, 0, 7, 14, 10, C.goldDark); R(ctx, 1, 8, 12, 8, C.gold);
    R(ctx, 6, 10, 2, 2, C.ink); R(ctx, 6, 12, 2, 3, C.ink); P(ctx, 2, 9, '#ffe9a0');
  },
  books(ctx) { // all projects
    const cols = [C.teal, C.red, '#4a6fa5', C.gold, '#7a4aa0', C.tealLight];
    cols.forEach((c, i) => { const h = 14 + (i % 3) * 2; R(ctx, i * 4, 18 - h, 4, h, c); R(ctx, i * 4 + 1, 20 - h, 2, 1, C.cream); R(ctx, i * 4, 18 - h, 1, h, 'rgba(0,0,0,0.25)'); });
    R(ctx, 24, 6, 4, 12, '#c8823a'); R(ctx, 25, 8, 2, 1, C.cream);
  },
  tv(ctx) { // film & motion graphics
    R(ctx, 0, 0, 36, 26, C.woodDeep); R(ctx, 1, 1, 34, 24, '#8a5a34');
    R(ctx, 3, 3, 24, 18, '#141220');
    const bars = ['#e8e4f8', '#f6e05e', '#35c4a0', '#3aa0d8', '#c84a9a', '#c8463a'];
    bars.forEach((c, i) => R(ctx, 4 + i * 4, 4, 4, 12, c));
    R(ctx, 4, 16, 22, 4, '#2a2238'); R(ctx, 6, 17, 6, 2, C.white);
    R(ctx, 29, 5, 4, 4, '#2a2238'); R(ctx, 29, 11, 4, 4, '#2a2238'); P(ctx, 31, 6, C.gold);
    R(ctx, 29, 17, 4, 1, C.black); R(ctx, 29, 19, 4, 1, C.black);
    R(ctx, 12, 0, 1, 1, C.black);
  },
  congkak(ctx) { // Congkak game
    R(ctx, 0, 2, 44, 8, C.woodDeep); R(ctx, 1, 1, 42, 8, '#a8743e'); R(ctx, 2, 1, 40, 1, '#c89458');
    R(ctx, 1, 3, 5, 5, '#5a3420'); R(ctx, 38, 3, 5, 5, '#5a3420');          // stores
    for (let i = 0; i < 7; i++) { R(ctx, 8 + i * 4, 2, 3, 3, '#5a3420'); R(ctx, 8 + i * 4, 6, 3, 3, '#5a3420'); P(ctx, 9 + i * 4, 3, C.cream); P(ctx, 9 + i * 4, 7, C.cream); }
    P(ctx, 2, 4, C.cream); P(ctx, 4, 6, C.cream); P(ctx, 40, 5, C.cream);
  },
  basket(ctx) { // Kutip Rambutan game (outside)
    R(ctx, 1, 4, 16, 8, '#b07a3a'); R(ctx, 2, 12, 14, 2, '#8a5a2a');
    for (let x = 2; x < 17; x += 3) R(ctx, x, 5, 1, 7, '#8a5a2a');
    R(ctx, 1, 4, 16, 1, '#d9a85a');
    for (const [x, y] of [[4, 2], [8, 1], [12, 2], [6, 3], [10, 3]]) { R(ctx, x, y, 2, 2, '#c8263a'); P(ctx, x + 2, y, '#e8b13a'); }
  },
  radio(ctx, night, sound) { // control: sound
    R(ctx, 0, 3, 22, 13, '#8a3a2a'); R(ctx, 1, 4, 20, 11, '#b0503a');
    R(ctx, 3, 6, 9, 7, '#3a2418'); for (let y = 6; y < 13; y += 2) R(ctx, 3, y, 9, 1, '#5a3a28');
    circle(ctx, 16, 9, 2, C.cream); P(ctx, 16, 9, C.ink);
    R(ctx, 14, 13, 5, 1, sound ? C.tealLight : '#5a3a28');
    R(ctx, 17, 0, 1, 3, C.greyDark); P(ctx, 18, 0, C.greyDark);
  },
};

/* Object list: position (x, y) and size (w, h) in scene pixels. */
const OBJECTS = [
  { id: 'about', sprite: 'frame', x: 26, y: 26, w: 22, h: 26, label: 'About me' },
  { id: 'alms', sprite: 'clock', x: 62, y: 30, w: 18, h: 24, label: 'ALMS (C++)' },
  { id: 'gamebox', sprite: 'gamebox', x: 12, y: 66, w: 24, h: 14, label: 'Board game' },
  { id: 'secure', sprite: 'padlock', x: 43, y: 63, w: 14, h: 17, label: 'Secure web', below: true },
  { id: 'projects', sprite: 'books', x: 66, y: 60, w: 28, h: 20, label: 'All projects' },
  { id: 'film', sprite: 'tv', x: 22, y: 100, w: 36, h: 26, label: 'Film & motion' },
  { id: 'lamp', sprite: 'lamp', x: 156, y: 0, w: 11, h: 21, label: 'Lampu (lights)', control: 'lights' },
  { id: 'fyp', sprite: 'vr', x: 108, y: 100, w: 26, h: 12, label: 'Final Year Project' },
  { id: 'yooyoo', sprite: 'bubbletea', x: 142, y: 93, w: 11, h: 19, label: 'YooYoo' },
  { id: 'yeppeo', sprite: 'qr', x: 162, y: 92, w: 16, h: 20, label: 'Yeppeo' },
  { id: 'persiskom', sprite: 'router', x: 188, y: 96, w: 24, h: 16, label: 'Internship' },
  { id: 'resume', sprite: 'clipboard', x: 222, y: 34, w: 22, h: 28, label: 'Résumé' },
  { id: 'radio', sprite: 'radio', x: 233, y: 104, w: 22, h: 16, label: 'Radio (sound)', control: 'sound' },
  { id: 'contact', sprite: 'envelope', x: 273, y: 86, w: 18, h: 12, label: 'Contact' },
  { id: 'congkak', sprite: 'congkak', x: 138, y: 147, w: 44, h: 10, label: 'Congkak' },
  { id: 'basket', sprite: 'basket', x: 244, y: 145, w: 18, h: 14, label: 'Kutip rambutan', scene: 'outside' },
];

/* What each object opens. Keep this in sync with your CV. */
const CONTENT = {
  about: {
    kicker: 'About', title: 'Nurul Fatnin Haidah',
    body: 'Computer Science (Interactive Media) student at UTeM, graduating 2027, currently interning as an IT Support Intern at Persiskom. I build software, web systems and VR experiences, and I care about how people actually use what I make.',
    tags: ['CGPA 3.57', "Dean's List ×4", 'Kuala Lumpur'],
    link: { href: 'about.html', text: 'Read my story →' },
  },
  alms: {
    kicker: 'Workshop I · 2024 · Solo', title: 'ALMS — Attendance & Leave System',
    body: 'A desktop system I designed and built on my own in C++ and MySQL: role-based access for Admin, Manager and Employee, clock-in/out, a leave approval workflow, CSV export and analytics.',
    tags: ['C++', 'MySQL', 'RBAC', 'Full SDLC'],
    link: { href: 'project.html#attendance', text: 'Open case study →' },
  },
  secure: {
    kicker: 'IT Security (BITS3423) · Team', title: 'ALMS Secure Web',
    body: 'A security-hardened web rebuild of ALMS. As project leader and backend developer I built the login, dashboard, attendance and leave modules with OWASP-aligned controls, deployed across two isolated Ubuntu VMs.',
    tags: ['PHP', 'MySQL', 'OWASP', 'Project leader'],
    link: { href: 'project.html#almssecure', text: 'Open case study →' },
  },
  gamebox: {
    kicker: 'Game Play module · Group', title: 'Haunted Board',
    body: 'A horror-themed board game designed as a group project: rules, card set and board, play-tested for balance and tension.',
    tags: ['Game design', 'Card design'],
    link: { href: 'project.html#boardgame', text: 'Open case study →' },
  },
  projects: {
    kicker: 'Bookshelf', title: 'Every project',
    body: 'VR, web, desktop systems, AR, 3D animation, film, motion graphics and pixel art — the full shelf, with screenshots and write-ups.',
    tags: ['15 projects'],
    link: { href: 'project.html', text: 'Browse all projects →' },
  },
  film: {
    kicker: 'Workshop II · Motion Graphics', title: 'Film & motion graphics',
    body: 'Lead editor and VFX for the short film Parallel, plus its full merchandise design. In Motion Graphics I was Vice President of the final exhibition, and our work won the Best Technical Award (2026).',
    tags: ['Premiere Pro', 'After Effects', 'Best Technical Award'],
    link: { href: 'project.html#film', text: 'Watch & read more →' },
  },
  fyp: {
    kicker: 'Final Year Project · Completed', title: 'Teleportation vs smooth locomotion in standalone VR',
    body: 'I built a VR navigation prototype in Unity 6.4 for the Meta Quest 3S and ran a 20-person user study. Teleportation caused significantly less simulator sickness, felt more comfortable and was over twice as fast to complete.',
    tags: ['Unity XR', 'C#', 'Meta Quest 3S', 'SPSS', 'User research'],
    link: { href: 'project.html#fyp', text: 'Open case study →' },
    action: { text: 'Play it: Teleport vs Jalan ▶', run: () => GAMES.fyp() },
  },
  congkak: {
    kicker: 'Mini-game · vs the computer', title: 'Main congkak',
    body: 'The kampung sowing game, played against a computer opponent that looks one move ahead. The rules and the AI are plain JavaScript I wrote for this page.',
    tags: ['Game logic', 'Simple AI', 'JavaScript'],
    link: { href: 'project.html#boardgame', text: 'My board game design →' },
    action: { text: 'Main congkak ▶', run: () => GAMES.congkak() },
  },
  basket: {
    kicker: 'Mini-game · 30 seconds', title: 'Kutip rambutan',
    body: 'Musim rambutan! Catch as many as you can and dodge the falling durians. Your best score is saved in this browser.',
    tags: ['Canvas', 'Game loop'],
    link: { href: 'project.html', text: 'See my other games →' },
    action: { text: 'Mula ▶', run: () => GAMES.rambutan() },
  },
  yooyoo: {
    kicker: 'Object-Oriented Programming · 2024', title: 'YooYoo Drinks Ordering',
    body: 'A Java Swing desktop app with a customer side (browse, customise, order, pay, member discounts) and a staff side for managing the menu, backed by MySQL through JDBC.',
    tags: ['Java', 'Swing', 'JDBC', 'MySQL'],
    link: { href: 'project.html#yooyoo', text: 'Open case study →' },
    action: { text: 'Play it: Buat bubble tea ▶', run: () => GAMES.bubbletea() },
  },
  yeppeo: {
    kicker: 'Web Application Development · 2024', title: 'Yeppeo QR Ordering',
    body: 'Scan the QR on the table, browse the menu and order from your phone. A mobile-first restaurant site with a PHP back end and MySQL for orders.',
    tags: ['HTML/CSS', 'JavaScript', 'PHP', 'MySQL'],
    link: { href: 'project.html#web', text: 'Open case study →' },
  },
  persiskom: {
    kicker: 'Sep 2026 – Mar 2027', title: 'IT Support Intern · Persiskom Sdn Bhd',
    body: 'First-level IT support and troubleshooting, plus network and Wi-Fi installation work alongside the engineers. I ran an Ekahau Wi-Fi heatmap survey of the office, set up the company\u2019s Hikvision network, and moved the paper stock card into an Excel inventory tracker.',
    tags: ['IT support', 'Networking', 'Ekahau', 'Hikvision'],
    link: { href: 'about.html', text: 'See my experience →' },
  },
  resume: {
    kicker: 'One page', title: 'My résumé',
    body: 'Everything on one page: education, projects, experience and skills. Available for full-time roles from April 2027.',
    tags: ['PDF'],
    link: { href: 'pdf/NurulFatninHaidah_Resume.pdf', text: 'Open résumé (PDF) ↗', newTab: true },
  },
  contact: {
    kicker: 'Say hello', title: 'Get in touch',
    body: 'The best way to reach me is email. I usually reply within a day.',
    tags: [],
    link: { href: 'mailto:fatninhaidah01@gmail.com', text: 'fatninhaidah01@gmail.com' },
    extra: [
      { href: 'https://www.linkedin.com/in/fatninasrin', text: 'LinkedIn' },
      { href: 'https://github.com/enchantedlucid', text: 'GitHub' },
      { href: 'https://www.behance.net/fatninasrin', text: 'Behance' },
      { href: 'contact.html', text: 'Contact page' },
    ],
  },
};

/* ═══════════════════════════  STATE & RENDERING  ═══════════════════════════ */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
};
const hour = new Date().getHours();
const state = {
  night: store.get('rumah-night') !== null ? store.get('rumah-night') === '1' : (hour >= 19 || hour < 7),
  sound: false,
  inside: false,
};

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const bg = $('#scene-bg');
const objLayer = $('#objects');

function spriteURL(obj) {
  if (obj.img) return obj.img;
  const c = document.createElement('canvas');
  c.width = obj.w; c.height = obj.h;
  SPRITES[obj.sprite](c.getContext('2d'), state.night, state.sound);
  return c.toDataURL();
}

function renderBackground() {
  const ctx = bg.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  (state.inside ? drawInside : drawOutside)(ctx, state.night);
}

function buildObjects() {
  objLayer.innerHTML = '';
  OBJECTS.forEach((o) => {
    const b = document.createElement('button');
    b.className = 'obj' + (o.control ? ' obj-control' : '') + (o.below ? ' label-below' : '');
    b.dataset.id = o.id;
    b.style.left = (o.x / W * 100) + '%';
    b.style.top = (o.y / H * 100) + '%';
    b.style.width = (o.w / W * 100) + '%';
    b.style.height = (o.h / H * 100) + '%';
    b.setAttribute('aria-label', o.label);
    b.innerHTML = `<img alt="" draggable="false"><span class="obj-label">${o.label}</span>`;
    b.addEventListener('click', () => activate(o.id));
    objLayer.appendChild(b);
  });
  refreshSprites();
}
function refreshSprites() {
  objLayer.querySelectorAll('.obj').forEach((b) => {
    const o = OBJECTS.find((x) => x.id === b.dataset.id);
    b.querySelector('img').src = spriteURL(o);
  });
}

function render() {
  document.body.classList.toggle('is-night', state.night);
  document.body.classList.toggle('is-inside', state.inside);
  renderBackground();
  refreshSprites();
  const scene = state.inside ? 'inside' : 'outside';
  objLayer.querySelectorAll('.obj').forEach((b) => { b.hidden = (OBJECTS.find((x) => x.id === b.dataset.id).scene || 'inside') !== scene; });
  if (typeof renderFinds === 'function') renderFinds();
  $('#btn-lights').setAttribute('aria-pressed', String(state.night));
  $('#btn-sound').setAttribute('aria-pressed', String(state.sound));
}

/* ── entering & leaving the house ── */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function enter() {
  if (state.inside) return;
  const go = () => {
    state.inside = true;
    bg.style.transition = 'none';            // jump back to normal size without animating
    stage.classList.remove('zooming');
    render();
    void bg.offsetWidth;
    bg.style.transition = '';
    stage.classList.add('arrived');
    setTimeout(() => stage.classList.remove('arrived'), 400);
    $('#objects .obj')?.focus({ preventScroll: true });
  };
  if (reduceMotion) return go();
  stage.classList.add('zooming');
  setTimeout(go, 650);
}
function leave() { closeCard(); state.inside = false; render(); $('#btn-enter').focus({ preventScroll: true }); }

/* ── object card ── */
const card = $('#card');
let lastFocus = null;
function activate(id) {
  const o = OBJECTS.find((x) => x.id === id);
  if (o && o.control === 'lights') return toggleLights();
  if (o && o.control === 'sound') return toggleSound();
  openCard(id);
}
function openCard(id) {
  const d = CONTENT[id];
  if (!d) return;
  lastFocus = document.activeElement;
  $('#card-kicker').textContent = d.kicker;
  $('#card-title').textContent = d.title;
  $('#card-body').textContent = d.body;
  $('#card-tags').innerHTML = d.tags.map((t) => `<li>${t}</li>`).join('');
  const a = $('#card-link');
  a.href = d.link.href; a.textContent = d.link.text;
  if (d.link.newTab) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
  $('#card-extra').innerHTML = (d.extra || []).map((e) =>
    `<a href="${e.href}"${e.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${e.text}</a>`).join('');
  const act = $('#card-action');
  act.hidden = !d.action;
  if (d.action) { act.textContent = d.action.text; act.onclick = d.action.run; }
  a.onclick = d.link.close ? (ev) => { ev.preventDefault(); closeCard(); } : null;
  card.hidden = false;
  requestAnimationFrame(() => card.classList.add('open'));
  $('#card-close').focus({ preventScroll: true });
  chirp(880, 0.05);
}
function closeCard() {
  if (card.hidden) return;
  card.classList.remove('open');
  setTimeout(() => { card.hidden = true; }, 180);
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}

/* ── controls ── */
function toggleLights() { state.night = !state.night; store.set('rumah-night', state.night ? '1' : '0'); render(); updateAmbience(); }
function toggleLabels() {
  const on = !document.body.classList.contains('show-labels');
  document.body.classList.toggle('show-labels', on);
  $('#btn-labels').setAttribute('aria-pressed', String(on));
}

/* ── sound: synthesised kampung ambience (off until the visitor turns the radio on) ── */
let audio = null, ambienceTimer = null;
function ensureAudio() {
  if (!audio) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; audio = new AC(); }
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function chirp(freq, dur, vol = 0.04, slide = 1.4) {
  if (!state.sound || !audio) return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
}
function bird() { const f = 2200 + Math.random() * 1400; [0, 0.11, 0.22].forEach((d) => setTimeout(() => chirp(f, 0.08, 0.03, 1.5), d * 1000)); }
function cricket() { for (let i = 0; i < 6; i++) setTimeout(() => chirp(4300, 0.025, 0.015, 1.02), i * 45); }
function updateAmbience() {
  clearInterval(ambienceTimer);
  if (!state.sound) return;
  ambienceTimer = setInterval(() => { if (state.night) cricket(); else if (Math.random() < 0.45) bird(); }, state.night ? 700 : 1600);
}
function toggleSound() {
  state.sound = !state.sound;
  if (state.sound && !ensureAudio()) state.sound = false;
  render(); updateAmbience();
  if (state.sound) chirp(660, 0.12, 0.05, 1.5);
}

/* ── list view (below the scene) ── */
function buildList() {
  const list = $('#house-list');
  const order = ['fyp', 'persiskom', 'alms', 'secure', 'yooyoo', 'yeppeo', 'film', 'gamebox', 'congkak', 'basket', 'projects', 'about', 'resume', 'contact'];
  list.innerHTML = order.map((id) => {
    const d = CONTENT[id];
    return `<li><button class="list-item" data-id="${id}"><span class="li-kicker">${d.kicker}</span><span class="li-title">${d.title}</span></button></li>`;
  }).join('');
  list.querySelectorAll('.list-item').forEach((b) => b.addEventListener('click', () => openCard(b.dataset.id)));
}

/* ── wire up ── */
$('#btn-enter').addEventListener('click', enter);
$('#btn-leave').addEventListener('click', leave);
$('#btn-lights').addEventListener('click', toggleLights);
$('#btn-sound').addEventListener('click', toggleSound);
$('#btn-labels').addEventListener('click', toggleLabels);
$('#card-close').addEventListener('click', closeCard);
$('#card-scrim').addEventListener('click', closeCard);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!document.getElementById('game').hidden) return;   // the game handles its own Escape
    if (!card.hidden) closeCard(); else if (state.inside) leave();
  }
});
// clicking the door on the cover also enters
$('#door-hotspot').addEventListener('click', enter);

buildObjects();
buildList();
render();
