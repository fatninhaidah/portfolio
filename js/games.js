/* ─────────────────────────────────────────────────────────────
   Games for the rumah home page (loaded after home.js)
   1. Teleport vs Jalan — a 1-minute version of the FYP study
   2. Cari Barang — five small things hidden around the house
   ───────────────────────────────────────────────────────────── */

const GAMES = {};

/* ═══════════════════════  CARI BARANG (hidden-object hunt)  ═══════════════════════ */
const FINDS = [
  { id: 'kite', scene: 'outside', x: 212, y: 38, w: 9, h: 14, name: 'a kite (wau)' },
  { id: 'cat', scene: 'outside', x: 195, y: 135, w: 12, h: 8, name: 'a sleeping cat' },
  { id: 'rambutan', scene: 'outside', x: 276, y: 141, w: 6, h: 6, name: 'a rambutan' },
  { id: 'key', scene: 'inside', x: 64, y: 150, w: 8, h: 5, name: 'a lost key' },
  { id: 'cicak', scene: 'inside', x: 305, y: 22, w: 9, h: 6, name: 'a cicak on the wall' },
];
const FIND_SPRITES = {
  kite(ctx) {
    const c1 = '#c8463a', c2 = '#f6e05e';
    for (let y = 0; y < 9; y++) { const half = y < 4 ? y : 8 - y; for (let x = -half; x <= half; x++) P(ctx, 4 + x, y, (x + y) % 2 ? c1 : c2); }
    P(ctx, 4, 9, C.ink); P(ctx, 5, 10, C.ink); P(ctx, 4, 11, C.red); P(ctx, 3, 12, C.ink); P(ctx, 4, 13, C.red);
  },
  cat(ctx) {
    const o = '#e08a3a', d = '#b8642a';
    R(ctx, 1, 3, 9, 5, o); R(ctx, 2, 2, 7, 1, o); R(ctx, 8, 1, 3, 4, o);
    P(ctx, 8, 0, o); P(ctx, 10, 0, o); P(ctx, 9, 2, C.ink); R(ctx, 3, 4, 1, 3, d); R(ctx, 5, 4, 1, 3, d);
    R(ctx, 0, 6, 3, 1, d); P(ctx, 0, 5, d);
  },
  rambutan(ctx) {
    circle(ctx, 3, 3, 2, '#c8263a');
    for (const [x, y] of [[0, 1], [5, 1], [0, 4], [5, 4], [2, 0], [3, 5], [1, 5], [4, 0]]) P(ctx, x, y, '#e8b13a');
    P(ctx, 2, 2, '#ff6a7a');
  },
  key(ctx) {
    R(ctx, 0, 1, 3, 3, C.gold); P(ctx, 1, 2, C.floor); R(ctx, 3, 2, 5, 1, C.gold); P(ctx, 6, 3, C.gold); P(ctx, 7, 3, C.gold);
  },
  cicak(ctx) {
    const g = '#d9cfb0';
    R(ctx, 2, 2, 5, 2, g); P(ctx, 7, 2, g); P(ctx, 8, 3, g); P(ctx, 1, 3, g); P(ctx, 0, 4, g);
    P(ctx, 3, 1, g); P(ctx, 6, 1, g); P(ctx, 3, 4, g); P(ctx, 6, 4, g); P(ctx, 2, 0, g); P(ctx, 7, 5, g); P(ctx, 7, 2, C.ink);
  },
};

const hunt = {
  found: new Set((() => { try { return JSON.parse(localStorage.getItem('rumah-found') || '[]'); } catch (e) { return []; } })()),
  save() { try { localStorage.setItem('rumah-found', JSON.stringify([...this.found])); } catch (e) { /* ignore */ } },
};

