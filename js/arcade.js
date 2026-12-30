/* ─────────────────────────────────────────────────────────────
   More games (loaded after games.js)
   3. Congkak — the traditional sowing game, against the computer
   4. Kutip Rambutan — catch rambutans, dodge the durians
   5. Buat Bubble Tea — make five drinks to order
   ───────────────────────────────────────────────────────────── */

const best = {
  get(k) { try { return Number(localStorage.getItem('rumah-best-' + k)) || 0; } catch (e) { return 0; } },
  set(k, v) { try { localStorage.setItem('rumah-best-' + k, String(v)); } catch (e) { /* ignore */ } },
};
const gdom = () => document.getElementById('g-dom');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ═══════════════════════  CONGKAK  ═══════════════════════
   Board indexes: 0–6 your houses (left → right), 7 your store,
   8–14 computer's houses (right → left along the top), 15 computer's store.
   Seeds go anticlockwise and skip the other player's store.
   - Last seed in your own store: play again.
   - Last seed in a house that already has seeds: pick them all up and keep sowing.
   - Last seed in an empty house on your side: capture it and the seeds opposite.
   - Last seed in an empty house on the other side: turn over. */
const CK = { board: [], turn: 'me', busy: false, timer: 0, log: '' };
const MY_STORE = 7, AI_STORE = 15;
const mine = (i, who) => (who === 'me' ? i >= 0 && i <= 6 : i >= 8 && i <= 14);
const storeOf = (who) => (who === 'me' ? MY_STORE : AI_STORE);

function sow(start, pit, who) {
  const b = start.slice(), steps = [];
  let hand = b[pit]; b[pit] = 0; let i = pit, guard = 0;
  steps.push({ b: b.slice(), at: pit });
  while (guard++ < 800) {
    while (hand > 0) {
      i = (i + 1) % 16;
      if (i === storeOf(who === 'me' ? 'ai' : 'me')) continue;   // skip the other store
      b[i]++; hand--;
      steps.push({ b: b.slice(), at: i });
    }
    if (i === storeOf(who)) return { b, steps, again: true };
    if (b[i] > 1) { hand = b[i]; b[i] = 0; steps.push({ b: b.slice(), at: i, pick: true }); continue; }
    if (mine(i, who)) {
      const opp = 14 - i;
      if (b[opp] > 0) { b[storeOf(who)] += b[opp] + 1; b[opp] = 0; b[i] = 0; steps.push({ b: b.slice(), at: i, capture: opp }); }
    }
    return { b, steps, again: false };
  }
  return { b, steps, again: false };
}
const legal = (b, who) => (who === 'me' ? [0, 1, 2, 3, 4, 5, 6] : [8, 9, 10, 11, 12, 13, 14]).filter((i) => b[i] > 0);

