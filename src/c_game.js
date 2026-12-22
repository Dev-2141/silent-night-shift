/* ===== world simulation: Santa, the Nightwatch, the Frostwell family, noise, gifts ===== */
const SANTAS = {
  classic: { name: 'Santa', price: 0, desc: 'Steady all-rounder.', sp: 1, det: 1, noise: 1, hits: 0 },
  ninja: { name: 'Ninja Santa', price: 300, desc: 'Quieter steps, slower to be spotted.', sp: 1, det: 0.62, noise: 0.55, hits: 0 },
  speed: { name: 'Speed Santa', price: 500, desc: 'Moves 25% faster.', sp: 1.25, det: 1, noise: 1, hits: 0 },
  big: { name: 'Big Santa', price: 800, desc: 'Shrugs off one snowball per level.', sp: 0.94, det: 1.1, noise: 1.15, hits: 1 },
};
const GADGETS = {
  decoy: { name: 'Snow-globe decoy', short: 'DECOY', price: 0, desc: 'Drop a jingling globe. Guards walk over to check it.', uses: 2 },
  giftbox: { name: 'Gift-box disguise', short: 'BOX', price: 400, desc: 'Become a present for 6 seconds. Stand still and nobody looks twice.', uses: 2 },
  cookie: { name: 'Cookie tin', short: 'COOKIE', price: 250, desc: 'Next dog you reach eats a cookie and dozes off, even from the front. Also +1 decoy chime.', uses: 3 },
};
const SOLID = t => t === WALL || t === BLOCK;

function makeWorld(L, opts = {}) {
  const sm = opts.speed || 1, S = SANTAS[opts.santa || 'classic'];
  const W = {
    L, t: 0, opts, sm, santaType: opts.santa || 'classic', S,
    santa: opts.demo ? null : { x: L.spawn.x + 0.5, y: L.spawn.y + 0.5, ang: 0, path: null, run: false, hidden: false, still: 0, noiseT: 0, stepT: 0, tile: -1, disguise: 0, hits: S.hits, inv: 0, moving: false, kx: 0, ky: 0, sack: 1 },
    actors: L.actors.map(a => mkActor(a, sm)), balls: [], rings: [], parts: [], texts: [], decoys: [], tosses: [], tossCD: 0,
    alarm: false, coins: 0, wraps: 0, exitOpen: false, ended: false, phase: 'calm', gadgetUses: GADGETS[opts.gadget || 'decoy'].uses, gadget: opts.gadget || 'decoy', cookie: 0,
    reqTotal: L.gifts.filter(g => g.req).length, bonusTotal: L.gifts.filter(g => !g.req).length,
    events: [],
  };
  L.doorOpen = new Float32Array(L.w * L.h);
  L.gifts.forEach(g => g.done = false); L.noisers.forEach(n => { n.play = 0; n.cd = 0; n.tick = 0; });
  W.guardTotal = W.actors.filter(a => a.kind === 'guard').length;
  if (L.spec.type === 'deliver' && W.reqTotal === 0) W.exitOpen = true;
  return W;
}
function mkActor(a, sm) {
  const st = STATS[a.sub] || STATS.patrol;
  const o = Object.assign({}, a, {
    r: st.r, half: st.half || 0, sp: (st.sp || 1) * sm, cd: st.cd, turn: st.turn || 4, meter: 0, wait: 0, fire: 0.5, look: 0, path: null, ri: 1, lost: 0, stir: 0, stirT: 0, timer: 0,
    hp: a.hp || 1, seenW: new Set(), phaseT: Math.random() * 10, pauses: new Set(a.pauses || []), home: null,
  });
  if (a.route) { o.x = a.route[0].x; o.y = a.route[0].y; o.ang = Math.atan2(a.route[1 % a.route.length].y - o.y, a.route[1 % a.route.length].x - o.x); }
  o.base = o.ang = o.ang ?? a.ang ?? 0;
  o.home = { x: o.x, y: o.y };
  o.state = a.kind === 'drone' ? 'fly' : a.kind === 'sleeper' ? 'sleep' : a.asleep ? 'sleep' : a.route ? 'patrol' : 'post';
  if (a.sub === 'boss') { o.big = 1; }
  return o;
}
const tileOf = (L, x, y) => { const tx = Math.floor(x), ty = Math.floor(y); return (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) ? WALL : L.t[ty * L.w + tx]; };