function buildFinds() {
  const layer = document.getElementById('finds');
  layer.innerHTML = '';
  FINDS.forEach((f) => {
    const b = document.createElement('button');
    b.className = 'find';
    b.dataset.id = f.id;
    b.dataset.scene = f.scene;
    b.style.left = (f.x / W * 100) + '%';
    b.style.top = (f.y / H * 100) + '%';
    b.style.width = (f.w / W * 100) + '%';
    b.style.height = (f.h / H * 100) + '%';
    b.setAttribute('aria-label', 'Hidden: ' + f.name);
    const c = document.createElement('canvas');
    c.width = f.w; c.height = f.h;
    FIND_SPRITES[f.id](c.getContext('2d'));
    b.innerHTML = `<img alt="" draggable="false" src="${c.toDataURL()}">`;
    b.addEventListener('click', () => findItem(f.id, b));
    layer.appendChild(b);
  });
  renderFinds();
}
function renderFinds() {
  const scene = state.inside ? 'inside' : 'outside';
  document.querySelectorAll('.find').forEach((b) => {
    b.hidden = b.dataset.scene !== scene || hunt.found.has(b.dataset.id);
  });
  const n = hunt.found.size;
  document.querySelector('#btn-hunt .ctl-text').textContent = `Cari barang ${n}/${FINDS.length}`;
  document.getElementById('btn-hunt').classList.toggle('done', n === FINDS.length);
}
function findItem(id, el) {
  if (hunt.found.has(id)) return;
  hunt.found.add(id); hunt.save();
  const f = FINDS.find((x) => x.id === id);
  el.classList.add('popped');
  setTimeout(renderFinds, 450);
  chirp(1320, 0.09, 0.05, 1.3);
  if (hunt.found.size === FINDS.length) {
    setTimeout(() => openHuntCard(true), 700);
    toast('Semua jumpa! You found everything');
  } else {
    toast(`Jumpa ${f.name}! ${hunt.found.size}/${FINDS.length}`);
  }
}
function openHuntCard(complete) {
  const left = FINDS.filter((f) => !hunt.found.has(f.id));
  CONTENT.hunt = complete || !left.length ? {
    kicker: 'Cari barang · 5/5', title: 'Semua jumpa! You found everything',
    body: 'Thanks for looking around properly — that\u2019s exactly how I test my own work. As a reward, here\u2019s the pixel art behind this house: I draw sprites like these in a mobile pixel editor in my spare time.',
    tags: ['Pixel art', 'Attention to detail'],
    link: { href: 'project.html#art', text: 'See my pixel art →' },
    action: { text: 'Hide them again', run: () => { hunt.found.clear(); hunt.save(); renderFinds(); closeCard(); toast('Everything is hidden again'); } },
  } : {
    kicker: `Cari barang · ${hunt.found.size}/${FINDS.length}`, title: 'Find five things',
    body: 'Five small things are hidden around the house, inside and out. Click them when you spot them.',
    tags: FINDS.map((f) => (hunt.found.has(f.id) ? '✓ ' : '') + f.name),
    link: { href: '#stage', text: 'Start looking →', close: true },
  };
  openCard('hunt');
}

/* ── toast ── */
let toastTimer = null;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove('show'); setTimeout(() => { t.hidden = true; }, 250); }, 2200);
}

/* ═══════════════════════  TELEPORT vs JALAN (FYP mini-game)  ═══════════════════════ */
const GW = 200, GH = 120;                  // game canvas in game pixels
const WALK_SPEED = 42;                     // px per second (fixed, like the study's 2.0 m/s)
const TELE_RANGE = 62;                     // how far one teleport can reach
const PICKS = [[30, 22], [170, 30], [160, 98], [42, 92]];   // same layout both rounds
const START = [100, 62];

const game = {
  el: null, cv: null, ctx: null, raf: 0, mode: null, phase: 'intro',
  x: 0, y: 0, left: [], t0: 0, times: {}, pointer: null, keys: new Set(),
  aim: null, flash: 0, last: 0,
};