function ckRender(at = -1) {
  const b = CK.board;
  const pit = (i, mineSide) => {
    const n = b[i], dots = Array.from({ length: Math.min(n, 12) }, () => '<i></i>').join('');
    const can = mineSide && CK.turn === 'me' && !CK.busy && n > 0;
    return `<button class="ck-pit${i === at ? ' hot' : ''}" data-pit="${i}" ${can ? '' : 'disabled'} aria-label="${mineSide ? 'Your' : 'Computer'} house, ${n} seeds"><span class="ck-dots">${dots}</span><b>${n}</b></button>`;
  };
  gdom().innerHTML = `
    <div class="ck">
      <div class="ck-store${at === AI_STORE ? ' hot' : ''}" aria-label="Computer store ${b[AI_STORE]}"><small>Komputer</small><b>${b[AI_STORE]}</b></div>
      <div class="ck-rows">
        <div class="ck-row">${[14, 13, 12, 11, 10, 9, 8].map((i) => pit(i, false)).join('')}</div>
        <div class="ck-row">${[0, 1, 2, 3, 4, 5, 6].map((i) => pit(i, true)).join('')}</div>
      </div>
      <div class="ck-store me${at === MY_STORE ? ' hot' : ''}" aria-label="Your store ${b[MY_STORE]}"><small>Awak</small><b>${b[MY_STORE]}</b></div>
    </div>
    <p class="ck-status" aria-live="polite">${esc(CK.log)}</p>
    <div class="g-end"><button class="g-btn ghost" data-ck="skip"${CK.busy ? '' : ' hidden'}>Skip animation</button><button class="g-btn ghost" data-ck="new">New game</button></div>`;
}
function ckPlay(pit, who) {
  const res = sow(CK.board, pit, who);
  CK.busy = true;
  let k = 0;
  const tick = () => {
    if (shell.current !== 'congkak') return;
    const s = res.steps[k++];
    CK.board = s.b; ckRender(s.at);
    if (s.at >= 0 && !s.pick && !s.capture) chirp(600 + (s.at % 8) * 60, 0.03, 0.02, 1.1);
    if (k < res.steps.length) CK.timer = setTimeout(tick, CK.fast ? 0 : 75);
    else ckAfter(res, who);
  };
  CK.fast = false;
  tick();
}
function ckAfter(res, who) {
  CK.busy = false;
  const last = res.steps[res.steps.length - 1];
  const name = who === 'me' ? 'You' : 'Komputer';
  if (last.capture !== undefined) CK.log = `${name} captured from the house opposite!`;
  else if (res.again) CK.log = who === 'me' ? 'Landed in your store — main lagi (go again)!' : 'Komputer landed in its store and goes again.';
  else CK.log = who === 'me' ? 'Your turn is over.' : 'Your turn.';
  // end of game?
  const next = res.again ? who : (who === 'me' ? 'ai' : 'me');
  if (!legal(CK.board, next).length) return ckEnd();
  CK.turn = next;
  ckRender();
  if (CK.turn === 'ai') CK.timer = setTimeout(ckAi, 700);
}
function ckAi() {
  if (shell.current !== 'congkak') return;
  const moves = legal(CK.board, 'ai');
  let bestMove = moves[0], bestScore = -1e9;
  moves.forEach((m) => {
    const r = sow(CK.board, m, 'ai');
    const score = r.b[AI_STORE] - CK.board[AI_STORE] + (r.again ? 4 : 0) - (r.b[MY_STORE] - CK.board[MY_STORE]) + Math.random() * 1.5;
    if (score > bestScore) { bestScore = score; bestMove = m; }
  });
  CK.log = 'Komputer is sowing…';
  ckPlay(bestMove, 'ai');
}
function ckEnd() {
  const b = CK.board;
  for (let i = 0; i <= 6; i++) { b[MY_STORE] += b[i]; b[i] = 0; }
  for (let i = 8; i <= 14; i++) { b[AI_STORE] += b[i]; b[i] = 0; }
  const me = b[MY_STORE], ai = b[AI_STORE];
  CK.turn = 'over';
  CK.log = me > ai ? `Menang! You win ${me}–${ai}.` : me < ai ? `Komputer wins ${ai}–${me}. Cuba lagi?` : `Seri — a draw at ${me} each.`;
  if (me > ai) { best.set('congkak', best.get('congkak') + 1); chirp(990, 0.25, 0.05, 1.5); }
  ckRender();
}
function ckNew() {
  clearTimeout(CK.timer);
  CK.board = Array(16).fill(7); CK.board[MY_STORE] = 0; CK.board[AI_STORE] = 0;
  CK.turn = 'me'; CK.busy = false;
  CK.log = 'Your turn: pick one of your houses on the bottom row.';
  ckRender();
}
GAMES.congkak = function () {
  openShell('congkak', {
    canvas: false, title: 'Congkak',
    help: 'Sow anticlockwise. End in your store to go again; end in a full house to keep sowing; end in an empty house on your side to capture the seeds opposite.',
    onClose: () => clearTimeout(CK.timer),
  });
  ckNew();
};