function moveCircle(L, e, dx, dy, r = 0.3) {
  /* circle against tile boxes: pushes out along the nearest edge or corner, so walking into a corner slides round it instead of sticking */
  const solidAt = (tx, ty) => tx < 0 || ty < 0 || tx >= L.w || ty >= L.h || SOLID(L.t[ty * L.w + tx]);
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.18));
  for (let k = 0; k < n; k++) {
    e.x += dx / n; e.y += dy / n;
    for (let it = 0; it < 2; it++) {
      for (let ty = Math.floor(e.y - r); ty <= Math.floor(e.y + r); ty++) for (let tx = Math.floor(e.x - r); tx <= Math.floor(e.x + r); tx++) {
        if (!solidAt(tx, ty)) continue;
        const px = clamp(e.x, tx, tx + 1), py = clamp(e.y, ty, ty + 1), ox = e.x - px, oy = e.y - py, d2 = ox * ox + oy * oy;
        if (d2 >= r * r) continue;
        if (d2 > 1e-10) { const d = Math.sqrt(d2), push = r - d + 1e-4; e.x += ox / d * push; e.y += oy / d * push; }
        else { const l = e.x - tx, rgt = tx + 1 - e.x, u = e.y - ty, dn = ty + 1 - e.y, m = Math.min(l, rgt, u, dn); if (m === l) e.x = tx - r - 1e-4; else if (m === rgt) e.x = tx + 1 + r + 1e-4; else if (m === u) e.y = ty - r - 1e-4; else e.y = ty + 1 + r + 1e-4; }
      }
    }
  }
}
function walkLine(L, ax, ay, bx, by, r = 0.31) {
  const d = dist(ax, ay, bx, by), n = Math.ceil(d / 0.15);
  for (let i = 0; i <= n; i++) { const x = lerp(ax, bx, i / n), y = lerp(ay, by, i / n); for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (SOLID(tileOf(L, x + ox, y + oy))) return false; }
  return true;
}
function nearestPass(L, x, y, pass) {
  let best = null, bd = 1e9;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const tx = x + dx, ty = y + dy; if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) continue; if (!pass(L.t[ty * L.w + tx])) continue; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = { x: tx, y: ty }; } }
  return best;
}
function atExit(L, x, y) {
  const f = L.fire, leftWall = f.x === 0;
  const perp = leftWall ? x - 1 : y - 1, along = leftWall ? y - (f.y + 0.5) : x - (f.x + 0.5);
  return perp < 0.95 && Math.abs(along) < 1.3;
}
function santaPathTo(W, px, py) {
  const L = W.L, s = W.santa;
  let tx = Math.floor(px), ty = Math.floor(py);
  /* a tap anywhere on the fireplace walks to the spot in front of it */
  { const f = L.fire, leftWall = f.x === 0, near = leftWall ? (px < 1.2 && Math.abs(py - (f.y + 0.5)) < 1.7) : (py < 1.2 && Math.abs(px - (f.x + 0.5)) < 1.7); if (near) { tx = L.spawn.x; ty = L.spawn.y; px = tx + 0.5; py = ty + 0.5; } }
  if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h || !santaPass(L.t[ty * L.w + tx])) { const n = nearestPass(L, clamp(tx, 0, L.w - 1), clamp(ty, 0, L.h - 1), santaPass); if (!n) return; tx = n.x; ty = n.y; px = tx + 0.5; py = ty + 0.5; }
  const p = findPath(L, Math.floor(s.x), Math.floor(s.y), tx, ty, santaPass);
  if (!p) return;
  const pts = p.map(q => ({ x: q.x + 0.5, y: q.y + 0.5 }));
  const end = { x: clamp(px, tx + 0.32, tx + 0.68), y: clamp(py, ty + 0.32, ty + 0.68) };
  if (pts.length) pts[pts.length - 1] = end; else pts.push(end);
  const out = []; let cx = s.x, cy = s.y, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !walkLine(L, cx, cy, pts[j].x, pts[j].y)) j--; out.push(pts[j]); cx = pts[j].x; cy = pts[j].y; i = j + 1; }
  s.path = out;
}