function drawYard(ctx) {
  R(ctx, 0, 0, GW, GH, C.grass);
  const rnd = seeded(5);
  for (let i = 0; i < 260; i++) P(ctx, Math.floor(rnd() * GW), Math.floor(rnd() * GH), C.grassDark);
  for (let y = 0; y < GH; y++) R(ctx, 90 + Math.round(4 * Math.sin(y / 14)), y, 20, 1, '#d9c08a');
  // house edge, stilts and tempayan at the top
  R(ctx, 0, 0, GW, 8, C.woodDeep); for (let x = 6; x < GW; x += 24) R(ctx, x, 8, 4, 4, C.woodDark);
  R(ctx, 176, 108, 9, 9, '#8a5a4a'); R(ctx, 177, 107, 7, 2, '#a06c5a');
  for (const [tx, ty] of [[12, 56], [188, 68], [70, 112]]) { circle(ctx, tx, ty, 6, C.leafDark); circle(ctx, tx - 1, ty - 1, 4, C.leaf); P(ctx, tx, ty, C.trunk); }
}
function drawPlayer(ctx, x, y, alpha = 1) {
  ctx.globalAlpha = alpha;
  const px = Math.round(x) - 4, py = Math.round(y) - 5;
  R(ctx, px + 1, py + 8, 6, 2, 'rgba(0,0,0,0.25)');
  R(ctx, px + 1, py, 6, 4, C.navy); R(ctx, px, py + 1, 8, 4, C.navy);       // tudung from above
  R(ctx, px + 2, py + 3, 4, 2, C.skin);
  R(ctx, px + 1, py + 5, 6, 4, C.teal); P(ctx, px + 2, py + 2, '#4a5090');
  ctx.globalAlpha = 1;
}
function drawPick(ctx, x, y, tick) {
  const bob = Math.round(Math.sin(tick / 200 + x) * 1);
  circle(ctx, x, y + bob, 2, '#c8263a');
  for (const [dx, dy] of [[-3, -1], [3, -1], [-3, 2], [3, 2], [0, -3], [0, 3]]) P(ctx, x + dx, y + bob + dy, '#e8b13a');
}

function gameFrame(now) {
  const ctx = game.ctx;
  const dt = Math.min(0.05, (now - (game.last || now)) / 1000);
  game.last = now;
  drawYard(ctx);
  if (game.phase === 'play') {
    if (game.mode === 'walk') stepWalk(dt);
    // collect
    game.left = game.left.filter(([px, py]) => {
      const hit = Math.hypot(px - game.x, py - game.y) < 8;
      if (hit) chirp(1100, 0.07, 0.04, 1.3);
      return !hit;
    });
    if (!game.left.length) endRound();
    else document.getElementById('g-timer').textContent = ((now - game.t0) / 1000).toFixed(1) + 's';
  }
  game.left.forEach(([x, y]) => drawPick(ctx, x, y, now));
  if (game.mode === 'tele' && game.phase === 'play') {
    // teleport range ring + aim marker
    ctx.fillStyle = 'rgba(53,196,160,0.9)';
    for (let a = 0; a < Math.PI * 2; a += 0.09) P(ctx, Math.round(game.x + Math.cos(a) * TELE_RANGE), Math.round(game.y + Math.sin(a) * TELE_RANGE), C.tealLight);
    if (game.aim) { const [ax, ay] = clampAim(game.aim[0], game.aim[1]); outlineRect(ctx, Math.round(ax) - 3, Math.round(ay) - 3, 7, 7, C.glow); }
  }
  drawPlayer(ctx, game.x, game.y, game.flash > 0 ? 0.4 : 1);
  if (game.flash > 0) game.flash -= dt;
  game.raf = requestAnimationFrame(gameFrame);
}

function stepWalk(dt) {
  let dx = 0, dy = 0;
  const k = game.keys;
  if (k.has('ArrowLeft') || k.has('a')) dx -= 1;
  if (k.has('ArrowRight') || k.has('d')) dx += 1;
  if (k.has('ArrowUp') || k.has('w')) dy -= 1;
  if (k.has('ArrowDown') || k.has('s')) dy += 1;
  if (!dx && !dy && game.pointer) { dx = game.pointer[0] - game.x; dy = game.pointer[1] - game.y; if (Math.hypot(dx, dy) < 2) dx = dy = 0; }
  const len = Math.hypot(dx, dy);
  if (!len) return;
  game.x = Math.max(4, Math.min(GW - 4, game.x + dx / len * WALK_SPEED * dt));
  game.y = Math.max(12, Math.min(GH - 4, game.y + dy / len * WALK_SPEED * dt));
}
function clampAim(x, y) {
  const dx = x - game.x, dy = y - game.y, d = Math.hypot(dx, dy);
  const s = d > TELE_RANGE ? TELE_RANGE / d : 1;
  return [Math.max(4, Math.min(GW - 4, game.x + dx * s)), Math.max(12, Math.min(GH - 4, game.y + dy * s))];
}
function teleport(x, y) {
  [game.x, game.y] = clampAim(x, y);
  game.flash = 0.12;
  chirp(520, 0.08, 0.04, 2.2);
}