/* ═══════════════════════  KUTIP RAMBUTAN  ═══════════════════════ */
const KR = { raf: 0, items: [], x: 100, score: 0, t0: 0, last: 0, spawn: 0, keys: new Set(), target: null, stun: 0, phase: 'intro' };
const KR_TIME = 30;
function krDraw(ctx, now) {
  // sky, tree canopy and ground
  sky(ctx, 0, 0, 200, 120, state.night);
  R(ctx, 0, 104, 200, 16, state.night ? C.grassNight : C.grass);
  for (let x = 0; x < 200; x++) { const h = 16 + Math.round(4 * Math.sin(x / 9) + 3 * Math.sin(x / 4)); R(ctx, x, 0, 1, h, x % 5 ? C.leaf : C.leafDark); }
  const rnd = seeded(9);
  for (let i = 0; i < 40; i++) circle(ctx, Math.floor(rnd() * 200), 4 + Math.floor(rnd() * 12), 1, '#c8263a');
  KR.items.forEach((it) => {
    if (it.kind === 'r') { circle(ctx, Math.round(it.x), Math.round(it.y), 2, '#c8263a'); P(ctx, Math.round(it.x) - 3, Math.round(it.y), '#e8b13a'); P(ctx, Math.round(it.x) + 3, Math.round(it.y), '#e8b13a'); P(ctx, Math.round(it.x), Math.round(it.y) - 3, '#e8b13a'); }
    else { circle(ctx, Math.round(it.x), Math.round(it.y), 4, '#8a9a2a'); for (let a = 0; a < 6.28; a += 0.8) P(ctx, Math.round(it.x + Math.cos(a) * 5), Math.round(it.y + Math.sin(a) * 5), '#6a7a1a'); }
  });
  // basket (bakul)
  const bx = Math.round(KR.x) - 11, by = 98;
  ctx.globalAlpha = KR.stun > 0 && Math.floor(now / 80) % 2 ? 0.4 : 1;
  R(ctx, bx, by, 22, 8, '#b07a3a'); R(ctx, bx + 1, by + 8, 20, 2, '#8a5a2a');
  for (let x = bx + 1; x < bx + 22; x += 3) R(ctx, x, by + 1, 1, 7, '#8a5a2a');
  R(ctx, bx, by, 22, 1, '#d9a85a');
  ctx.globalAlpha = 1;
}
function krFrame(now) {
  if (shell.current !== 'rambutan') return;
  const cv = document.getElementById('g-canvas'), ctx = cv.getContext('2d');
  const dt = Math.min(0.05, (now - (KR.last || now)) / 1000); KR.last = now;
  if (KR.phase === 'play') {
    const t = (now - KR.t0) / 1000, left = Math.max(0, KR_TIME - t);
    document.getElementById('g-timer').textContent = `${KR.score} pts · ${left.toFixed(0)}s`;
    const speed = 90;
    if (KR.stun > 0) KR.stun -= dt;
    else {
      if (KR.keys.has('ArrowLeft') || KR.keys.has('a')) KR.x -= speed * dt;
      if (KR.keys.has('ArrowRight') || KR.keys.has('d')) KR.x += speed * dt;
      if (KR.target !== null) { const d = KR.target - KR.x; KR.x += Math.sign(d) * Math.min(Math.abs(d), speed * 1.4 * dt); }
    }
    KR.x = Math.max(11, Math.min(189, KR.x));
    KR.spawn -= dt;
    if (KR.spawn <= 0) {
      const durian = Math.random() < 0.18 + t / 200;
      KR.items.push({ x: 8 + Math.random() * 184, y: 18, vy: 36 + t * 1.6 + Math.random() * 14, kind: durian ? 'd' : 'r' });
      KR.spawn = Math.max(0.32, 0.8 - t / 60);
    }
    KR.items = KR.items.filter((it) => {
      it.y += it.vy * dt;
      if (it.y >= 96 && it.y <= 104 && Math.abs(it.x - KR.x) < 13) {
        if (it.kind === 'r') { KR.score++; chirp(1200, 0.05, 0.03, 1.2); }
        else { KR.score = Math.max(0, KR.score - 3); KR.stun = 0.8; chirp(160, 0.2, 0.06, 0.6); }
        return false;
      }
      return it.y < 124;
    });
    if (left <= 0) krEnd();
  }
  krDraw(ctx, now);
  KR.raf = requestAnimationFrame(krFrame);
}
function krStart() {
  Object.assign(KR, { items: [], x: 100, score: 0, t0: performance.now(), spawn: 0.3, stun: 0, phase: 'play', target: null });
  KR.keys.clear();
  document.getElementById('g-panel').hidden = true;
  document.getElementById('g-canvas').focus({ preventScroll: true });
}
function krEnd() {
  KR.phase = 'over';
  const prev = best.get('rambutan'), isBest = KR.score > prev;
  if (isBest) best.set('rambutan', KR.score);
  showPanel(`<p class="g-kicker">Masa tamat · time's up</p>
    <h3>You caught ${KR.score} rambutan${KR.score === 1 ? '' : 's'}</h3>
    <p>${isBest ? 'New best score on this browser!' : `Your best on this browser: ${prev}.`}</p>
    <div class="g-end"><button class="g-btn" data-kr="start">Main lagi</button></div>`);
}
function krPointer(e) {
  if (shell.current !== 'rambutan' || KR.phase !== 'play') return;
  const r = e.currentTarget.getBoundingClientRect();
  KR.target = (e.clientX - r.left) / r.width * 200;
}
GAMES.rambutan = function () {
  openShell('rambutan', {
    title: 'Kutip Rambutan', help: 'Move the basket with your mouse, finger or the arrow keys. Rambutan +1, durian −3.',
    onClose: () => cancelAnimationFrame(KR.raf),
  });
  KR.phase = 'intro'; KR.items = []; KR.x = 100; KR.last = 0;
  showPanel(`<p class="g-kicker">30 seconds</p>
    <h3>Catch the rambutans, dodge the durians</h3>
    <p>Musim rambutan! Catch as many as you can in 30 seconds. A falling durian costs you 3 points and knocks your basket for a moment.</p>
    <p>Best on this browser: ${best.get('rambutan')}</p>
    <button class="g-btn" data-kr="start">Mula →</button>`);
  KR.raf = requestAnimationFrame(krFrame);
};