function sees(W, a, raw) {
  const s = W.santa; if (!s || W.ended) return false;
  if (!raw && (s.hidden || (s.disguise > 0 && !s.moving))) return false;
  const d = dist(a.x, a.y, s.x, s.y); if (d > a.r) return false;
  if (Math.abs(angDiff(a.ang, Math.atan2(s.y - a.y, s.x - a.x))) > a.half && d > 0.45) return false;
  return losClear(W.L, a.x, a.y, s.x, s.y);
}
function seesPoint(W, a, x, y) { const d = dist(a.x, a.y, x, y); if (d > a.r) return false; if (Math.abs(angDiff(a.ang, Math.atan2(y - a.y, x - a.x))) > a.half) return false; return losClear(W.L, a.x, a.y, x, y); }
function faceTo(a, tAng, dt, mul = 1) { const d = angDiff(a.ang, tAng), m = a.turn * mul * dt; a.ang += Math.abs(d) < m ? d : Math.sign(d) * m; }
function stepTo(W, a, x, y, sp, dt) {
  const d = dist(a.x, a.y, x, y); if (d < 0.05) return true;
  const mv = Math.min(d, sp * dt), ang = Math.atan2(y - a.y, x - a.x);
  a.x += Math.cos(ang) * mv; a.y += Math.sin(ang) * mv; faceTo(a, ang, dt, 1.6);
  return d - mv < 0.05;
}
function goTo(W, a, x, y) {
  const L = W.L; let tx = Math.floor(x), ty = Math.floor(y);
  if (!guardPass(tileOf(L, x, y))) { const n = nearestPass(L, tx, ty, guardPass); if (!n) return false; tx = n.x; ty = n.y; }
  const sx = Math.floor(a.x), sy = Math.floor(a.y);
  let p = findPath(L, sx, sy, tx, ty, guardPass);
  if (!p) { const n = nearestPass(L, sx, sy, guardPass); if (n) p = findPath(L, n.x, n.y, tx, ty, guardPass); }
  if (!p) return false;
  a.path = p.map(q => ({ x: q.x + 0.5, y: q.y + 0.5 }));
  return true;
}
function followPath(W, a, sp, dt) {
  if (!a.path || !a.path.length) return true;
  if (stepTo(W, a, a.path[0].x, a.path[0].y, sp, dt)) a.path.shift();
  return !a.path.length;
}
function noise(W, x, y, r, kind = 'step') {
  W.rings.push({ x, y, r, t: 0, kind });
  for (const a of W.actors) {
    if (a.state === 'wrapped' || a.kind === 'drone' || a.state === 'stun') continue;
    const d = dist(a.x, a.y, x, y); if (d > r) continue;
    if (a.kind === 'sleeper' && a.state === 'sleep') {
      a.stir++; a.stirT = 4;
      if (a.stir >= 2 || kind === 'decoy' || kind === 'music' || d < r * 0.4) { a.state = 'wake'; a.timer = 0.9; a.target = { x, y }; W.events.push({ t: 'wake', a }); SFX.hmm(); }
      else W.events.push({ t: 'stir', a });
      continue;
    }
    if (a.kind === 'dog' && a.state === 'sleep') { a.state = 'wake'; a.timer = 0.6; a.target = { x, y }; SFX.bark(); continue; }
    if (['patrol', 'post', 'return', 'search', 'investigate', 'wander'].includes(a.state)) investigate(W, a, x, y, false);
    else if (a.state === 'hunt') { a.target = { x, y }; goTo(W, a, x, y); }
  }
}
function investigate(W, a, x, y, hunt) {
  if (!goTo(W, a, x, y)) return;
  a.state = hunt ? 'hunt' : 'investigate'; a.target = { x, y };
  if (!hunt) { a.timer = 0.5; }
}
function broadcast(W, x, y, r, src) {
  for (const a of W.actors) {
    if (a === src || a.state === 'wrapped' || a.kind === 'drone' || a.kind === 'sleeper' || a.kind === 'walker' || a.state === 'stun') continue;
    if (dist(a.x, a.y, x, y) > r) continue;
    if (a.state === 'alert') continue;
    if (a.kind === 'dog' && a.state === 'sleep') a.state = 'patrol';
    investigate(W, a, x, y, true);
  }
}
function raiseAlarm(W, a, how) {
  if (!W.alarm) W.events.push({ t: 'firstalarm' });
  W.alarm = true; W.alarmT = 2.5;
  const s = W.santa;
  if (how === 'guard') { SFX.alert(); a.state = 'alert'; a.lost = 0; a.last = { x: s.x, y: s.y }; a.fire = 0.6; broadcast(W, s.x, s.y, 9, a); }
  if (how === 'scream') { SFX.scream(); a.state = 'point'; a.timer = 1.8; broadcast(W, s.x, s.y, 12, a); W.texts.push({ x: a.x, y: a.y - 0.8, txt: 'EEK!', t: 0, col: '#ff8fb0' }); }
  if (how === 'bark') { SFX.bark(); a.state = 'chase'; a.last = { x: s.x, y: s.y }; a.lost = 0; broadcast(W, s.x, s.y, 9, a); W.texts.push({ x: a.x, y: a.y - 0.8, txt: 'WOOF!', t: 0, col: '#ffcf8a' }); }
}
function returnHome(W, a) {
  if (a.kind === 'sleeper') { const b = a.bed; a.state = 'tobed'; goTo(W, a, a.stand.x, a.stand.y); return; }
  if (a.route) {
    let bi = 0, bd = 1e9; a.route.forEach((p, i) => { const d = dist(p.x, p.y, a.x, a.y); if (d < bd) { bd = d; bi = i; } });
    a.ri = bi; a.state = 'return'; if (!goTo(W, a, a.route[bi].x, a.route[bi].y)) { a.state = 'patrol'; }
  } else { a.state = 'return'; if (!goTo(W, a, a.home.x, a.home.y)) a.state = a.asleep ? 'sleep' : 'post'; }
}
function shoot(W, a) {
  const s = W.santa, sp = 8.5;
  const lead = dist(a.x, a.y, s.x, s.y) / sp; let tx = s.x, ty = s.y;
  if (s.path && s.path.length && s.moving) { const v = s.curSp || 3; tx += Math.cos(s.ang) * v * lead * 0.6; ty += Math.sin(s.ang) * v * lead * 0.6; }
  const base = Math.atan2(ty - a.y, tx - a.x), spread = a.sub === 'boss' ? [-0.22, 0, 0.22] : [0];
  for (const o of spread) { const an = base + o; W.balls.push({ x: a.x + Math.cos(an) * 0.45, y: a.y + Math.sin(an) * 0.45, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 1.4 }); }
  SFX.throw();
}
function hitSanta(W) {
  const s = W.santa; if (s.inv > 0 || W.ended) return;
  burst(W, s.x, s.y, '#ffffff', 16, 3);
  if (s.hits > 0) { s.hits--; s.inv = 1.4; SFX.splat(); W.texts.push({ x: s.x, y: s.y - 0.7, txt: 'Phew!', t: 0, col: '#fff' }); return; }
  SFX.splat(); endLevel(W, false, 'hit');
}
function burst(W, x, y, col, n = 10, sp = 2.5) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (0.4 + Math.random()); W.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5 + Math.random() * 0.5, col, s: 0.05 + Math.random() * 0.07 }); } }
function wrap(W, a) {
  const s = W.santa;
  if (a.sub === 'boss' && a.hp > 1) {
    a.hp--; a.state = 'stun'; a.timer = 2.6; a.path = null; SFX.stun(); burst(W, a.x, a.y, '#f6c343', 20, 3.5);
    W.texts.push({ x: a.x, y: a.y - 1, txt: a.hp + ' more!', t: 0, col: '#f6c343' });
    for (const b of W.actors) if (b !== a && b.kind === 'guard' && b.state !== 'wrapped') investigate(W, b, s.x, s.y, true);
    s.inv = Math.max(s.inv, 0.6);
    return;
  }
  a.state = 'wrapped'; a.path = null; a.meter = 0; SFX.wrap(); burst(W, a.x, a.y, '#f6c343', 14, 3); burst(W, a.x, a.y, '#e8414f', 10, 2.5);
  const c = a.sub === 'boss' ? 60 : a.kind === 'dog' ? 5 : 10; W.coins += c; W.wraps++;
  W.texts.push({ x: a.x, y: a.y - 0.7, txt: '+' + c, t: 0, col: '#f6c343' }); setTimeout(() => SFX.coin(), 250);
  W.events.push({ t: 'wrap', a });
  checkGoal(W);
}
function checkGoal(W) {
  if (W.exitOpen) return;
  const sp = W.L.spec;
  let ok = false;
  if (sp.type === 'deliver') ok = W.L.gifts.every(g => !g.req || g.done);
  else if (sp.type === 'takedown') ok = W.actors.every(a => a.kind !== 'guard' || a.state === 'wrapped');
  else if (sp.type === 'boss') ok = W.actors.every(a => a.sub !== 'boss' || a.state === 'wrapped');
  if (ok) { W.exitOpen = true; SFX.open(); W.events.push({ t: 'open' }); }
}
function endLevel(W, win, why) {
  if (W.ended) return; W.ended = true; W.result = { win, why, time: W.t };
  if (win) { SFX.ho(); W.santa.exiting = 0.01; }
  else { W.santa.flying = 0.01; }
  W.events.push({ t: 'end' });
}
function deliverGift(W, g) {
  const L = W.L, s = W.santa;
  g.done = true; SFX.gift(); W.coins += 5; burst(W, g.x + 0.5, g.y + 0.5, g.req ? '#e8414f' : '#f6c343', 14, 2.5);
  W.texts.push({ x: g.x + 0.5, y: g.y, txt: g.req ? 'Gift left!' : 'Bonus gift!', t: 0, col: g.req ? '#ffb3bb' : '#f6c343' });
  s.sack = L.gifts.filter(q => !q.done).length / L.gifts.length;
  W.events.push({ t: 'gift', g }); checkGoal(W);
}
/* right joystick: aim, then let go to throw a gift onto a glowing spot */
const TOSS_MAX = 2.8;
function aimLand(W, ang, d) {
  const s = W.santa, L = W.L; d = clamp(d, 0.6, TOSS_MAX);
  const free = castRay(L, s.x, s.y, ang, d, false), land = Math.max(0.35, Math.min(d, free - 0.25));
  const x = s.x + Math.cos(ang) * land, y = s.y + Math.sin(ang) * land;
  const hit = L.gifts.find(q => !q.done && dist(q.x + 0.5, q.y + 0.5, x, y) < 0.9);
  return { x, y, hit };
}
function tossGift(W, ang, d) {
  const s = W.santa; if (!s || W.ended || W.tossCD > 0) return false;
  if (!W.L.gifts.some(q => !q.done)) { W.texts.push({ x: s.x, y: s.y - 0.7, txt: 'Sack is empty', t: 0, col: '#fff' }); return false; }
  const p = aimLand(W, ang, d);
  W.tosses.push({ x0: s.x, y0: s.y, x: p.x, y: p.y, t: 0 }); W.tossCD = 0.45; s.ang = ang; s.hidden = false; SFX.throw();
  return true;
}
function useGadget(W) {
  const s = W.santa; if (!s || W.ended || W.gadgetUses <= 0) return false;
  W.gadgetUses--;
  if (W.gadget === 'decoy') { W.decoys.push({ x: s.x, y: s.y, t: 0, n: 0 }); SFX.jingle(); }
  else if (W.gadget === 'giftbox') { s.disguise = 6; SFX.wrap(); burst(W, s.x, s.y, '#2fb36f', 10, 2); }
  else if (W.gadget === 'cookie') { W.cookie++; W.decoys.push({ x: s.x, y: s.y, t: 0, n: 2 }); SFX.jingle(); W.texts.push({ x: s.x, y: s.y - 0.7, txt: 'Cookie ready', t: 0, col: '#ffcf8a' }); }
  return true;
}