function toGame(e) {
  const r = game.cv.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * GW, (e.clientY - r.top) / r.height * GH];
}
function onPointerDown(e) {
  if (shell.current !== 'fyp' || game.phase !== 'play') return;
  e.preventDefault();
  game.cv.setPointerCapture?.(e.pointerId);
  if (game.mode === 'walk') game.pointer = toGame(e);
  else game.aim = toGame(e);
}
function onPointerMove(e) {
  if (game.phase !== 'play') return;
  if (game.mode === 'walk' && game.pointer) game.pointer = toGame(e);
  if (game.mode === 'tele') game.aim = toGame(e);
}
function onPointerUp(e) {
  if (game.phase !== 'play') return;
  if (game.mode === 'walk') game.pointer = null;
  else { const [x, y] = toGame(e); teleport(x, y); }
}
function onKey(e) {
  if (!game.el || game.el.hidden) return;
  if (e.key === 'Escape') { closeGame(); return; }
  if (shell.current !== 'fyp' || game.phase !== 'play') return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (game.mode === 'walk' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(key)) {
    e.preventDefault();
    if (e.type === 'keydown') game.keys.add(key); else game.keys.delete(key);
  }
  if (game.mode === 'tele' && e.type === 'keydown') {
    const step = 8, aim = game.aim || [game.x, game.y];
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[key]) { e.preventDefault(); game.aim = clampAim(aim[0] + moves[key][0], aim[1] + moves[key][1]); }
    if (key === 'Enter' || key === ' ') { e.preventDefault(); teleport(...aim); game.aim = null; }
  }
}

function showPanel(html) {
  const p = document.getElementById('g-panel');
  p.innerHTML = html; p.hidden = false;
  p.querySelector('button')?.focus({ preventScroll: true });
}
function startRound(mode) {
  game.mode = mode; game.phase = 'play';
  [game.x, game.y] = START;
  game.left = PICKS.map((p) => p.slice());
  game.pointer = null; game.aim = null; game.keys.clear();
  game.t0 = performance.now();
  document.getElementById('g-panel').hidden = true;
  document.getElementById('g-round').textContent = mode === 'walk' ? 'Round 1 · Jalan (smooth walking)' : 'Round 2 · Teleport';
  document.getElementById('g-help').textContent = mode === 'walk'
    ? 'Hold the mouse or your finger where you want to go, or use the arrow keys.'
    : 'Click inside the ring to jump there. Keyboard: arrows to aim, Enter to jump.';
  game.cv.focus({ preventScroll: true });
}
function endRound() {
  game.times[game.mode] = (performance.now() - game.t0) / 1000;
  game.phase = 'between';
  chirp(880, 0.15, 0.05, 1.5);
  if (game.mode === 'walk') {
    showPanel(`<p class="g-kicker">Round 1 done · ${game.times.walk.toFixed(1)}s</p>
      <h3>Now try teleporting</h3>
      <p>Same four rambutans, same yard. This time you jump instead of walking, but only as far as the ring reaches.</p>
      <button class="g-btn" data-act="tele">Start round 2 →</button>`);
  } else {
    const w = game.times.walk, t = game.times.tele, max = Math.max(w, t);
    const ratio = w / t;
    document.getElementById('g-round').textContent = 'Results';
    document.getElementById('g-help').textContent = 'Thanks for playing!';
    showPanel(`<p class="g-kicker">Your results</p>
      <h3>${ratio >= 1.05 ? `Teleport was ${ratio.toFixed(1)}× faster for you` : ratio <= 0.95 ? 'Walking was faster for you!' : 'Almost a tie'}</h3>
      <div class="g-bars">
        <div class="g-row"><span>Jalan</span><i style="width:${(w / max * 100).toFixed(0)}%"></i><b>${w.toFixed(1)}s</b></div>
        <div class="g-row tele"><span>Teleport</span><i style="width:${(t / max * 100).toFixed(0)}%"></i><b>${t.toFixed(1)}s</b></div>
      </div>
      <p>In my Final Year Project, 20 people did the same comparison in real VR on a Meta Quest 3S. Teleporting was over twice as fast, felt more comfortable, and caused significantly less simulator sickness.</p>
      <p class="g-q">Which one felt more comfortable to you?</p>
      <div class="g-choices"><button class="g-btn ghost" data-act="feel-walk">Jalan</button><button class="g-btn ghost" data-act="feel-tele">Teleport</button></div>
      <p class="g-reply" id="g-reply" hidden></p>
      <div class="g-end"><a class="g-btn" href="project.html#fyp">Read the full study →</a><button class="g-btn ghost" data-act="again">Play again</button></div>`);
  }
}
function introPanel() {
  game.phase = 'intro'; game.times = {}; game.mode = null;
  [game.x, game.y] = START; game.left = PICKS.map((p) => p.slice());
  document.getElementById('g-round').textContent = 'Teleport vs Jalan';
  document.getElementById('g-timer').textContent = '';
  document.getElementById('g-help').textContent = 'A one-minute version of my Final Year Project.';
  showPanel(`<p class="g-kicker">Mini-game · about 1 minute</p>
    <h3>Collect four rambutans, twice</h3>
    <p>First you walk smoothly, then you teleport. The game times both rounds and compares them, just like my VR study did.</p>
    <button class="g-btn" data-act="walk">Start round 1 →</button>`);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#g-panel [data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'walk' || act === 'tele') startRound(act);
  if (act === 'again') introPanel();
  if (act === 'feel-walk' || act === 'feel-tele') {
    const r = document.getElementById('g-reply');
    r.hidden = false;
    r.textContent = act === 'feel-tele'
      ? 'Same as most of my participants: teleport scored higher on comfort.'
      : 'Interesting! Some participants preferred walking too: it can feel more natural, even though it caused more sickness on average.';
    b.parentElement.querySelectorAll('button').forEach((x) => { x.disabled = true; });
  }
});

