/* ===== level generator: houses with rooms, doors, furniture, hiding spots, gifts and patrol routes ===== */
const FLOOR = 0, WALL = 1, BLOCK = 2, DOOR = 3, HIDE = 4, CREAK = 5;
const GW = 24, GH = 14;
const STATS = {
  patrol: { r: 4.6, half: 0.52, sp: 1.7, cd: 0.85, turn: 5 },
  sentry: { r: 5.0, half: 0.5, sp: 1.7, cd: 0.85, turn: 5 },
  sprinter: { r: 3.2, half: 0.45, sp: 3.0, cd: 0.85, turn: 8 },
  blaster: { r: 6.8, half: 0.38, sp: 1.25, cd: 0.42, turn: 2.2 },
  shield: { r: 4.4, half: 0.55, sp: 1.5, cd: 0.9, turn: 4 },
  boss: { r: 6.6, half: 0.62, sp: 1.9, cd: 0.95, turn: 4 },
  dog: { r: 2.6, half: 0.75, sp: 2.4, cd: 9, turn: 7, smell: 1.45 },
  walker: { r: 4.0, half: 0.6, sp: 1.15, cd: 9, turn: 4 },
  drone: { r: 1.45, sp: 1.6 },
};
const santaPass = t => t !== WALL && t !== BLOCK;
const guardPass = t => t !== WALL && t !== BLOCK && t !== HIDE;

function findPath(L, sx, sy, tx, ty, pass) {
  const W = L.w, H = L.h, N = W * H, start = sy * W + sx, goal = ty * W + tx;
  if (sx === tx && sy === ty) return [];
  if (!pass(L.t[goal])) return null;
  const g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const open = [start]; g[start] = 0;
  const hfn = i => { const x = i % W, y = (i / W) | 0, dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  while (open.length) {
    let bi = 0, bf = 1e9;
    for (let k = 0; k < open.length; k++) { const f = g[open[k]] + hfn(open[k]); if (f < bf) { bf = f; bi = k; } }
    const cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (cur === goal) break;
    if (closed[cur]) continue; closed[cur] = 1;
    const cx = cur % W, cy = (cur / W) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = ny * W + nx; if (closed[ni] || !pass(L.t[ni])) continue;
      if (dx && dy && (!pass(L.t[cy * W + nx]) || !pass(L.t[ny * W + cx]))) continue;
      const ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; open.push(ni); }
    }
  }
  if (came[goal] < 0) return null;
  const out = []; let c = goal; while (c !== start) { out.push({ x: c % W, y: (c / W) | 0 }); c = came[c]; }
  return out.reverse();
}
function flood(L, sx, sy, pass) {
  const W = L.w, seen = new Uint8Array(L.w * L.h), st = [sy * W + sx]; seen[st[0]] = 1; let n = 0;
  while (st.length) { const c = st.pop(); n++; const x = c % W, y = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= L.h) continue; const ni = ny * W + nx; if (!seen[ni] && pass(L.t[ni])) { seen[ni] = 1; st.push(ni); } } }
  return { n, seen };
}
/* grid ray: distance until an opaque tile (walls, furniture, closed doors) */
function castRay(L, x, y, a, maxD, doorsOpen) {
  const dx = Math.cos(a), dy = Math.sin(a);
  let mx = Math.floor(x), my = Math.floor(y);
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const tdx = Math.abs(1 / (dx || 1e-9)), tdy = Math.abs(1 / (dy || 1e-9));
  let tx = (dx > 0 ? mx + 1 - x : x - mx) * tdx, ty = (dy > 0 ? my + 1 - y : y - my) * tdy, d = 0;
  while (d < maxD) {
    if (tx < ty) { d = tx; tx += tdx; mx += sx; } else { d = ty; ty += tdy; my += sy; }
    if (d >= maxD) return maxD;
    if (mx < 0 || my < 0 || mx >= L.w || my >= L.h) return d;
    const t = L.t[my * L.w + mx];
    if (t === WALL || t === BLOCK) return d;
    if (t === DOOR && !doorsOpen && !(L.doorOpen && L.doorOpen[my * L.w + mx] > 0)) return d;
  }
  return maxD;
}
function losClear(L, ax, ay, bx, by, doorsOpen) { const d = dist(ax, ay, bx, by); if (d < 0.01) return true; return castRay(L, ax, ay, Math.atan2(by - ay, bx - ax), d, doorsOpen) >= d - 0.01; }