function updateWorld(W, dt, input) {
  W.t += dt;
  const L = W.L, s = W.santa;
  /* doors open when anyone is near */
  for (const d of L.doors) {
    const i = d.y * L.w + d.x, cx = d.x + 0.5, cy = d.y + 0.5;
    let near = s && !W.ended && dist(s.x, s.y, cx, cy) < 1.0;
    if (!near) for (const a of W.actors) if (a.kind !== 'drone' && a.state !== 'wrapped' && a.state !== 'sleep' && dist(a.x, a.y, cx, cy) < 1.05) { near = true; break; }
    L.doorOpen[i] = near ? 0.6 : Math.max(0, L.doorOpen[i] - dt);
    d.anim = lerp(d.anim || 0, L.doorOpen[i] > 0 ? 1 : 0, Math.min(1, dt * 10));
  }
  if (s) updateSanta(W, dt, input || {});
  for (const a of W.actors) updateActor(W, a, dt);
  /* decoys */
  for (const d of W.decoys) { d.t += dt; if (d.t > 0.5 + d.n && d.n < 4) { d.n++; noise(W, d.x, d.y, 6.5, 'decoy'); SFX.jingle(); } }
  W.decoys = W.decoys.filter(d => d.t < 4.8);
  /* music boxes */
  for (const n of L.noisers) { n.cd -= dt; if (n.play > 0) { n.play -= dt; n.tick -= dt; if (n.tick <= 0) { n.tick = 1; noise(W, n.x, n.y, 7, 'music'); SFX.music(); } } }
  /* snowballs */
  for (const b of W.balls) {
    b.life -= dt; const n = 4;
    for (let k = 0; k < n && b.life > 0; k++) {
      b.x += b.vx * dt / n; b.y += b.vy * dt / n;
      const t = tileOf(L, b.x, b.y);
      if (t === WALL || t === BLOCK || (t === DOOR && !(L.doorOpen[Math.floor(b.y) * L.w + Math.floor(b.x)] > 0))) { b.life = 0; burst(W, b.x, b.y, '#e8f3ff', 6, 1.5); }
      else if (s && !W.ended && !s.hidden && dist(b.x, b.y, s.x, s.y) < 0.36) { b.life = 0; hitSanta(W); }
    }
  }
  W.balls = W.balls.filter(b => b.life > 0);
  /* thrown gifts */
  if (W.tossCD > 0) W.tossCD -= dt;
  for (const g of W.tosses) {
    g.t += dt;
    if (g.t >= 0.38 && !g.landed) {
      g.landed = true;
      const hit = L.gifts.filter(q => !q.done).sort((a, b) => dist(a.x + 0.5, a.y + 0.5, g.x, g.y) - dist(b.x + 0.5, b.y + 0.5, g.x, g.y))[0];
      if (hit && dist(hit.x + 0.5, hit.y + 0.5, g.x, g.y) < 0.9) deliverGift(W, hit);
      else { noise(W, g.x, g.y, 2.3, 'creak'); burst(W, g.x, g.y, '#e8f3ff', 8, 1.6); W.texts.push({ x: g.x, y: g.y - 0.4, txt: 'Missed', t: 0, col: '#ffcf8a' }); SFX.creak(); }
    }
  }
  W.tosses = W.tosses.filter(g => g.t < 0.5);
  for (const r of W.rings) r.t += dt; W.rings = W.rings.filter(r => r.t < 0.9);
  for (const p of W.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; } W.parts = W.parts.filter(p => p.t < p.life);
  for (const t of W.texts) t.t += dt; W.texts = W.texts.filter(t => t.t < 1.3);
  /* phase for HUD and music */
  let ph = 'calm';
  for (const a of W.actors) { if (a.state === 'alert' || a.state === 'chase' || a.state === 'point') { ph = 'alert'; break; } if (['hunt', 'investigate', 'search', 'wake'].includes(a.state)) ph = 'search'; }
  W.phase = ph;
}