/* ═══════════════════════  BUAT BUBBLE TEA  ═══════════════════════ */
const BT_OPTS = {
  base: [['black', 'Teh hitam', '#7a3e1e', '#c48a56'], ['green', 'Teh hijau', '#8aa83a', '#c7d48a'], ['taro', 'Taro', '#8a6ab8', '#c8b0e0']],
  milk: [['milk', 'Susu'], ['nomilk', 'Tanpa susu']],
  top: [['pearl', 'Mutiara'], ['jelly', 'Jeli'], ['pudding', 'Puding']],
  ice: [['ice', 'Ais biasa'], ['less', 'Kurang ais']],
};
const BT = { orders: [], i: 0, cup: {}, t0: 0, mistakes: 0, raf: 0 };
const btName = (group, id) => BT_OPTS[group].find((o) => o[0] === id)[1];
function btNewOrder() {
  const pick = (g) => BT_OPTS[g][Math.floor(Math.random() * BT_OPTS[g].length)][0];
  return { base: pick('base'), milk: pick('milk'), top: pick('top'), ice: pick('ice') };
}
function btCup(cv) {
  const ctx = cv.getContext('2d'); const c = BT.cup;
  ctx.clearRect(0, 0, 28, 44);
  R(ctx, 3, 8, 22, 34, 'rgba(255,255,255,0.25)'); outlineRect(ctx, 3, 8, 22, 34, '#e8e4f8');
  if (c.base) {
    const o = BT_OPTS.base.find((x) => x[0] === c.base);
    const col = c.milk === 'milk' ? o[3] : o[2];
    const top = c.ice === 'less' ? 12 : 16;
    R(ctx, 4, top, 20, 41 - top, col);
    if (c.ice) for (const [x, y] of (c.ice === 'ice' ? [[6, 17], [13, 19], [18, 16], [9, 23]] : [[8, 14], [16, 15]])) { R(ctx, x, y, 4, 4, 'rgba(255,255,255,0.65)'); }
  }
  if (c.top) {
    const tc = { pearl: '#2a1810', jelly: '#e8b13a', pudding: '#f0d27a' }[c.top];
    for (let x = 5; x < 23; x += 3) for (let y = 35; y < 41; y += 3) R(ctx, x + (y % 2), y, 2, 2, tc);
  }
  R(ctx, 2, 6, 24, 3, '#c9c6d3'); R(ctx, 16, 0, 2, 8, C.teal);
}
function btRender(flash = '') {
  const o = BT.orders[BT.i];
  const group = (g, label) => `<div class="bt-group"><span>${label}</span>${BT_OPTS[g].map(([id, name]) =>
    `<button class="bt-opt${BT.cup[g] === id ? ' on' : ''}" data-bt="${g}:${id}" aria-pressed="${BT.cup[g] === id}">${name}</button>`).join('')}</div>`;
  gdom().innerHTML = `
    <div class="bt">
      <div class="bt-ticket" aria-live="polite">
        <small>Order ${BT.i + 1} of ${BT.orders.length}</small>
        <ul><li>${btName('base', o.base)}</li><li>${btName('milk', o.milk)}</li><li>${btName('top', o.top)}</li><li>${btName('ice', o.ice)}</li></ul>
      </div>
      <canvas class="bt-cup" width="28" height="44" aria-label="Your drink so far"></canvas>
      <div class="bt-make">
        ${group('base', 'Teh')}${group('milk', 'Susu')}${group('top', 'Topping')}${group('ice', 'Ais')}
        <div class="g-end"><button class="g-btn" data-bt="serve">Hidang (serve) →</button><button class="g-btn ghost" data-bt="reset">Buang (start over)</button></div>
        <p class="bt-msg">${esc(flash)}</p>
      </div>
    </div>`;
  btCup(gdom().querySelector('.bt-cup'));
}
function btServe() {
  const o = BT.orders[BT.i], c = BT.cup;
  const wrong = ['base', 'milk', 'top', 'ice'].filter((g) => c[g] !== o[g]);
  if (wrong.length) { BT.mistakes++; chirp(180, 0.15, 0.05, 0.7); btRender(`Not quite — check the ${wrong.map((g) => ({ base: 'tea', milk: 'milk', top: 'topping', ice: 'ice' }[g])).join(' and ')}.`); return; }
  chirp(1200, 0.1, 0.05, 1.4);
  BT.i++; BT.cup = {};
  if (BT.i >= BT.orders.length) return btEnd();
  btRender('Sedap! Next order.');
}
function btEnd() {
  cancelAnimationFrame(BT.raf);
  const secs = (performance.now() - BT.t0) / 1000;
  const prev = best.get('bubbletea'), isBest = !BT.mistakes && (!prev || secs < prev);
  if (isBest) best.set('bubbletea', secs.toFixed(1));
  gdom().innerHTML = `<div class="g-overlay static">
    <p class="g-kicker">Kedai tutup · shop closed</p>
    <h3>5 drinks in ${secs.toFixed(1)}s${BT.mistakes ? ` with ${BT.mistakes} mistake${BT.mistakes === 1 ? '' : 's'}` : ', no mistakes'}</h3>
    <p>${isBest ? 'New best time on this browser!' : prev ? `Best perfect run on this browser: ${prev}s.` : 'Get all five right first time to set a best time.'}</p>
    <p>Taking an order, choosing options and checking it before serving is the same flow I built in YooYoo, my Java Swing drinks-ordering system with a MySQL back end.</p>
    <div class="g-end"><a class="g-btn" href="project.html#yooyoo">See YooYoo →</a><button class="g-btn ghost" data-bt="again">Main lagi</button></div></div>`;
}
function btTimer() {
  if (shell.current !== 'bubbletea' || BT.i >= BT.orders.length) return;
  document.getElementById('g-timer').textContent = ((performance.now() - BT.t0) / 1000).toFixed(1) + 's';
  BT.raf = requestAnimationFrame(btTimer);
}
function btStart() {
  BT.orders = Array.from({ length: 5 }, btNewOrder); BT.i = 0; BT.cup = {}; BT.mistakes = 0; BT.t0 = performance.now();
  btRender('Read the ticket, build the drink, then serve.');
  BT.raf = requestAnimationFrame(btTimer);
}
GAMES.bubbletea = function () {
  openShell('bubbletea', {
    canvas: false, title: 'Buat Bubble Tea', help: 'Five orders against the clock. Pick one of each, then serve.',
    onClose: () => cancelAnimationFrame(BT.raf),
  });
  btStart();
};