let gameLastFocus = null;
/* Shared game window: every game opens in the same pixel-framed dialog.
   opts.canvas: show the canvas (true) or the HTML area #g-dom (false). */
const shell = { current: null, onClose: null };
function openShell(name, opts = {}) {
  closeCard();
  game.el = document.getElementById('game');
  if (game.el.hidden) gameLastFocus = document.activeElement;
  if (shell.onClose) { const f = shell.onClose; shell.onClose = null; f(); }
  cancelAnimationFrame(game.raf);
  game.phase = name === 'fyp' ? 'intro' : 'other';
  shell.current = name;
  shell.onClose = opts.onClose || null;
  document.getElementById('g-canvas').hidden = opts.canvas === false;
  document.getElementById('g-dom').hidden = opts.canvas !== false;
  document.getElementById('g-dom').innerHTML = '';
  document.getElementById('g-panel').hidden = true;
  document.getElementById('g-round').textContent = opts.title || '';
  document.getElementById('g-timer').textContent = '';
  document.getElementById('g-help').textContent = opts.help || '';
  game.el.hidden = false;
  requestAnimationFrame(() => game.el.classList.add('open'));
}
GAMES.fyp = function openGame() {
  openShell('fyp');
  game.cv = document.getElementById('g-canvas');
  game.ctx = game.cv.getContext('2d');
  introPanel();
  game.last = 0;
  game.raf = requestAnimationFrame(gameFrame);
};
function closeGame() {
  if (!game.el || game.el.hidden) return;
  cancelAnimationFrame(game.raf);
  game.phase = 'closed';
  if (shell.onClose) { const f = shell.onClose; shell.onClose = null; f(); }
  shell.current = null;
  game.el.classList.remove('open');
  setTimeout(() => { game.el.hidden = true; }, 180);
  if (gameLastFocus) gameLastFocus.focus({ preventScroll: true });
}

/* ── wire up ── */
(function initGames() {
  const cv = document.getElementById('g-canvas');
  cv.addEventListener('pointerdown', onPointerDown);
  cv.addEventListener('pointermove', onPointerMove);
  cv.addEventListener('pointerup', onPointerUp);
  cv.addEventListener('pointercancel', () => { game.pointer = null; });
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKey);
  document.getElementById('g-close').addEventListener('click', closeGame);
  document.getElementById('g-scrim').addEventListener('click', closeGame);
  document.getElementById('btn-hunt').addEventListener('click', () => openHuntCard(false));
  buildFinds();
})();