function turnTo(s, a, dt) { s.ang += angDiff(s.ang, a) * (1 - Math.exp(-dt * 18)); }
function updateSanta(W, dt, inp) {
  const s = W.santa, L = W.L;
  if (s.inv > 0) s.inv -= dt;
  if (s.disguise > 0) s.disguise -= dt;
  if (W.ended) {
    if (s.exiting) s.exiting += dt; if (s.flying) s.flying += dt;
    return;
  }
  const S = W.S;
  const running = inp.run || s.runPath;
  let sp = (running ? 5.6 : 3.4) * S.sp;
  let vx = inp.kx || 0, vy = inp.ky || 0, moved = false;
  /* stick and keys: Santa eases up to speed and eases to a stop, which reads as weight without feeling slow */
  if (s.vx == null) { s.vx = 0; s.vy = 0; }
  if (vx || vy) {
    s.path = null; const m = Math.hypot(vx, vy); vx /= m; vy /= m;
    if (inp.km != null) sp *= clamp(inp.km, 0.3, 1);
    const k = 1 - Math.exp(-dt * 16); s.vx += (vx * sp - s.vx) * k; s.vy += (vy * sp - s.vy) * k;
  } else { const k = 1 - Math.exp(-dt * 22); s.vx -= s.vx * k; s.vy -= s.vy * k; if (Math.hypot(s.vx, s.vy) < 0.08) { s.vx = 0; s.vy = 0; } }
  if (!(s.path && s.path.length) && (s.vx || s.vy)) {
    const ox = s.x, oy = s.y; moveCircle(L, s, s.vx * dt, s.vy * dt);
    const ax = (s.x - ox) / dt, ay = (s.y - oy) / dt; s.vx = ax; s.vy = ay; /* lose speed into walls, keep it along them */
    moved = dist(ox, oy, s.x, s.y) > 0.001; if (moved) turnTo(s, Math.atan2(vy || ay, vx || ax), dt);
  } else if (s.path && s.path.length) {
    const p = s.path[0], d = dist(s.x, s.y, p.x, p.y);
    if (d < 0.06) { s.path.shift(); if (!s.path.length) s.runPath = false; }
    else {
      const mv = Math.min(d, sp * dt), ang = Math.atan2(p.y - s.y, p.x - s.x), ox = s.x, oy = s.y;
      moveCircle(L, s, Math.cos(ang) * mv, Math.sin(ang) * mv);
      moved = dist(ox, oy, s.x, s.y) > 0.0005; turnTo(s, ang, dt);
      if (!moved) { s.stuck = (s.stuck || 0) + dt; if (s.stuck > 0.3) { s.path = null; s.stuck = 0; } } else s.stuck = 0;
    }
  }
  s.moving = moved; s.curSp = sp;
  if (inp.aim != null) s.ang = inp.aim;
  if (moved) {
    s.still = 0; if (s.hidden) { s.hidden = false; }
    s.stepT -= dt;
    if (running) { s.noiseT -= dt; if (s.noiseT <= 0) { s.noiseT = 0.32; noise(W, s.x, s.y, 3.1 * S.noise, 'run'); SFX.run(); } }
    else if (s.stepT <= 0) { s.stepT = 0.42; SFX.step(); }
  } else s.still += dt;
  /* creaky floor */
  const ti = Math.floor(s.y) * L.w + Math.floor(s.x);
  if (ti !== s.tile) { s.tile = ti; if (L.t[ti] === CREAK) { noise(W, s.x, s.y, 3.3 * (S.noise < 1 ? 0.75 : 1), 'creak'); SFX.creak(); } }
  /* hiding spots */
  if (L.t[ti] === HIDE && !moved && s.still > 0.15 && !s.hidden && !s.hideFail) {
    const watched = W.actors.some(a => a.state === 'alert' && sees(W, a, true));
    if (watched) { s.hideFail = true; W.events.push({ t: 'hidefail' }); }
    else { s.hidden = true; SFX.hide(); W.events.push({ t: 'hide' }); }
  }
  if (L.t[ti] !== HIDE || moved) s.hideFail = false;
  /* gifts */
  for (const g of L.gifts) if (!g.done && dist(s.x, s.y, g.x + 0.5, g.y + 0.5) < 0.78) deliverGift(W, g);
  /* music boxes switch on when touched */
  for (const n of L.noisers) if (n.cd <= 0 && n.play <= 0 && dist(s.x, s.y, n.x, n.y) < 1.1) { n.play = 5; n.cd = 12; n.tick = 0; W.events.push({ t: 'music', n }); }
  /* takedowns */
  if (!s.hidden) for (const a of W.actors) {
    if (a.state === 'wrapped' || a.kind === 'drone' || a.kind === 'sleeper' || a.kind === 'walker') continue;
    const d = dist(a.x, a.y, s.x, s.y); if (d > (a.big ? 1.0 : 0.78)) continue;
    let front = Math.abs(angDiff(a.ang, Math.atan2(s.y - a.y, s.x - a.x))) < (a.sub === 'shield' ? 1.95 : a.half + 0.1);
    if (a.state === 'stun' || (a.kind === 'dog' && a.state === 'sleep')) front = a.state === 'stun';
    if (a.kind === 'dog' && W.cookie > 0) { front = false; W.cookie--; }
    if (a.state === 'stun') continue;
    if (!front) wrap(W, a);
  }
  /* exit: anywhere in front of the whole fireplace counts, once Santa has left it at least once */
  if (!s.leftSpawn && dist(s.x, s.y, L.spawn.x + 0.5, L.spawn.y + 0.5) > 1.6) s.leftSpawn = true;
  if (W.exitOpen && s.leftSpawn && atExit(L, s.x, s.y)) endLevel(W, true, 'exit');
}