const THEMES = {
  garden: { name: 'Snowy Garden', rooms: ['yard'], hide: 'bush', bed: 'bench', music: 'chimes', creak: 'crunch' },
  mansion: { name: 'The Mansion', rooms: ['ballroom', 'bedroom', 'kitchen', 'bedroom', 'study'], hide: 'wardrobe', bed: 'bed', music: 'gramophone', creak: 'board' },
  gallery: { name: 'Gallery', rooms: ['gallery', 'lounge', 'gallery', 'vault'], hide: 'curtain', bed: 'armchair', music: 'radio', creak: 'parquet' },
  roof: { name: 'Rooftop', rooms: ['roof'], hide: 'crate', bed: 'armchair', music: 'radio', creak: 'tile' },
};

function genLevel(spec, seed, validate) {
  for (let a = 0; a < 80; a++) {
    const L = tryGen(spec, seed + a * 7919, a > 40);
    if (L && (!validate || validate(L))) { L.seed = seed + a * 7919; return L; }
  }
  const easier = JSON.parse(JSON.stringify(spec)); easier.g = Object.assign({}, spec.g);
  for (const k of ['S', 'B', 'R', 'H', 'F', 'W']) if (easier.g[k] > 0) { easier.g[k]--; break; }
  return genLevel(easier, seed + 13, validate);
}