/* ═══════════════════════  wiring  ═══════════════════════ */
document.addEventListener('click', (e) => {
  const ck = e.target.closest('#g-dom [data-pit], #g-dom [data-ck]');
  if (ck && shell.current === 'congkak') {
    if (ck.dataset.ck === 'new') return ckNew();
    if (ck.dataset.ck === 'skip') { CK.fast = true; return; }
    if (CK.turn === 'me' && !CK.busy) { CK.log = 'Sowing…'; ckPlay(Number(ck.dataset.pit), 'me'); }
    return;
  }
  const bt = e.target.closest('#g-dom [data-bt]');
  if (bt && shell.current === 'bubbletea') {
    const v = bt.dataset.bt;
    if (v === 'serve') return btServe();
    if (v === 'reset') { BT.cup = {}; return btRender(''); }
    if (v === 'again') return btStart();
    const [g, id] = v.split(':'); BT.cup[g] = id; chirp(700, 0.03, 0.02, 1.2); return btRender('');
  }
  const kr = e.target.closest('#g-panel [data-kr]');
  if (kr && shell.current === 'rambutan') krStart();
});
(function initArcade() {
  const cv = document.getElementById('g-canvas');
  cv.addEventListener('pointerdown', krPointer);
  cv.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') krPointer(e); });
  const keys = (e) => {
    if (shell.current !== 'rambutan' || KR.phase !== 'play') return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) return;
    e.preventDefault(); KR.target = null;
    if (e.type === 'keydown') KR.keys.add(k); else KR.keys.delete(k);
  };
  document.addEventListener('keydown', keys);
  document.addEventListener('keyup', keys);
})();