function updateActor(W, a, dt) {
  const s = W.santa, L = W.L;
  a.phaseT += dt;
  if (a.state === 'wrapped') return;
  if (a.kind === 'drone') {
    const p = a.route[a.ri % a.route.length];
    if (stepTo(W, a, p.x, p.y, a.sp, dt)) a.ri = (a.ri + 1) % a.route.length;
    if (s && !W.ended && !s.hidden && !(s.disguise > 0 && !s.moving) && dist(a.x, a.y, s.x, s.y) < a.r) { a.meter += dt / 0.85; if (a.meter >= 1) { W.alarm = true; SFX.alert(); endLevel(W, false, 'camera'); } }
    else a.meter = Math.max(0, a.meter - dt);
    return;
  }
  if (a.kind === 'sleeper') return updateSleeper(W, a, dt);
  if (a.stirT > 0) { a.stirT -= dt; if (a.stirT <= 0) a.stir = 0; }
  /* vision */
  const canSee = a.state !== 'sleep' && a.state !== 'stun' && a.state !== 'wake' && sees(W, a);
  if (canSee && !['alert', 'chase', 'point'].includes(a.state)) {
    const d = dist(a.x, a.y, s.x, s.y);
    let rate = lerp(9, 2.1, clamp((d - 1) / Math.max(1, a.r - 1), 0, 1)) * W.S.det;
    if (['hunt', 'investigate', 'search'].includes(a.state)) rate *= 1.7;
    if (s.moving && (s.runPath || W.inputRun)) rate *= 1.25;
    if (a.kind === 'walker') rate *= 0.75;
    a.meter += rate * dt;
    if (a.meter >= 1) { a.meter = 1; raiseAlarm(W, a, a.kind === 'walker' ? 'scream' : a.kind === 'dog' ? 'bark' : 'guard'); }
  } else if (!canSee) a.meter = Math.max(0, a.meter - dt * 0.7);
  /* dog smell, any direction */
  if (a.kind === 'dog' && s && !W.ended && !s.hidden && a.state !== 'chase') {
    const d = dist(a.x, a.y, s.x, s.y);
    if (d < (a.state === 'sleep' ? 0.95 : STATS.dog.smell)) { a.smell = (a.smell || 0) + dt; if (a.smell > (a.state === 'sleep' ? 1.2 : 0.55)) { a.smell = 0; if (a.state === 'sleep') { a.state = 'wake'; a.timer = 0.4; a.target = { x: s.x, y: s.y }; SFX.bark(); } else { a.meter = 1; raiseAlarm(W, a, 'bark'); } } }
    else a.smell = Math.max(0, (a.smell || 0) - dt);
  }
  const sp = a.sp;
  switch (a.state) {
    case 'sleep': break;
    case 'wake': a.timer -= dt; if (a.timer <= 0) { a.state = 'patrol'; investigate(W, a, a.target.x, a.target.y, false); if (a.state === 'patrol') returnHome(W, a); } break;
    case 'post': {
      if (a.sub === 'sentry') a.ang = a.base + Math.sin(a.phaseT * 1.25) * 0.95;
      else faceTo(a, a.base + Math.sin(a.phaseT * 0.6) * 0.5, dt);
      break;
    }
    case 'patrol': {
      if (!a.route) { a.state = 'post'; break; }
      if (a.wait > 0) { a.wait -= dt; a.ang = a.lookBase + Math.sin((1.6 - a.wait) * 3.2) * 0.85; break; }
      const p = a.route[a.ri % a.route.length];
      if (stepTo(W, a, p.x, p.y, sp, dt)) { if (a.pauses.has(a.ri)) { a.wait = 1.6; a.lookBase = a.ang; } a.ri = (a.ri + 1) % a.route.length; }
      break;
    }
    case 'investigate': case 'hunt': {
      if (a.timer > 0) { a.timer -= dt; if (a.target) faceTo(a, Math.atan2(a.target.y - a.y, a.target.x - a.x), dt); break; }
      if (followPath(W, a, sp * (a.state === 'hunt' ? 1.45 : 1.05), dt)) { a.state = 'search'; a.timer = a.kind === 'dog' ? 1.5 : 2.8; a.lookBase = a.ang; }
      break;
    }
    case 'search': {
      a.timer -= dt; a.ang = a.lookBase + Math.sin(a.timer * 2.6) * 1.4;
      if (a.timer <= 0) returnHome(W, a);
      break;
    }
    case 'return': {
      if (followPath(W, a, sp, dt)) {
        if (a.route) a.state = 'patrol';
        else if (a.asleep) { a.state = 'sleep'; a.x = a.home.x; a.y = a.home.y; }
        else { a.state = 'post'; a.x = a.home.x; a.y = a.home.y; }
      }
      break;
    }
    case 'alert': {
      if (canSee) {
        a.last = { x: s.x, y: s.y }; a.lost = 0; a.path = null;
        faceTo(a, Math.atan2(s.y - a.y, s.x - a.x), dt, 2.2);
        a.fire -= dt; if (a.fire <= 0 && Math.abs(angDiff(a.ang, Math.atan2(s.y - a.y, s.x - a.x))) < 0.35) { a.fire = a.cd; shoot(W, a); }
      } else {
        a.lost += dt;
        if (!a.path) goTo(W, a, a.last.x, a.last.y);
        if (followPath(W, a, sp * 1.45, dt) || a.lost > 5) { a.state = 'search'; a.timer = 3; a.lookBase = a.ang; a.meter = 0; }
      }
      break;
    }
    case 'chase': {
      a.lost += dt;
      if (a.lost > 0.5 && s && !s.hidden && dist(a.x, a.y, s.x, s.y) < 6) { a.lost = 0; a.last = { x: s.x, y: s.y }; goTo(W, a, s.x, s.y); if (Math.random() < 0.3) { SFX.bark(); broadcast(W, s.x, s.y, 7, a); } }
      if (followPath(W, a, sp * 1.3, dt) && a.lost > 2.5) { a.state = 'search'; a.timer = 2; a.lookBase = a.ang; a.meter = 0; }
      if (s && s.hidden && a.lost > 3) { a.state = 'search'; a.timer = 2; a.lookBase = a.ang; a.meter = 0; }
      break;
    }
    case 'point': { a.timer -= dt; if (s) faceTo(a, Math.atan2(s.y - a.y, s.x - a.x), dt, 2); if (a.timer <= 0) { a.meter = 0; returnHome(W, a); } break; }
    case 'stun': { a.timer -= dt; a.ang += dt * 9; if (a.timer <= 0) { a.meter = 0.5; if (s) investigate(W, a, s.x, s.y, true); else returnHome(W, a); a.sp *= 1.12; } break; }
  }
  /* notice wrapped teammates */
  if (a.kind === 'guard' && ['patrol', 'post', 'return'].includes(a.state)) {
    for (const b of W.actors) if (b !== a && b.kind === 'guard' && b.state === 'wrapped' && !a.seenW.has(b) && seesPoint(W, a, b.x, b.y)) { a.seenW.add(b); SFX.hmm(); investigate(W, a, b.x, b.y, false); W.texts.push({ x: a.x, y: a.y - 0.8, txt: '?', t: 0, col: '#ff9a3c' }); break; }
  }
}
function updateSleeper(W, a, dt) {
  const L = W.L, s = W.santa;
  if (!a.stand) { const b = a.bed, c = []; for (let j = -1; j <= b.h; j++) for (let i = -1; i <= b.w; i++) { const x = b.x + i, y = b.y + j; if (x >= 0 && y >= 0 && x < L.w && y < L.h && guardPass(L.t[y * L.w + x]) && !((i === -1 || i === b.w) && (j === -1 || j === b.h))) c.push({ x: x + 0.5, y: y + 0.5 }); } a.stand = c[0] || { x: a.x, y: a.y }; }
  if (a.stirT > 0) { a.stirT -= dt; if (a.stirT <= 0) a.stir = 0; }
  if (a.state === 'sleep') return;
  if (a.state === 'wake') { a.timer -= dt; if (a.timer <= 0) { a.x = a.stand.x; a.y = a.stand.y; a.r = STATS.walker.r; a.half = STATS.walker.half; a.sp = STATS.walker.sp * W.sm; a.turn = 4; a.state = 'investigate'; if (!goTo(W, a, a.target.x, a.target.y)) { a.state = 'search'; a.timer = 2; a.lookBase = a.ang; } } return; }
  const canSee = ['investigate', 'search', 'tobed'].includes(a.state) && sees(W, a);
  if (canSee) { a.meter += dt * 2.2 * W.S.det; if (a.meter >= 1) { a.meter = 0; raiseAlarm(W, a, 'scream'); } } else a.meter = Math.max(0, a.meter - dt);
  if (a.state === 'investigate') { if (followPath(W, a, a.sp, dt)) { a.state = 'search'; a.timer = 2.5; a.lookBase = a.ang; } }
  else if (a.state === 'search') { a.timer -= dt; a.ang = a.lookBase + Math.sin(a.timer * 2.4) * 1.3; if (a.timer <= 0) returnHome(W, a); }
  else if (a.state === 'point') { a.timer -= dt; if (s) faceTo(a, Math.atan2(s.y - a.y, s.x - a.x), dt, 2); if (a.timer <= 0) returnHome(W, a); }
  else if (a.state === 'tobed') { if (followPath(W, a, a.sp, dt)) { a.state = 'sleep'; a.x = a.bed.x + a.bed.w / 2; a.y = a.bed.y + a.bed.h / 2; a.meter = 0; a.stir = 0; } }
}

/* level check used by the generator: Santa waiting at the fireplace must stay unseen */
function idleSafe(L) {
  const W = makeWorld(L, {});
  for (let i = 0; i < 300; i++) { updateWorld(W, 1 / 20, {}); if (W.alarm || W.ended || W.actors.some(a => a.meter > 0.3)) return false; }
  return true;
}