function tryGen(spec, seed, relaxed) {
  const R = RNG(seed), th = THEMES[spec.theme];
  const L = { w: GW, h: GH, t: new Uint8Array(GW * GH), part: new Uint8Array(GW * GH), res: new Uint8Array(GW * GH), furn: [], rooms: [], doors: [], gaps: [], gifts: [], hides: [], noisers: [], actors: [], theme: spec.theme, spec };
  const W = GW, idx = (x, y) => y * W + x, T = (x, y) => (x < 0 || y < 0 || x >= W || y >= GH) ? WALL : L.t[idx(x, y)];
  for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === GH - 1) L.t[idx(x, y)] = WALL;
  /* rooms by splitting */
  let rooms = [{ x: 1, y: 1, w: W - 2, h: GH - 2 }];
  const want = spec.theme === 'roof' ? 1 : spec.rooms;
  let guard = 0;
  while (rooms.length < want && guard++ < 60) {
    rooms.sort((a, b) => b.w * b.h - a.w * a.h);
    const r = rooms.find(r => r.w >= 9 || r.h >= 8); if (!r) break;
    const vert = r.w >= 9 && (r.h < 8 || r.w / r.h > 1.15 || R() < 0.35);
    const span = vert ? r.w : r.h, k = R.int(4, span - 5), wpos = (vert ? r.x : r.y) + k;
    const e1 = vert ? T(wpos, r.y - 1) : T(r.x - 1, wpos), e2 = vert ? T(wpos, r.y + r.h) : T(r.x + r.w, wpos);
    if (e1 !== WALL || e2 !== WALL) continue;
    const len = vert ? r.h : r.w;
    for (let i = 0; i < len; i++) { const x = vert ? wpos : r.x + i, y = vert ? r.y + i : wpos; L.t[idx(x, y)] = WALL; L.part[idx(x, y)] = 1; }
    const nd = len >= 9 && R() < 0.5 ? 2 : 1, used = [];
    for (let d = 0; d < nd; d++) {
      let p, tries = 0;
      do { p = R.int(1, len - 2); tries++; } while (used.some(u => Math.abs(u - p) < 3) && tries < 20);
      used.push(p);
      const x = vert ? wpos : r.x + p, y = vert ? r.y + p : wpos;
      if (spec.theme === 'garden') {
        L.t[idx(x, y)] = FLOOR; L.gaps.push({ x, y });
        const x2 = vert ? x : x + 1, y2 = vert ? y + 1 : y;
        if (p + 1 <= len - 2) { L.t[idx(x2, y2)] = FLOOR; L.gaps.push({ x: x2, y: y2 }); }
      } else { L.t[idx(x, y)] = DOOR; L.doors.push({ x, y, vert }); }
    }
    rooms.splice(rooms.indexOf(r), 1);
    if (vert) rooms.push({ x: r.x, y: r.y, w: k, h: r.h }, { x: wpos + 1, y: r.y, w: r.w - k - 1, h: r.h });
    else rooms.push({ x: r.x, y: r.y, w: r.w, h: k }, { x: r.x, y: wpos + 1, w: r.w, h: r.h - k - 1 });
  }
  for (const d of [...L.doors, ...L.gaps]) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = d.x + dx, y = d.y + dy; if (x > 0 && y > 0 && x < W - 1 && y < GH - 1) L.res[idx(x, y)] = 1; }
  /* fireplace and spawn on the left wall */
  const leftRooms = rooms.filter(r => r.x === 1 && r.h >= 3);
  const fr = R.pick(leftRooms.length ? leftRooms : rooms);
  const fy = R.int(fr.y + 1, Math.max(fr.y + 1, fr.y + fr.h - 2));
  L.fire = { x: 0, y: fy }; L.spawn = { x: 1, y: fy };
  for (let y = fy - 1; y <= fy + 1; y++) for (let x = 1; x <= 3; x++) if (y > 0 && y < GH - 1) L.res[idx(x, y)] = 2;
  const pool = th.rooms.slice();
  rooms.forEach((r, i) => { r.type = r === fr ? (spec.theme === 'mansion' ? 'hall' : th.rooms[0]) : pool[(i + R.int(0, 3)) % pool.length]; r.id = i; });
  L.rooms = rooms;
  const walkCount = () => { let n = 0; for (let i = 0; i < L.t.length; i++) if (santaPass(L.t[i])) n++; return n; };
  const connected = () => {
    const a = flood(L, L.spawn.x, L.spawn.y, santaPass); if (a.n !== walkCount()) return false;
    const b = flood(L, L.spawn.x, L.spawn.y, guardPass); let n = 0; for (let i = 0; i < L.t.length; i++) if (guardPass(L.t[i])) n++; return b.n === n;
  };
  const roomOf = (x, y) => rooms.find(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h);
  function canBlock(x, y, w, h, mode, r) {
    if (x < r.x || y < r.y || x + w > r.x + r.w || y + h > r.y + r.h) return false;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = idx(x + i, y + j); if (L.t[c] !== FLOOR || L.res[c]) return false; }
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      if (i >= 0 && j >= 0 && i < w && j < h) continue;
      const t = T(x + i, y + j);
      if (t === BLOCK || t === HIDE) return false;
      if (mode === 'free' && t === WALL) return false;
    }
    if (mode === 'wall') {
      const rowW = yy => { for (let i = 0; i < w; i++) if (T(x + i, yy) !== WALL) return false; return true; };
      const colW = xx => { for (let j = 0; j < h; j++) if (T(xx, y + j) !== WALL) return false; return true; };
      if (!(rowW(y - 1) || rowW(y + h) || colW(x - 1) || colW(x + w))) return false;
    }
    return true;
  }
  function place(r, w, h, kind, mode, tries = 40) {
    for (let k = 0; k < tries; k++) {
      const ww = (k % 2 && w !== h) ? h : w, hh = (k % 2 && w !== h) ? w : h;
      const x = R.int(r.x, r.x + r.w - ww), y = R.int(r.y, r.y + r.h - hh);
      if (!canBlock(x, y, ww, hh, mode, r)) continue;
      for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) L.t[idx(x + i, y + j)] = BLOCK;
      if (!connected()) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) L.t[idx(x + i, y + j)] = FLOOR; continue; }
      const f = { x, y, w: ww, h: hh, kind, room: r.id, v: R() }; L.furn.push(f); return f;
    }
    return null;
  }
  /* beds first, one per sleeper */
  const g = spec.g || {}, beds = [];
  const bedRooms = rooms.filter(r => r !== fr && (r.type === 'bedroom' || r.type === 'lounge' || r.type === 'yard'));
  for (let i = 0; i < (g.Z || 0); i++) {
    const r = bedRooms.length ? bedRooms[i % bedRooms.length] : R.pick(rooms.filter(q => q !== fr).length ? rooms.filter(q => q !== fr) : rooms);
    const f = th.bed === 'armchair' ? place(r, 1, 1, 'armchair', 'wall') : place(r, 2, 1, th.bed, th.bed === 'bench' ? 'free' : 'wall');
    if (f) beds.push(f);
  }
  /* furniture by room type */
  for (const r of rooms) {
    const a = r.w * r.h, n = Math.max(1, Math.round(a / 26));
    const P = (w, h, k, m, c = 1) => { for (let i = 0; i < c; i++) place(r, w, h, k, m); };
    switch (r.type) {
      case 'yard': P(2, 1, 'hedge', 'free', Math.ceil(n * 0.7)); P(1, 1, 'snowman', 'free', 1); P(1, 1, 'lamp', 'free', R() < 0.6 ? 1 : 0); if (a > 45 && R() < 0.5) P(2, 2, 'fountain', 'free'); P(2, 2, 'pine', 'free', a > 60 ? 1 : 0); break;
      case 'hall': P(1, 1, 'plant', 'wall', 1); P(2, 1, 'sofa', 'wall', a > 30 ? 1 : 0); P(1, 1, 'table', 'free', a > 40 ? 1 : 0); break;
      case 'ballroom': P(2, 2, 'tree', 'free', 1); P(1, 1, 'table', 'free', Math.max(1, n - 1)); P(2, 1, 'sofa', 'wall', 1); if (a > 50) P(2, 2, 'piano', 'wall'); break;
      case 'bedroom': if (!beds.some(b => b.room === r.id)) P(2, 1, 'bed', 'wall'); P(1, 1, 'dresser', 'wall', 1); P(1, 1, 'plant', 'wall', a > 30 ? 1 : 0); break;
      case 'kitchen': P(3, 1, 'counter', 'wall', 1); P(2, 1, 'counter', 'wall', 1); P(2, 1, 'island', 'free', a > 30 ? 1 : 0); break;
      case 'study': P(2, 1, 'shelf', 'wall', 2); P(2, 1, 'desk', 'free', 1); break;
      case 'gallery': P(2, 1, 'case', 'free', Math.max(1, n)); P(1, 1, 'statue', 'free', 2); break;
      case 'lounge': P(2, 1, 'sofa', 'wall', 1); P(1, 1, 'plant', 'wall', 1); P(1, 1, 'case', 'free', 1); break;
      case 'vault': P(1, 1, 'statue', 'free', 2); P(2, 2, 'case', 'free', 1); break;
      case 'roof': P(1, 1, 'stack', 'free', 6); P(2, 1, 'stack', 'free', 3); P(1, 1, 'vent', 'free', 3); break;
    }
  }
  /* noise makers that Santa can switch on */
  for (let i = 0; i < (spec.music || 0); i++) { const r = R.pick(rooms.filter(q => q !== fr).length ? rooms.filter(q => q !== fr) : rooms); const f = place(r, 1, 1, th.music, 'wall'); if (f) L.noisers.push({ x: f.x + 0.5, y: f.y + 0.5, kind: th.music, play: 0, cd: 0, f }); }
  /* hiding spots */
  let hn = spec.hides ?? 2, ht = 0;
  while (hn > 0 && ht++ < 200) {
    const r = R.pick(rooms), x = R.int(r.x, r.x + r.w - 1), y = R.int(r.y, r.y + r.h - 1), c = idx(x, y);
    if (L.t[c] !== FLOOR || L.res[c]) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => T(x + dx, y + dy) === WALL && !L.part[idx(clamp(x + dx, 0, W - 1), clamp(y + dy, 0, GH - 1))] || T(x + dx, y + dy) === WALL)) continue;
    let bad = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = T(x + i, y + j); if (t === BLOCK || t === HIDE || t === DOOR) bad = true; }
    if (bad) continue;
    L.t[c] = HIDE; if (!connected()) { L.t[c] = FLOOR; continue; }
    const wallDir = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([dx, dy]) => T(x + dx, y + dy) === WALL) || [0, -1];
    L.hides.push({ x, y, kind: th.hide, wd: wallDir }); hn--;
  }
  /* gifts: required (red) and bonus (gold) */
  const giftOK = (x, y) => {
    const c = idx(x, y); if (L.t[c] !== FLOOR || L.res[c] === 2) return false;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => T(x + dx, y + dy) === DOOR || L.gaps.some(q => q.x === x + dx && q.y === y + dy))) return false;
    if (L.gifts.some(q => dist(q.x, q.y, x, y) < 3)) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const t = T(x + dx, y + dy); return t === WALL || t === BLOCK; });
  };
  const furnAt = (x, y) => L.furn.find(f => x >= f.x && y >= f.y && x < f.x + f.w && y < f.y + f.h);
  const giftKind = (x, y) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = furnAt(x + dx, y + dy); if (f) return ['bed', 'bench', 'armchair'].includes(f.kind) ? 'bed' : (f.kind === 'tree' || f.kind === 'pine') ? 'tree' : 'box'; } return 'stocking'; };
  const addGift = (x, y, req) => { L.gifts.push({ x, y, req, done: false, kind: giftKind(x, y) }); };
  const want2 = [...Array(spec.type === 'deliver' ? spec.req || 2 : 0).fill(true), ...Array(spec.bonus || 0).fill(false)];
  for (const b of beds) { if (!want2.length) break; const cand = []; for (let j = -1; j <= b.h; j++) for (let i = -1; i <= b.w; i++) if (giftOK(b.x + i, b.y + j) && (i === -1 || j === -1 || i === b.w || j === b.h) && !((i === -1 || i === b.w) && (j === -1 || j === b.h))) cand.push([b.x + i, b.y + j]); if (cand.length) { const [x, y] = R.pick(cand); addGift(x, y, want2.shift()); } }
  let gt = 0;
  while (want2.length && gt++ < 400) {
    const x = R.int(1, W - 2), y = R.int(1, GH - 2);
    if (!giftOK(x, y)) continue;
    if (dist(x, y, L.spawn.x, L.spawn.y) < (gt < 250 ? 6 : 3)) continue;
    addGift(x, y, want2.shift());
  }
  if (want2.some(v => v) && !relaxed) return null;
  /* creaky floor (Robbery Bob style traps) */
  let cn = spec.creak || 0, ct = 0;
  while (cn > 0 && ct++ < 300) {
    const x = R.int(1, W - 2), y = R.int(1, GH - 2), c = idx(x, y);
    if (L.t[c] !== FLOOR || L.res[c] === 2 || L.gifts.some(q => q.x === x && q.y === y)) continue;
    const nearDoor = L.res[c] === 1; if (!nearDoor && R() < 0.5) continue;
    L.t[c] = CREAK; cn--;
  }
  /* patrol routes and actors */
  const sc = { x: L.spawn.x + 0.5, y: L.spawn.y + 0.5 };
  const safe = (x, y, r) => { const d = dist(x + 0.5, y + 0.5, sc.x, sc.y); if (d < 3.4) return false; if (d < r + 1.7 && losClear(L, x + 0.5, y + 0.5, sc.x, sc.y, true)) return false; return true; };
  const gtiles = []; for (let y = 1; y < GH - 1; y++) for (let x = 1; x < W - 1; x++) if (guardPass(L.t[idx(x, y)])) gtiles.push({ x, y });
  const takenPost = [];
  function route(r, nW, span, multiRoom) {
    for (let k = 0; k < 40; k++) {
      const a = R.pick(gtiles); if (!safe(a.x, a.y, r)) continue;
      const wps = [a];
      for (let i = 1; i < nW; i++) {
        const c = gtiles.filter(t => { const m = Math.abs(t.x - a.x) + Math.abs(t.y - a.y); return m >= 3 && m <= span && safe(t.x, t.y, r) && (multiRoom || roomOf(t.x, t.y) === roomOf(a.x, a.y)); });
        if (!c.length) break; wps.push(R.pick(c));
      }
      if (wps.length < Math.min(2, nW)) continue;
      const seq = nW === 2 ? [wps[0], wps[1], wps[0]] : [...wps, wps[0]];
      const path = [{ x: wps[0].x, y: wps[0].y }], pause = [0]; let ok = true;
      for (let i = 1; i < seq.length; i++) {
        const p = findPath(L, seq[i - 1].x, seq[i - 1].y, seq[i].x, seq[i].y, guardPass);
        if (!p || !p.length) { ok = false; break; }
        for (const s of p) { if (!safe(s.x, s.y, r)) { ok = false; break; } path.push(s); }
        if (!ok) break; pause.push(path.length - 1);
      }
      if (!ok || path.length < 6 || path.length > 70) continue;
      path.pop();
      return { route: path.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 })), pauses: pause.filter(i => i < path.length) };
    }
    return null;
  }
  function post(r) {
    for (let k = 0; k < 60; k++) {
      const a = R.pick(gtiles); if (!safe(a.x, a.y, r) || takenPost.some(p => dist(p.x, p.y, a.x, a.y) < 3)) continue;
      let best = 0, ba = 0; for (let i = 0; i < 16; i++) { const an = i * TAU / 16, d = castRay(L, a.x + 0.5, a.y + 0.5, an, 12, true); if (d > best) { best = d; ba = an; } }
      if (best < 3) continue;
      takenPost.push(a); return { x: a.x + 0.5, y: a.y + 0.5, ang: ba };
    }
    return null;
  }
  const add = (kind, sub, o) => { if (!o) return false; L.actors.push(Object.assign({ kind, sub }, o)); return true; };
  let fail = 0;
  const need = (ok) => { if (!ok) fail++; };
  for (let i = 0; i < (g.P || 0); i++) need(add('guard', 'patrol', route(STATS.patrol.r, R.int(2, 4), 9, R() < 0.5)));
  for (let i = 0; i < (g.S || 0); i++) need(add('guard', 'sentry', post(STATS.sentry.r)));
  for (let i = 0; i < (g.R || 0); i++) need(add('guard', 'sprinter', route(STATS.sprinter.r, R.int(3, 4), 14, true)));
  for (let i = 0; i < (g.B || 0); i++) need(add('guard', 'blaster', route(STATS.blaster.r, 2, 7, false)));
  for (let i = 0; i < (g.H || 0); i++) need(add('guard', 'shield', route(STATS.shield.r, R.int(2, 3), 9, true)));
  for (let i = 0; i < (g.D || 0); i++) need(add('dog', 'dog', route(3.6, 3, 10, true)));
  for (let i = 0; i < (g.W || 0); i++) need(add('walker', 'walker', route(STATS.walker.r, 3, 14, true)));
  for (let i = 0; i < (g.d || 0); i++) { const p = post(5); need(add('dog', 'dog', p && { x: p.x, y: p.y, ang: p.ang, asleep: true })); }
  beds.forEach(b => add('sleeper', 'sleeper', { x: b.x + b.w / 2, y: b.y + b.h / 2, bed: b, ang: 0 }));
  if (spec.boss) {
    let rt = null; for (let k = 0; k < 30 && !rt; k++) rt = route(STATS.boss.r, 4, 12, false);
    need(add('guard', 'boss', rt && Object.assign(rt, { hp: spec.boss.hp, name: spec.boss.name })));
  }
  for (let i = 0; i < (g.F || 0); i++) {
    let ok = false;
    for (let k = 0; k < 40 && !ok; k++) {
      const x0 = R.int(2, W - 7), y0 = R.int(2, GH - 5), x1 = R.int(x0 + 3, Math.min(W - 3, x0 + 9)), y1 = R.int(y0 + 2, Math.min(GH - 3, y0 + 6));
      const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
      let good = true; for (let s = 0; s < 4 && good; s++) { const a = pts[s], b = pts[(s + 1) % 4]; for (let u = 0; u <= 1; u += 0.1) if (dist(lerp(a.x, b.x, u), lerp(a.y, b.y, u), sc.x, sc.y) < 4.2) good = false; }
      if (!good) continue;
      if (R() < 0.5) pts.reverse();
      ok = add('drone', 'drone', { route: pts, pauses: [] });
    }
    need(ok);
  }
  if (fail && !relaxed) return null;
  if (spec.type === 'takedown' && !L.actors.some(a => a.kind === 'guard')) return null;
  if (spec.boss && !L.actors.some(a => a.sub === 'boss')) return null;
  /* every gift must be reachable */
  const fl = flood(L, L.spawn.x, L.spawn.y, santaPass);
  if (L.gifts.some(q => !fl.seen[idx(q.x, q.y)])) return null;
  /* extra cover: more mid-sized hiding spots and props, placed with their own random stream
     so the rooms, gifts and patrols stay exactly as before */
  const RX = RNG((seed ^ 0x51f15e) >>> 0), busy = new Uint8Array(W * GH);
  const mark = (x, y, rad = 0) => { for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) { const xx = Math.floor(x) + i, yy = Math.floor(y) + j; if (xx >= 0 && yy >= 0 && xx < W && yy < GH) busy[idx(xx, yy)] = 1; } };
  for (const a of L.actors) { if (a.route) for (const q of a.route) mark(q.x, q.y); else if (a.bed) mark(a.x, a.y, 1); else mark(a.x, a.y, 2); }
  for (const q of L.gifts) mark(q.x, q.y, 1);
  for (const q of L.noisers) mark(q.x, q.y, 1);
  for (const d of L.doors) mark(d.x, d.y, 1);
  for (const q of L.gaps) mark(q.x, q.y, 1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < W; x++) if (dist(x, y, L.spawn.x, L.spawn.y) < 2.6 || L.res[idx(x, y)]) busy[idx(x, y)] = 1;
  const nearSolid = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const t = T(x + dx, y + dy); return t === WALL || t === BLOCK; });
  const XH = { garden: ['bush'], mansion: ['wardrobe', 'bookcase', 'bigplant'], gallery: ['curtain', 'bigplant', 'lounger'], roof: ['crate'] }[spec.theme] || [th.hide];
  let xh = 2 + Math.floor(rooms.length / 2), xt = 0;
  while (xh > 0 && xt++ < 300) {
    const x = RX.int(1, W - 2), y = RX.int(1, GH - 2), c = idx(x, y);
    if (L.t[c] !== FLOOR || busy[c] || !nearSolid(x, y)) continue;
    if (L.hides.some(h => Math.abs(h.x - x) + Math.abs(h.y - y) < 4)) continue;
    L.t[c] = HIDE; if (!connected()) { L.t[c] = FLOOR; continue; }
    const wd = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([dx, dy]) => T(x + dx, y + dy) === WALL) || [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([dx, dy]) => T(x + dx, y + dy) === BLOCK) || [0, -1];
    L.hides.push({ x, y, kind: RX.pick(XH), wd, extra: true }); mark(x, y, 1); xh--;
  }
  /* the first hiding spots get the same variety */
  for (const h of L.hides) if (!h.extra && XH.length > 1 && RX() < 0.5) h.kind = RX.pick(XH);
  const XF = { garden: ['snowman', 'lamp', 'giftstack'], mansion: ['flamp', 'chair', 'dresser', 'plant', 'stool'], gallery: ['plant', 'chair', 'flamp', 'statue'], roof: ['vent', 'stack'] }[spec.theme] || [];
  let xf = Math.min(5, Math.round(rooms.reduce((n, r) => n + r.w * r.h, 0) / 55)), ft = 0;
  while (xf > 0 && ft++ < 300) {
    const x = RX.int(1, W - 2), y = RX.int(1, GH - 2), c = idx(x, y);
    if (L.t[c] !== FLOOR || busy[c]) continue;
    let bad = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const t = T(x + i, y + j); if (t === DOOR || t === HIDE) bad = true; }
    if (bad) continue;
    L.t[c] = BLOCK; if (!connected()) { L.t[c] = FLOOR; continue; }
    L.furn.push({ x, y, w: 1, h: 1, kind: RX.pick(XF), room: (roomOf(x, y) || {}).id, v: RX(), extra: true }); mark(x, y, 1); xf--;
  }
  return L;
}

