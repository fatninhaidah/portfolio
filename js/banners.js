/* ─────────────────────────────────────────────────────────────
   Pixel banner scenes for the Projects page "places"
   (needs pixel.js). Each <canvas class="banner" data-scene="…">
   is 320 × 96 and gets one of the scenes below.
   ───────────────────────────────────────────────────────────── */

const BW = 320, BH = 96;

function ground(ctx, y, night) {
  R(ctx, 0, y, BW, BH - y, night ? C.grassNight : C.grass);
  const rnd = seeded(y);
  for (let i = 0; i < 120; i++) P(ctx, Math.floor(rnd() * BW), y + Math.floor(rnd() * (BH - y)), night ? C.grassNightDark : C.grassDark);
}

const SCENES = {
  // Software & web: a zinc-roofed workshop with a glowing monitor inside
  bengkel(ctx) {
    sky(ctx, 0, 0, BW, 70, false);
    circle(ctx, 40, 18, 8, '#ffe27a');
    hills(ctx, 0, BW, 66, false);
    ground(ctx, 74, false);
    coconut(ctx, 290, 78, 54, false, -1);
    coconut(ctx, 20, 78, 40, false, 1);
    // shed
    for (let x = 96; x < 226; x++) R(ctx, x, 36, 1, 40, x % 6 ? C.wood : C.plank);
    for (let i = 0; i < 16; i++) R(ctx, 88 + i * 9, 26 + Math.round(i * 0), 9, 12, i % 2 ? '#9aa0a8' : '#b8bcc4');   // zinc roof
    R(ctx, 86, 36, 148, 3, '#6e7480');
    for (let x = 88; x < 232; x += 3) P(ctx, x, 30, '#8a909a');
    // open doorway with a desk and monitor
    R(ctx, 120, 44, 54, 32, '#2a1a12');
    R(ctx, 124, 64, 46, 3, C.woodLight); R(ctx, 126, 67, 3, 9, C.woodDeep); R(ctx, 165, 67, 3, 9, C.woodDeep);
    R(ctx, 136, 46, 22, 16, C.greyDark); R(ctx, 138, 48, 18, 12, '#0e2a26');
    for (let y = 50; y < 58; y += 2) R(ctx, 140, y, 4 + ((y * 7) % 9), 1, C.tealLight);
    R(ctx, 145, 62, 4, 2, C.greyDark);
    // window with a router on the sill
    R(ctx, 190, 46, 22, 16, '#3a2a20'); outlineRect(ctx, 189, 45, 24, 18, C.woodDeep);
    R(ctx, 193, 41, 14, 4, C.white); R(ctx, 195, 37, 1, 4, C.greyDark); R(ctx, 204, 37, 1, 4, C.greyDark);
    P(ctx, 197, 43, C.tealLight); P(ctx, 200, 43, C.tealLight);
    // sign board
    R(ctx, 100, 42, 16, 10, C.woodDeep); R(ctx, 101, 43, 14, 8, '#e8c89a');
    for (let x = 103; x < 113; x += 3) R(ctx, x, 46, 2, 2, C.woodDeep);
    // toolbox
    R(ctx, 232, 68, 16, 8, C.red); R(ctx, 237, 65, 6, 3, C.greyDark);
  },
  // VR & 3D: a night lab, a portal and a glowing VR grid on the ground
  makmal(ctx) {
    sky(ctx, 0, 0, BW, 70, true);
    circle(ctx, 280, 16, 7, '#f3ecc8'); circle(ctx, 283, 14, 6, C.skyNight[0]);
    hills(ctx, 0, BW, 62, true);
    R(ctx, 0, 66, BW, 30, '#120b2a');
    // perspective grid
    for (let i = -16; i <= 16; i++) for (let y = 66; y < BH; y++) {
      const x = Math.round(160 + i * 4 * (1 + (y - 66) / 5)); if (x >= 0 && x < BW) P(ctx, x, y, '#1f6e60');
    }
    for (const y of [68, 71, 75, 80, 86, 93]) R(ctx, 0, y, BW, 1, '#1f6e60');
    // portal
    for (let a = 0; a < 6.283; a += 0.05) {
      P(ctx, Math.round(64 + Math.cos(a) * 14), Math.round(48 + Math.sin(a) * 18), '#b06ae0');
      P(ctx, Math.round(64 + Math.cos(a) * 11), Math.round(48 + Math.sin(a) * 15), '#7a3ab8');
    }
    circle(ctx, 64, 48, 8, '#3a1a6a'); circle(ctx, 64, 48, 4, '#5a2a9a');
    // lab building
    R(ctx, 170, 30, 80, 38, '#2a2450'); R(ctx, 170, 26, 80, 4, '#3a3470');
    for (const wx of [178, 198, 218, 236]) { R(ctx, wx, 38, 10, 10, C.glow); R(ctx, wx + 1, 39, 8, 8, C.glowSoft); }
    R(ctx, 200, 54, 16, 14, '#1a1435'); R(ctx, 206, 54, 1, 14, C.tealLight);
    // giant VR headset sign on the roof
    R(ctx, 186, 12, 40, 12, C.black); R(ctx, 188, 14, 36, 8, '#3a3848');
    R(ctx, 191, 15, 12, 6, '#0e2a26'); R(ctx, 209, 15, 12, 6, '#0e2a26');
    P(ctx, 193, 16, C.tealLight); P(ctx, 211, 16, C.tealLight); R(ctx, 204, 24, 4, 2, C.greyDark);
  },
  // Games: a padang with a wau kite, goalposts, a congkak board on a mat
  padang(ctx) {
    sky(ctx, 0, 0, BW, 60, false);
    circle(ctx, 290, 14, 7, '#ffe27a');
    hills(ctx, 0, BW, 56, false);
    ground(ctx, 62, false);
    // wau kite with string
    for (let y = 0; y < 13; y++) { const half = y < 5 ? y : Math.max(0, 12 - y); for (let x = -half; x <= half; x++) P(ctx, 70 + x, 8 + y, (x + y) % 2 ? C.red : '#f6e05e'); }
    R(ctx, 58, 11, 24, 1, C.red);
    for (let i = 0; i < 40; i++) P(ctx, 70 + Math.round(i * 0.9), 21 + i, 'rgba(40,30,30,0.55)');
    // goalposts
    R(ctx, 220, 46, 2, 26, C.white); R(ctx, 262, 46, 2, 26, C.white); R(ctx, 220, 46, 44, 2, C.white);
    for (let x = 224; x < 262; x += 4) R(ctx, x, 48, 1, 24, 'rgba(255,255,255,0.35)');
    circle(ctx, 200, 80, 3, C.white); P(ctx, 199, 79, C.ink); P(ctx, 201, 81, C.ink);
    // tikar with a congkak board
    for (let y = 72; y < 88; y++) for (let x = 100; x < 168; x++) P(ctx, x, y, ((x + y) % 6 < 3) ? '#d8b56a' : '#c29a4e');
    R(ctx, 110, 76, 48, 8, C.woodDeep); R(ctx, 111, 75, 46, 8, '#a8743e');
    for (let i = 0; i < 7; i++) { R(ctx, 120 + i * 4, 76, 3, 2, '#5a3420'); R(ctx, 120 + i * 4, 80, 3, 2, '#5a3420'); }
    R(ctx, 112, 77, 5, 4, '#5a3420'); R(ctx, 151, 77, 5, 4, '#5a3420');
    coconut(ctx, 26, 74, 50, false, 1);
  },
  // Film & creative: a stage with curtains, a spotlight and a clapperboard
  panggung(ctx) {
    R(ctx, 0, 0, BW, BH, '#140c26');
    const rnd = seeded(4);
    for (let i = 0; i < 40; i++) P(ctx, Math.floor(rnd() * BW), Math.floor(rnd() * 20), '#b9b4e0');
    // proscenium + curtains
    R(ctx, 60, 6, 200, 6, C.gold); R(ctx, 60, 6, 200, 1, '#ffe9a0');
    for (let x = 60; x < 100; x++) R(ctx, x, 12, 1, 64 - Math.max(0, x - 88) * 2, (x % 4 < 2) ? '#9a1e2e' : '#7a1424');
    for (let x = 220; x < 260; x++) R(ctx, x, 12, 1, 64 - Math.max(0, 232 - x) * 2, (x % 4 < 2) ? '#9a1e2e' : '#7a1424');
    for (let x = 60; x < 260; x++) R(ctx, x, 12, 1, 5 + (x % 8 < 4 ? 1 : 0), '#8a1a2a');
    // screen showing colour bars
    R(ctx, 120, 24, 80, 36, '#0a0814');
    ['#e8e4f8', '#f6e05e', '#35c4a0', '#3aa0d8', '#c84a9a', '#c8463a', '#e8e4f8', '#f6e05e'].forEach((c, i) => R(ctx, 124 + i * 9, 28, 9, 22, c));
    R(ctx, 124, 50, 72, 6, '#2a2238');
    // spotlight cone
    ctx.fillStyle = 'rgba(255,230,150,0.14)';
    ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(44, 0); ctx.lineTo(190, 92); ctx.lineTo(120, 92); ctx.fill();
    // stage floor
    R(ctx, 40, 76, 240, 4, C.woodLight); R(ctx, 40, 80, 240, 16, C.woodDeep);
    for (let x = 44; x < 280; x += 12) R(ctx, x, 80, 1, 16, '#4a2a18');
    // clapperboard
    R(ctx, 150, 64, 20, 12, C.black); R(ctx, 150, 60, 20, 4, C.white);
    for (let x = 151; x < 170; x += 4) R(ctx, x, 60, 2, 4, C.black);
    R(ctx, 153, 67, 10, 1, C.white); R(ctx, 153, 70, 7, 1, C.white);
  },
};

document.querySelectorAll('canvas.banner').forEach((cv) => {
  const draw = SCENES[cv.dataset.scene];
  if (draw) draw(cv.getContext('2d'));
});
document.querySelectorAll('canvas.avatar').forEach((cv) => drawAvatar(cv.getContext('2d')));