/* rotate a landscape level into portrait (swap x and y) */
function transposeLevel(L) {
  const W = L.w, H = L.h, t = new Uint8Array(W * H), part = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { t[x * H + y] = L.t[y * W + x]; part[x * H + y] = L.part[y * W + x]; }
  const sw = o => { const v = o.x; o.x = o.y; o.y = v; if (o.w !== undefined) { const q = o.w; o.w = o.h; o.h = q; } };
  const N = Object.assign({}, L, { w: H, h: W, t, part, transposed: !L.transposed });
  N.furn = L.furn.map(f => { const n = Object.assign({}, f); sw(n); return n; });
  N.rooms = L.rooms.map(f => { const n = Object.assign({}, f); sw(n); return n; });
  N.doors = L.doors.map(d => ({ x: d.y, y: d.x, vert: !d.vert }));
  N.gaps = L.gaps.map(d => ({ x: d.y, y: d.x }));
  N.gifts = L.gifts.map(d => Object.assign({}, d, { x: d.y, y: d.x }));
  N.hides = L.hides.map(d => Object.assign({}, d, { x: d.y, y: d.x, wd: [d.wd[1], d.wd[0]] }));
  N.fire = { x: L.fire.y, y: L.fire.x }; N.spawn = { x: L.spawn.y, y: L.spawn.x };
  const fmap = new Map(L.furn.map((f, i) => [f, N.furn[i]]));
  N.noisers = L.noisers.map(n => Object.assign({}, n, { x: n.y, y: n.x, f: fmap.get(n.f) }));
  N.actors = L.actors.map(a => {
    const n = Object.assign({}, a);
    if (a.x !== undefined) { n.x = a.y; n.y = a.x; }
    if (a.ang !== undefined) n.ang = Math.PI / 2 - a.ang;
    if (a.route) n.route = a.route.map(p => ({ x: p.y, y: p.x }));
    if (a.bed) n.bed = fmap.get(a.bed);
    return n;
  });
  return N;
}
