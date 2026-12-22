/* ===== drawing: a 2.5D angled view (walls and furniture have height, characters stand up), all code-drawn ===== */
const LIGHTS = ['#ff5a5f', '#ffd166', '#5ad1ff', '#7ee081', '#ff8ad8'];
const WH = 0.62; /* wall height in tiles */
const TH = {
  garden: { bg: '#0a1020', f1: '#2b3b60', f2: '#30426a', wTop: '#6b7499', wFace: '#454d70', wDark: '#363d5c', pTop: '#2f8a57', pFace: '#1f6040', pDark: '#174a31', snow: 1 },
  mansion: { bg: '#0a0d1a', f1: '#3d2e2b', f2: '#372925', wTop: '#5a4a6a', wFace: '#6b2c45', wDark: '#3a2418', pTop: '#5a4a6a', pFace: '#6b2c45', pDark: '#3a2418', stripe: '#5c253b', crown: '#c9a24a' },
  gallery: { bg: '#0a0d1a', f1: '#3a3d56', f2: '#30334b', wTop: '#5c607e', wFace: '#8f897a', wDark: '#5b4e40', pTop: '#5c607e', pFace: '#8f897a', pDark: '#5b4e40', frames: 1 },
  roof: { bg: '#060a14', f1: '#4b3545', f2: '#54394b', wTop: '#5d4c5e', wFace: '#3b2f3d', wDark: '#2b222d', pTop: '#5d4c5e', pFace: '#3b2f3d', pDark: '#2b222d', snow: 1 },
};
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function circ(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } }
function ell(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, Math.max(0.001, rx), Math.max(0.001, ry), 0, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } }
const OUT = 'rgba(8,10,22,.55)';
function stroke(c, w = 0.03) { c.strokeStyle = OUT; c.lineWidth = w; c.stroke(); }
/* a box standing on footprint (x,y,w,h), H tall: front face then top face */
function box3(c, x, y, w, h, H, top, face, ol = true) {
  c.fillStyle = face; c.fillRect(x, y + h - H, w, H); if (ol) { c.beginPath(); c.rect(x, y + h - H, w, H); stroke(c); }
  c.fillStyle = top; c.fillRect(x, y - H, w, h); if (ol) { c.beginPath(); c.rect(x, y - H, w, h); stroke(c); }
}
const tileAt = (L, x, y) => (x < 0 || y < 0 || x >= L.w || y >= L.h) ? -1 : L.t[y * L.w + x];
const wallH = (L, x, y) => y === L.h - 1 ? 0.3 : WH;
const furnBase = f => f.y + f.h - 1;

/* ----- static layers: one floor picture + one strip per row for things that stand up ----- */
const MARG = 1.8;
function buildStatic(L, ts) {
  const P = TH[L.theme], R = RNG(L.seed || 7);
  const fl = document.createElement('canvas'); fl.width = Math.ceil(L.w * ts); fl.height = Math.ceil(L.h * ts);
  const c = fl.getContext('2d'); c.scale(ts, ts); c.fillStyle = P.bg; c.fillRect(0, 0, L.w, L.h);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const t = L.t[y * L.w + x]; if (t === WALL) continue;
    const room = L.rooms.find(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h);
    const kitchen = room && room.type === 'kitchen';
    let col = P.f1;
    if (L.theme === 'gallery' || kitchen) col = (x + y) % 2 ? P.f1 : P.f2;
    else col = (L.transposed ? x : y) % 2 ? P.f1 : P.f2;
    if (kitchen) col = (x + y) % 2 ? '#3a4060' : '#2f3450';
    c.fillStyle = col; c.fillRect(x, y, 1.01, 1.01);
    if (L.theme === 'mansion' && !kitchen) { c.fillStyle = 'rgba(0,0,0,.22)'; const o = ((L.transposed ? y : x) * 0.37 + (L.transposed ? x : y) * 0.61) % 1; if (L.transposed) c.fillRect(x, y + o, 1, 0.03); else c.fillRect(x + o, y, 0.03, 1); c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(x, y, 1, 0.04); }
    if (L.theme === 'garden' || L.theme === 'roof') for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(225,238,255,.12)'; c.fillRect(x + R(), y + R(), 0.05, 0.05); }
    if (L.theme === 'roof') { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y + 0.85, 1, 0.15); }
  }
  for (const r of L.rooms) {
    if (r.type === 'ballroom' && r.w > 4 && r.h > 4) { c.fillStyle = '#5a2344'; rr(c, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 0.2); c.fill(); c.strokeStyle = '#d7a640'; c.lineWidth = 0.06; rr(c, r.x + 1.2, r.y + 1.2, r.w - 2.4, r.h - 2.4, 0.15); c.stroke(); }
    if ((r.type === 'bedroom' || r.type === 'lounge') && r.w > 3 && r.h > 3) { c.fillStyle = '#34427a'; rr(c, r.x + r.w / 2 - 1.5, r.y + r.h / 2 - 1, 3, 2, 0.4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 0.04; rr(c, r.x + r.w / 2 - 1.35, r.y + r.h / 2 - 0.85, 2.7, 1.7, 0.3); c.stroke(); }
    if (r.type === 'hall' && r.w > 4 && r.h > 2) { c.fillStyle = '#4d2440'; c.fillRect(r.x + 0.5, r.y + r.h / 2 - 0.6, r.w - 1, 1.2); }
  }
  /* hearth rug in front of the fireplace */
  c.fillStyle = '#6b2a2a'; rr(c, L.spawn.x + 0.05, L.spawn.y + 0.05, 0.9, 0.9, 0.2); c.fill(); c.strokeStyle = '#d7a640'; c.lineWidth = 0.04; rr(c, L.spawn.x + 0.15, L.spawn.y + 0.15, 0.7, 0.7, 0.15); c.stroke();
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.t[y * L.w + x] === CREAK) {
    if (L.theme === 'garden') { c.fillStyle = 'rgba(225,238,255,.32)'; rr(c, x + 0.06, y + 0.06, 0.88, 0.88, 0.3); c.fill(); for (let k = 0; k < 9; k++) circ(c, x + 0.18 + R() * 0.64, y + 0.18 + R() * 0.64, 0.04 + R() * 0.05, 'rgba(255,255,255,.75)'); c.strokeStyle = 'rgba(160,200,255,.6)'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.25, y + 0.3); c.lineTo(x + 0.5, y + 0.5); c.lineTo(x + 0.75, y + 0.35); c.stroke(); }
    else { c.fillStyle = L.theme === 'roof' ? '#6a4a58' : '#5a4632'; c.save(); c.translate(x + 0.5, y + 0.5); c.rotate(0.12); c.fillRect(-0.45, -0.28, 0.9, 0.56); c.restore(); c.strokeStyle = '#ffb46b'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(x + 0.18, y + 0.45); c.lineTo(x + 0.45, y + 0.6); c.lineTo(x + 0.62, y + 0.42); c.lineTo(x + 0.82, y + 0.55); c.stroke(); }
  }
  /* soft shadows of everything that stands up */
  c.fillStyle = 'rgba(0,0,0,.28)';
  for (const f of L.furn) { rr(c, f.x + 0.12, f.y + 0.1, f.w, f.h, 0.2); c.fill(); }
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.t[y * L.w + x] === WALL && tileAt(L, x, y + 1) !== WALL && tileAt(L, x, y + 1) !== -1) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + 1, 1, 0.22); }
  const rows = [];
  for (let r = 0; r < L.h; r++) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(L.w * ts); cv.height = Math.ceil((MARG + 1) * ts);
    const rc = cv.getContext('2d'); rc.scale(ts, ts); rc.translate(0, MARG - r);
    for (let x = 0; x < L.w; x++) if (L.t[r * L.w + x] === WALL) drawWall(rc, L, x, r, R);
    if (L.fire.y === r) drawFireplace(rc, L);
    for (const h of L.hides) if (h.y === r) drawHide3(rc, h, L);
    for (const f of L.furn) if (furnBase(f) === r) drawFurn3(rc, f, L);
    rows.push(cv);
  }
  return { floor: fl, rows, ts };
}
function drawWall(c, L, x, y, R) {
  const P = TH[L.theme], i = y * L.w + x, part = L.part[i], H = wallH(L, x, y);
  const below = tileAt(L, x, y + 1), face = below !== WALL;
  const top = part ? P.pTop : P.wTop, fc = part ? P.pFace : P.wFace, dk = part ? P.pDark : P.wDark;
  if (face) {
    c.fillStyle = fc; c.fillRect(x, y + 1 - H, 1.01, H);
    if (L.theme === 'mansion') { c.fillStyle = P.stripe; for (let k = 0; k < 4; k++) c.fillRect(x + 0.1 + k * 0.25, y + 1 - H, 0.08, H); c.fillStyle = P.crown; c.fillRect(x, y + 1 - H, 1.01, 0.05); }
    if (L.theme === 'gallery' && (x * 7 + y * 3) % 5 === 0 && H > 0.5) { c.fillStyle = '#c9a24a'; c.fillRect(x + 0.2, y + 1 - H + 0.1, 0.6, 0.32); c.fillStyle = ['#3a6ea5', '#a5463a', '#3aa56e'][(x + y) % 3]; c.fillRect(x + 0.26, y + 1 - H + 0.15, 0.48, 0.22); }
    if (part && L.theme === 'garden') { for (let k = 0; k < 4; k++) circ(c, x + 0.15 + k * 0.24, y + 1 - H + 0.15 + (k % 2) * 0.2, 0.09, '#2a7a4e'); }
    else if (L.theme === 'garden' || L.theme === 'roof') { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x, y + 1 - H / 2); c.lineTo(x + 1, y + 1 - H / 2); c.moveTo(x + (y % 2 ? 0.3 : 0.7), y + 1 - H); c.lineTo(x + (y % 2 ? 0.3 : 0.7), y + 1 - H / 2); c.stroke(); }
    c.fillStyle = dk; c.fillRect(x, y + 1 - 0.09, 1.01, 0.09);
    if (y === 0 && L.theme !== 'garden' && L.theme !== 'roof' && x % 6 === 3 && H > 0.5) { c.fillStyle = '#16305a'; c.fillRect(x + 0.12, y + 1 - H + 0.1, 0.76, H - 0.24); c.fillStyle = '#e8f1ff'; for (let s = 0; s < 5; s++) circ(c, x + 0.2 + R() * 0.6, y + 1 - H + 0.15 + R() * (H - 0.34), 0.03, '#e8f1ff'); c.fillStyle = '#7a2638'; c.fillRect(x + 0.05, y + 1 - H + 0.06, 0.12, H - 0.16); c.fillRect(x + 0.83, y + 1 - H + 0.06, 0.12, H - 0.16); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + 1 - H, 1.01, 0.025);
  }
  c.fillStyle = top; c.fillRect(x, y - H, 1.01, 1.01);
  if (part && L.theme === 'garden') { circ(c, x + 0.3, y - H + 0.35, 0.14, '#38a066'); circ(c, x + 0.72, y - H + 0.62, 0.12, '#38a066'); }
  if (P.snow && !part) { c.fillStyle = '#d3ddef'; c.fillRect(x, y - H, 1.01, 1.01); c.fillStyle = 'rgba(255,255,255,.5)'; circ(c, x + 0.3 + (x * 13 % 5) * 0.08, y - H + 0.4, 0.06); c.fill(); }
  else if (!part) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, y - H, 1.01, 0.08); }
  if (face) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + 1 - H - 0.04, 1.01, 0.04); }
  if (P.snow && part) { c.fillStyle = 'rgba(235,244,255,.6)'; rr(c, x + 0.1, y - H + 0.08, 0.8, 0.2, 0.1); c.fill(); }
}
function drawFireplace(c, L) {
  const f = L.fire;
  if (f.y === 0) { /* top wall: the opening faces the camera */
    const x = f.x, H = WH + 0.35, y0 = 1 - H;
    c.fillStyle = '#6b2f26'; c.fillRect(x - 0.5, y0, 2, H); c.beginPath(); c.rect(x - 0.5, y0, 2, H); stroke(c);
    c.fillStyle = '#8a3c30'; for (let k = 0; k < 6; k++) c.fillRect(x - 0.45 + (k % 3) * 0.66, y0 + 0.08 + Math.floor(k / 3) * 0.2, 0.58, 0.14);
    c.fillStyle = '#3a2418'; c.fillRect(x - 0.6, y0 - 0.06, 2.2, 0.12);
    c.fillStyle = '#120a0c'; rr(c, x + 0.08, y0 + 0.42, 0.84, H - 0.42, 0.3); c.fill();
    for (let k = 0; k < 3; k++) { const sx = x - 0.35 + k * 0.85; c.fillStyle = ['#e8414f', '#2fb36f', '#f6c343'][k]; rr(c, sx, y0 + 0.05, 0.16, 0.3, 0.06); c.fill(); c.fillStyle = '#fff'; c.fillRect(sx - 0.02, y0 + 0.03, 0.2, 0.07); }
  } else { /* side wall: a hearth seen from above with a chimney */
    const y = f.y, H = WH + 0.3;
    box3(c, 0, y - 0.45, 1, 1.9, H, '#7d3b2e', '#5b2a22');
    c.fillStyle = '#8a3c30'; for (let k = 0; k < 5; k++) c.fillRect(0.06, y - 0.45 - H + 0.08 + k * 0.36, 0.3, 0.28);
    c.fillStyle = '#120a0c'; rr(c, 0.42, y - 0.15 - H, 0.52, 1.3, 0.18); c.fill();
    box3(c, 0.05, y - 0.35, 0.36, 0.5, H + 0.55, '#6b2f26', '#4d2119');
    for (let k = 0; k < 3; k++) { const sy = y - 0.3 - H + k * 0.55; c.fillStyle = ['#e8414f', '#2fb36f', '#f6c343'][k]; rr(c, 0.86, sy + 0.1, 0.24, 0.16, 0.05); c.fill(); }
  }
}
function drawHide3(c, h, L) {
  const { x, y } = h, [dx, dy] = h.wd;
  if (h.kind === 'bush') {
    for (const [ox, oy, r] of [[0.3, -0.18, 0.28], [0.7, -0.2, 0.27], [0.5, -0.42, 0.3], [0.28, -0.5, 0.2], [0.72, -0.52, 0.2]]) { circ(c, x + ox, y + 0.85 + oy, r, '#1f6b3f'); stroke(c); }
    for (const [ox, oy] of [[0.35, -0.45], [0.62, -0.3], [0.5, -0.62]]) circ(c, x + ox, y + 0.85 + oy, 0.09, '#2f9558');
    circ(c, x + 0.72, y + 0.85 - 0.58, 0.05, '#ff5a5f'); circ(c, x + 0.3, y + 0.85 - 0.3, 0.05, '#ff5a5f'); return;
  }
  if (h.kind === 'wardrobe' || h.kind === 'crate') {
    const crate = h.kind === 'crate', H = crate ? 0.55 : 1.05;
    box3(c, x + 0.06, y + 0.12, 0.88, 0.76, H, crate ? '#9a7448' : '#6b4630', crate ? '#7a5a36' : '#56382a');
    c.strokeStyle = crate ? '#b08a58' : '#8a5f43'; c.lineWidth = 0.04; c.beginPath();
    const fy0 = y + 0.88 - H;
    if (crate) { c.moveTo(x + 0.1, fy0 + 0.05); c.lineTo(x + 0.9, y + 0.84); c.moveTo(x + 0.9, fy0 + 0.05); c.lineTo(x + 0.1, y + 0.84); }
    else { c.moveTo(x + 0.5, fy0 + 0.06); c.lineTo(x + 0.5, y + 0.84); }
    c.stroke(); if (!crate) { circ(c, x + 0.43, fy0 + H * 0.5, 0.035, '#e6c07a'); circ(c, x + 0.57, fy0 + H * 0.5, 0.035, '#e6c07a'); }
    return;
  }
  /* curtain: tall drapes against the wall */
  const H = 1.0;
  let bx = x, by = y, bw = 1, bh = 0.3;
  if (dx < 0) { bw = 0.3; bh = 1; } else if (dx > 0) { bx = x + 0.7; bw = 0.3; bh = 1; } else if (dy > 0) { by = y + 0.7; }
  box3(c, bx, by, bw, bh, H, '#9c2a3c', '#8c2234');
  c.fillStyle = '#6e1a28'; for (let k = 1; k < 4; k++) c.fillRect(bx + k * bw / 4 - 0.02, by + bh - H, 0.04, H);
  c.fillStyle = '#d7a640'; c.fillRect(bx, by + bh - H - 0.02, bw, 0.06);
}
function drawFurn3(c, f, L) {
  const { x, y, w, h, kind } = f, cx = x + w / 2, cy = y + h / 2, by = y + h - 0.1;
  switch (kind) {
    case 'hedge': box3(c, x + 0.05, y + 0.05, w - 0.1, h - 0.1, 0.55, '#2a7a4e', '#1d5a37'); for (let i = 0; i < w * h * 4; i++) circ(c, x + 0.2 + (i * 0.37 % 1) * (w - 0.4), y - 0.5 + 0.15 + (i * 0.61 % 1) * (h - 0.4), 0.1, i % 3 ? '#33935c' : '#22683f'); c.fillStyle = 'rgba(240,248,255,.75)'; rr(c, x + 0.1, y - 0.48, w - 0.2, 0.16, 0.08); c.fill(); break;
    case 'snowman': { const b = cy + 0.3; circ(c, cx, b - 0.25, 0.32, '#e9f0fb'); stroke(c); circ(c, cx, b - 0.66, 0.23, '#f4f8ff'); stroke(c); circ(c, cx, b - 0.98, 0.17, '#ffffff'); stroke(c); circ(c, cx - 0.06, b - 1.0, 0.025, '#111'); circ(c, cx + 0.06, b - 1.0, 0.025, '#111'); c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(cx, b - 0.96); c.lineTo(cx + 0.16, b - 0.93); c.lineTo(cx, b - 0.91); c.fill(); c.fillStyle = '#c33'; c.fillRect(cx - 0.2, b - 0.84, 0.4, 0.07); c.fillStyle = '#1a1a22'; c.fillRect(cx - 0.13, b - 1.25, 0.26, 0.14); c.fillRect(cx - 0.19, b - 1.12, 0.38, 0.04); circ(c, cx, b - 0.66, 0.025, '#111'); circ(c, cx, b - 0.56, 0.025, '#111'); break; }
    case 'lamp': { c.fillStyle = '#2a2e40'; c.fillRect(cx - 0.04, cy - 1.0, 0.08, 1.2); circ(c, cx, cy + 0.2, 0.12, '#2a2e40'); const g = c.createRadialGradient(cx, cy - 1.05, 0.02, cx, cy - 1.05, 0.5); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; circ(c, cx, cy - 1.05, 0.5); c.fill(); rr(c, cx - 0.12, cy - 1.18, 0.24, 0.22, 0.05); c.fillStyle = '#ffe2a0'; c.fill(); stroke(c); break; }
    case 'fountain': ell(c, cx, cy + 0.05, 0.92, 0.75, '#4c5576'); ell(c, cx, cy - 0.3, 0.92, 0.75, '#6a7396'); stroke(c); ell(c, cx, cy - 0.3, 0.72, 0.56, '#2a6f9e'); c.fillStyle = '#7a85a8'; c.fillRect(cx - 0.08, cy - 0.85, 0.16, 0.55); ell(c, cx, cy - 0.85, 0.22, 0.12, '#9aa6cf'); c.strokeStyle = 'rgba(200,240,255,.7)'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(cx, cy - 0.9); c.quadraticCurveTo(cx + 0.3, cy - 1.1, cx + 0.45, cy - 0.4); c.moveTo(cx, cy - 0.9); c.quadraticCurveTo(cx - 0.3, cy - 1.1, cx - 0.45, cy - 0.4); c.stroke(); break;
    case 'pine': case 'tree': {
      const b = y + h - 0.15, W2 = Math.min(w, h) * 0.5, tall = kind === 'tree' ? 1.75 : 1.55;
      c.fillStyle = '#5a3a28'; c.fillRect(cx - 0.1, b - 0.25, 0.2, 0.25);
      const cols = kind === 'tree' ? ['#145a32', '#1c7a43', '#239150'] : ['#17482f', '#1f5e3c', '#277048'];
      for (let k = 0; k < 3; k++) { const yb = b - 0.2 - k * tall * 0.27, ww = W2 * (1 - k * 0.24); c.fillStyle = cols[k]; c.beginPath(); c.moveTo(cx - ww, yb); c.lineTo(cx + ww, yb); c.lineTo(cx, yb - tall * 0.5); c.closePath(); c.fill(); stroke(c); if (kind === 'pine') { c.fillStyle = 'rgba(240,248,255,.7)'; c.beginPath(); c.moveTo(cx - ww * 0.45, yb - tall * 0.27); c.lineTo(cx, yb - tall * 0.5); c.lineTo(cx + ww * 0.45, yb - tall * 0.27); c.closePath(); c.fill(); } }
      if (kind === 'tree') { for (let i = 0; i < 16; i++) { const k = (i % 4) / 4, yy = b - 0.3 - k * tall * 0.75, ww = W2 * (1 - k) * 0.8; circ(c, cx + Math.sin(i * 2.4) * ww, yy, 0.055, LIGHTS[i % 5]); } c.fillStyle = '#ffd84a'; c.beginPath(); const sy = b - 0.2 - tall * 0.54 - tall * 0.5 + 0.05; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 0.07 : 0.17; c.lineTo(cx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.fill(); }
      break;
    }
    case 'bench': box3(c, x + 0.08, y + 0.2, w - 0.16, h - 0.4, 0.28, '#7a5434', '#5a3a24'); c.strokeStyle = '#94683f'; c.lineWidth = 0.04; for (let k = 1; k < 3; k++) { c.beginPath(); if (w > h) { c.moveTo(x + 0.1, y + 0.2 - 0.28 + k * (h - 0.4) / 3); c.lineTo(x + w - 0.1, y + 0.2 - 0.28 + k * (h - 0.4) / 3); } else { c.moveTo(x + 0.08 + k * (w - 0.16) / 3, y + 0.2 - 0.28); c.lineTo(x + 0.08 + k * (w - 0.16) / 3, y + h - 0.2 - 0.28); } c.stroke(); } break;
    case 'bed': { const H = 0.35; box3(c, x + 0.04, y + 0.04, w - 0.08, h - 0.08, H, '#4a5bb0', '#5a3a28'); const hz = w > h; c.fillStyle = '#eef2ff'; if (hz) rr(c, x + 0.12, y + 0.16 - H, 0.42, h - 0.32, 0.1); else rr(c, x + 0.16, y + 0.12 - H, w - 0.32, 0.42, 0.1); c.fill(); if (hz) box3(c, x, y + 0.02, 0.12, h - 0.04, 0.7, '#6b4630', '#56382a'); else box3(c, x + 0.02, y, w - 0.04, 0.12, 0.7, '#6b4630', '#56382a'); break; }
    case 'armchair': box3(c, x + 0.1, y + 0.12, 0.8, 0.76, 0.4, '#8c3c5c', '#6a2c44'); box3(c, x + 0.1, y + 0.12, 0.8, 0.2, 0.75, '#9a4466', '#6a2c44'); break;
    case 'sofa': { box3(c, x + 0.05, y + 0.12, w - 0.1, h - 0.24, 0.38, '#6b4290', '#4a2c5e'); if (w > h) box3(c, x + 0.05, y + 0.12, w - 0.1, 0.2, 0.68, '#7d52a6', '#4a2c5e'); else box3(c, x + 0.12, y + 0.05, 0.2, h - 0.1, 0.68, '#7d52a6', '#4a2c5e'); break; }
    case 'table': { const H = 0.45; c.fillStyle = '#4a2c1c'; c.fillRect(cx - 0.06, cy + 0.1 - H, 0.12, H); ell(c, cx, cy + 0.12, 0.22, 0.08, '#3a2418'); ell(c, cx, cy - H + 0.06, 0.44, 0.36, '#5a3622'); ell(c, cx, cy - H, 0.44, 0.36, '#7d4d30'); stroke(c); for (let i = 0; i < 4; i++) ell(c, cx + Math.cos(i * 1.57 + 0.78) * 0.22, cy - H + Math.sin(i * 1.57 + 0.78) * 0.17, 0.08, 0.06, '#eef2ff'); circ(c, cx, cy - H, 0.08, '#e8414f'); break; }
    case 'piano': box3(c, x + 0.06, y + 0.06, w - 0.12, h - 0.12, 0.55, '#1c1e28', '#101218'); c.fillStyle = '#f4f4f4'; c.fillRect(x + 0.18, y + h - 0.06 - 0.55 + 0.05, w - 0.36, 0.16); c.fillStyle = '#101218'; for (let k = 0; k < 9; k++) c.fillRect(x + 0.22 + k * (w - 0.44) / 9, y + h - 0.06 - 0.55 + 0.05, 0.03, 0.09); break;
    case 'plant': { const b = cy + 0.3; c.fillStyle = '#9a5a32'; c.beginPath(); c.moveTo(cx - 0.22, b - 0.32); c.lineTo(cx + 0.22, b - 0.32); c.lineTo(cx + 0.16, b); c.lineTo(cx - 0.16, b); c.closePath(); c.fill(); stroke(c); for (let i = 0; i < 7; i++) circ(c, cx + Math.cos(i * 0.9) * 0.2, b - 0.55 + Math.sin(i * 0.9) * 0.18, 0.15, i % 2 ? '#2a8a4e' : '#22703f'); break; }
    case 'dresser': box3(c, x + 0.08, y + 0.12, 0.84, 0.76, 0.62, '#7a5434', '#6b4a2f'); c.strokeStyle = '#94683f'; c.lineWidth = 0.035; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(x + 0.12, y + 0.88 - 0.62 + k * 0.2); c.lineTo(x + 0.88, y + 0.88 - 0.62 + k * 0.2); c.stroke(); } break;
    case 'counter': case 'island': { const H = 0.55; box3(c, x + 0.04, y + 0.04, w - 0.08, h - 0.08, H, '#d3d8e4', '#8b93a8'); if (kind === 'counter') { circ(c, x + 0.5, y + 0.5 - H, 0.17, '#2a2e40'); circ(c, x + 0.5, y + 0.5 - H, 0.09, '#ff7a45'); } else circ(c, cx, cy - H, 0.13, '#e8414f'); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 0.03; for (let k = 1; k < w * 2; k++) { c.beginPath(); c.moveTo(x + k * 0.5, y + h - 0.04 - H + 0.08); c.lineTo(x + k * 0.5, y + h - 0.1); c.stroke(); } break; }
    case 'shelf': { const H = 1.0; box3(c, x + 0.04, y + 0.15, w - 0.08, h - 0.3, H, '#6b4630', '#56382a'); const fx = x + 0.1, fy = y + h - 0.15 - H + 0.08, fw = w - 0.2; for (let row = 0; row < 3; row++) for (let k = 0; k < fw / 0.12; k++) { c.fillStyle = LIGHTS[(k + row) % 5]; c.fillRect(fx + k * 0.12, fy + row * 0.3, 0.09, 0.24); } break; }
    case 'desk': box3(c, x + 0.05, y + 0.12, w - 0.1, h - 0.24, 0.45, '#7a5434', '#5a3a24'); c.fillStyle = '#eef2ff'; c.fillRect(cx - 0.3, cy - 0.45 - 0.12, 0.3, 0.22); circ(c, cx + 0.35, cy - 0.45, 0.1, '#ffd166'); break;
    case 'case': { const H = 0.62; c.fillStyle = '#2a2e40'; c.fillRect(x + 0.08, y + h - 0.08 - 0.18, w - 0.16, 0.18); circ(c, cx, cy - 0.3, 0.16, '#f6c343'); circ(c, cx, cy - 0.3, 0.07, '#fff4c2'); c.globalAlpha = 0.85; box3(c, x + 0.06, y + 0.06, w - 0.12, h - 0.12, H, 'rgba(160,220,255,.25)', 'rgba(140,210,255,.18)'); c.globalAlpha = 1; c.strokeStyle = 'rgba(200,240,255,.8)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x + 0.15, y + h - 0.1 - H + 0.1); c.lineTo(x + 0.35, y + h - 0.12); c.stroke(); break; }
    case 'statue': box3(c, x + 0.14, y + 0.14, 0.72, 0.72, 0.32, '#4a4e68', '#3b3f58'); { const b = y + 0.86 - 0.32; c.fillStyle = '#b9c0d6'; rr(c, cx - 0.16, b - 0.62, 0.32, 0.6, 0.12); c.fill(); stroke(c); circ(c, cx, b - 0.75, 0.15, '#c9cfe2'); stroke(c); c.fillStyle = '#b9c0d6'; c.fillRect(cx + 0.14, b - 0.62, 0.08, 0.32); } break;
    case 'stack': { const H = 0.9; box3(c, x + 0.1, y + 0.1, w - 0.2, h - 0.2, H, '#8a3c33', '#6b2f2a'); c.fillStyle = '#120a0c'; c.fillRect(x + 0.24, y + 0.24 - H, w - 0.48, h - 0.48); c.fillStyle = 'rgba(240,248,255,.85)'; c.fillRect(x + 0.08, y + 0.08 - H, w - 0.16, 0.1); c.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 3; k++) c.fillRect(x + 0.1, y + h - 0.1 - H + 0.2 + k * 0.22, w - 0.2, 0.03); break; }
    case 'vent': ell(c, cx, cy + 0.05, 0.3, 0.22, '#3a3f55'); ell(c, cx, cy - 0.2, 0.3, 0.22, '#6a7290'); stroke(c); c.strokeStyle = '#2a2e40'; c.lineWidth = 0.04; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(cx - 0.2, cy - 0.2 + k * 0.08); c.lineTo(cx + 0.2, cy - 0.2 + k * 0.08); c.stroke(); } break;
    case 'gramophone': box3(c, x + 0.2, y + 0.3, 0.6, 0.5, 0.35, '#7a5434', '#5a3a28'); c.fillStyle = '#e0b13a'; c.beginPath(); c.moveTo(cx, cy - 0.35); c.lineTo(cx + 0.35, cy - 0.85); c.lineTo(cx + 0.5, cy - 0.5); c.closePath(); c.fill(); stroke(c); ell(c, cx - 0.08, cy - 0.3, 0.17, 0.1, '#151515'); break;
    case 'radio': box3(c, x + 0.12, y + 0.3, 0.76, 0.45, 0.4, '#4a80b8', '#3a6ea5'); circ(c, cx - 0.15, y + 0.75 - 0.2, 0.12, '#1a1f30'); c.fillStyle = '#ffd166'; c.fillRect(cx + 0.05, y + 0.75 - 0.3, 0.22, 0.07); c.strokeStyle = '#9aa6cf'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(cx + 0.25, y + 0.3 - 0.4); c.lineTo(cx + 0.45, y - 0.4); c.stroke(); break;
    case 'chimes': c.fillStyle = '#5a6178'; c.fillRect(cx - 0.04, cy - 0.9, 0.08, 1.1); c.fillRect(cx - 0.35, cy - 0.92, 0.7, 0.06); for (let k = 0; k < 4; k++) { c.fillStyle = '#c9d6ff'; c.fillRect(cx - 0.3 + k * 0.18, cy - 0.86, 0.06, 0.28 + k * 0.05); } break;
    default: box3(c, x + 0.05, y + 0.05, w - 0.1, h - 0.1, 0.5, '#7a5434', '#5a3a24');
  }
}

/* ----- characters, standing up; feet at (0,0) ----- */
function figure(c, o, t) {
  const sc = o.sc || 1, fx = Math.cos(o.ang), fy = Math.sin(o.ang), back = fy < -0.45, side = Math.abs(fx) > 0.38 ? Math.sign(fx) : 0;
  const ph = t * 13 + (o.seed || 0), bob = o.moving ? Math.abs(Math.sin(ph)) * 0.035 : 0, sw = o.moving ? Math.sin(ph) * 0.06 : 0;
  c.save(); c.scale(sc, sc);
  ell(c, 0, 0.01, 0.27, 0.11, 'rgba(0,0,0,.38)');
  c.fillStyle = o.legs || '#1b2033'; rr(c, -0.14, -0.22 + sw, 0.11, 0.22 - sw, 0.04); c.fill(); rr(c, 0.03, -0.22 - sw, 0.11, 0.22 + sw, 0.04); c.fill();
  c.translate(0, -bob);
  const sack = () => { const sxo = back ? 0 : side ? -side * 0.2 : 0.16, syo = back ? -0.5 : -0.66; circ(c, sxo, syo, 0.2 + 0.1 * (o.sack || 0), '#b8862e'); stroke(c); c.fillStyle = '#8a6420'; c.fillRect(sxo - 0.06, syo - 0.26 - 0.06 * (o.sack || 0), 0.12, 0.08); };
  const item = (front) => {
    if (!o.item) return; const hx = side ? side * 0.2 : 0.2, hy = -0.4;
    if (o.item === 'shield') { if (front !== !back) return; c.globalAlpha = 0.85; c.fillStyle = '#5c8fd6'; rr(c, side ? side * 0.12 - 0.12 : -0.26, -0.72, side ? 0.24 : 0.52, 0.5, 0.08); c.fill(); stroke(c); c.globalAlpha = 1; c.strokeStyle = '#cfe3ff'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(side ? side * 0.12 : 0, -0.68); c.lineTo(side ? side * 0.12 : 0, -0.28); c.stroke(); return; }
    if (front === back) return;
    const len = o.item === 'blaster' ? 0.42 : 0.22, ex = hx + fx * len, ey = hy + fy * len * 0.55;
    c.strokeStyle = o.item === 'blaster' ? '#d9ecff' : '#3a3f55'; c.lineWidth = o.item === 'blaster' ? 0.1 : 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(ex, ey); c.stroke(); c.lineCap = 'butt';
    circ(c, ex, ey, o.item === 'blaster' ? 0.06 : 0.045, o.item === 'blaster' ? '#ffffff' : '#fff3b0');
  };
  if (o.sack && !back) sack();
  item(false);
  /* body */
  c.fillStyle = o.body; rr(c, -0.22, -0.68, 0.44, 0.52, 0.17); c.fill(); stroke(c);
  c.fillStyle = 'rgba(0,0,0,.18)'; rr(c, 0.06, -0.66, 0.15, 0.48, 0.12); c.fill();
  if (o.trim) { c.fillStyle = o.trim; rr(c, -0.22, -0.26, 0.44, 0.1, 0.05); c.fill(); if (!back) c.fillRect(-0.035, -0.66, 0.07, 0.42); }
  if (o.belt && !back) { c.fillStyle = '#141414'; c.fillRect(-0.22, -0.4, 0.44, 0.07); c.fillStyle = '#f6c343'; c.fillRect(-0.05, -0.415, 0.1, 0.1); }
  if (o.stripe) { c.fillStyle = o.stripe; for (const k of [-0.6, -0.48, -0.36, -0.24]) c.fillRect(-0.21, k, 0.42, 0.04); }
  if (o.badge && !back) circ(c, -0.1, -0.56, 0.04, o.badge);
  if (o.epau) { c.fillStyle = '#f6c343'; rr(c, -0.29, -0.68, 0.16, 0.08, 0.03); c.fill(); rr(c, 0.13, -0.68, 0.16, 0.08, 0.03); c.fill(); }
  /* arms */
  const ac = o.arm || o.body;
  circ(c, -0.25, -0.42 + sw * 0.6, 0.075, ac); stroke(c, 0.02); circ(c, 0.25, -0.42 - sw * 0.6, 0.075, ac); stroke(c, 0.02);
  circ(c, -0.26, -0.35 + sw * 0.6, 0.05, o.glove || o.skin); circ(c, 0.26, -0.35 - sw * 0.6, 0.05, o.glove || o.skin);
  item(true);
  if (o.sack && back) sack();
  /* head */
  const hx = side * 0.03, hy = -0.88;
  if (o.beard && !back) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(hx + side * 0.04, hy + 0.12, 0.2, 0.17, 0, 0, TAU); c.fill(); stroke(c, 0.02); }
  circ(c, hx, hy, 0.21, o.skin); stroke(c);
  if (!back) {
    const ex = hx + side * 0.07;
    circ(c, ex - 0.07, hy - 0.01, 0.03, '#1a1a22'); circ(c, ex + 0.07, hy - 0.01, 0.03, '#1a1a22');
    if (o.alert) { c.strokeStyle = '#1a1a22'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(ex - 0.11, hy - 0.08); c.lineTo(ex - 0.03, hy - 0.05); c.moveTo(ex + 0.11, hy - 0.08); c.lineTo(ex + 0.03, hy - 0.05); c.stroke(); }
    circ(c, ex - 0.12, hy + 0.05, 0.035, 'rgba(255,120,120,.45)'); circ(c, ex + 0.12, hy + 0.05, 0.035, 'rgba(255,120,120,.45)');
    if (o.beard) { circ(c, ex, hy + 0.04, 0.035, '#e8a0a0'); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex - 0.06, hy + 0.08, 0.07, 0.03, 0.3, 0, TAU); c.ellipse(ex + 0.06, hy + 0.08, 0.07, 0.03, -0.3, 0, TAU); c.fill(); }
    if (o.mask) { c.fillStyle = o.mask; c.fillRect(hx - 0.21, hy + 0.03, 0.42, 0.12); }
  }
  switch (o.hat) {
    case 'santa': c.fillStyle = '#d8313f'; c.beginPath(); c.moveTo(hx - 0.2, hy - 0.08); c.quadraticCurveTo(hx, hy - 0.45, hx - side * 0.12 - 0.05 + 0.25, hy - 0.42); c.lineTo(hx + 0.2, hy - 0.08); c.closePath(); c.fill(); stroke(c, 0.02); c.fillStyle = '#fff'; rr(c, hx - 0.23, hy - 0.14, 0.46, 0.09, 0.04); c.fill(); circ(c, hx - side * 0.12 + 0.2, hy - 0.43, 0.06, '#fff'); if (back) { circ(c, hx, hy, 0.19, '#d8313f'); c.fillStyle = '#fff'; rr(c, hx - 0.23, hy - 0.14, 0.46, 0.09, 0.04); c.fill(); } break;
    case 'ninja': c.fillStyle = '#1a1c26'; c.beginPath(); c.arc(hx, hy, 0.215, Math.PI, 0); c.fill(); if (back) circ(c, hx, hy, 0.2, '#1a1c26'); c.fillStyle = '#e8414f'; c.fillRect(hx - 0.22, hy - 0.1, 0.44, 0.06); c.strokeStyle = '#e8414f'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(hx - side * 0.2, hy - 0.08); c.lineTo(hx - side * 0.2 - (side || 1) * 0.15, hy + 0.08 + Math.sin(t * 9) * 0.04); c.stroke(); break;
    case 'cap': case 'peak': { const col = o.hatCol || '#1b2340'; c.fillStyle = col; c.beginPath(); c.arc(hx, hy - 0.02, 0.215, Math.PI, 0); c.fill(); stroke(c, 0.02); if (back) circ(c, hx, hy - 0.02, 0.19, col); else { c.fillStyle = o.visor || '#4fd2ff'; rr(c, hx - 0.17 + side * 0.08, hy - 0.06, 0.34, 0.07, 0.03); c.fill(); } if (o.hat === 'peak') { c.fillStyle = '#f6c343'; c.fillRect(hx - 0.2, hy - 0.11, 0.4, 0.04); circ(c, hx, hy - 0.16, 0.04, '#f6c343'); } break; }
    case 'band': c.fillStyle = '#ffffff'; c.fillRect(hx - 0.21, hy - 0.1, 0.42, 0.06); c.fillStyle = '#3a2a22'; c.beginPath(); c.arc(hx, hy - 0.06, 0.2, Math.PI, 0); c.fill(); if (back) circ(c, hx, hy, 0.19, '#3a2a22'); break;
    case 'nightcap': c.fillStyle = o.hatCol || '#3a4bb0'; c.beginPath(); c.moveTo(hx - 0.2, hy - 0.06); c.lineTo(hx + 0.2, hy - 0.06); c.lineTo(hx + 0.3, hy - 0.38); c.closePath(); c.fill(); stroke(c, 0.02); circ(c, hx + 0.31, hy - 0.39, 0.05, '#fff'); if (back) circ(c, hx, hy - 0.02, 0.19, '#6b4a3a'); break;
    default: if (back) circ(c, hx, hy - 0.02, 0.19, '#3a2a22');
  }
  c.restore();
}
const SANTA_LOOK = {
  classic: { body: '#d8313f', trim: '#ffffff', belt: 1, hat: 'santa', skin: '#f1c9a5', beard: 1, glove: '#1f8a4c', legs: '#151515' },
  ninja: { body: '#23252f', belt: 1, hat: 'ninja', skin: '#e8c9a0', mask: '#1a1c26', glove: '#e8414f', legs: '#111' },
  speed: { body: '#d8313f', trim: '#ffd166', belt: 1, hat: 'santa', skin: '#f1c9a5', beard: 1, glove: '#ffd166', legs: '#151515' },
  big: { body: '#c22a37', trim: '#ffffff', belt: 1, hat: 'santa', skin: '#f1c9a5', beard: 1, glove: '#1f8a4c', legs: '#151515', sc: 1.15 },
};
function guardLook(a) {
  const alert = ['alert', 'chase'].includes(a.state);
  const base = { skin: '#e8b98f', legs: '#151b30', hat: 'cap', item: 'torch', badge: '#f6c343', alert };
  if (a.sub === 'sprinter') Object.assign(base, { body: '#2f5ea8', stripe: null, hat: 'band', item: 'torch', badge: null, trim: '#ffffff' });
  else if (a.sub === 'blaster') Object.assign(base, { body: '#3a3f5a', item: 'blaster', hatCol: '#2a2e40' });
  else if (a.sub === 'shield') Object.assign(base, { body: '#28355f', item: 'shield', visor: '#7fb6ff' });
  else if (a.sub === 'boss') Object.assign(base, { body: '#24305e', hat: 'peak', hatCol: '#151a33', epau: 1, sc: 1.32, item: 'torch' });
  else Object.assign(base, { body: '#28355f' });
  if (alert) { base.body = '#a8323f'; base.visor = '#ff9aa5'; }
  return base;
}
function drawDog(c, a, t) {
  ell(c, 0, 0.01, 0.3, 0.1, 'rgba(0,0,0,.35)');
  if (a.state === 'sleep') { ell(c, 0, -0.06, 0.38, 0.2, '#6b4a2f'); ell(c, 0, -0.1, 0.3, 0.14, '#8a3c3c'); ell(c, 0, -0.18, 0.26, 0.15, '#9a6a44'); stroke(c); circ(c, 0.15, -0.2, 0.11, '#8a5a3a'); stroke(c); circ(c, 0.08, -0.28, 0.05, '#5e3b22'); return; }
  const fx = Math.cos(a.ang), fy = Math.sin(a.ang), dir = fx >= 0 ? 1 : -1, vert = Math.abs(fy) > Math.abs(fx) * 1.2, wag = Math.sin(t * 16) * 0.08, alert = a.state === 'chase';
  c.fillStyle = '#5e3b22'; for (const lx of [-0.2, -0.08, 0.08, 0.2]) c.fillRect(lx - 0.03, -0.14, 0.06, 0.14);
  if (vert) { ell(c, 0, -0.26, 0.17, 0.2, '#9a6a44'); stroke(c); const hy = fy > 0 ? -0.2 : -0.46; circ(c, 0, hy - 0.05, 0.15, '#8a5a3a'); stroke(c); if (fy > 0) { circ(c, -0.05, hy - 0.08, 0.025, '#111'); circ(c, 0.05, hy - 0.08, 0.025, '#111'); circ(c, 0, hy, 0.04, '#111'); } circ(c, -0.13, hy - 0.15, 0.06, '#5e3b22'); circ(c, 0.13, hy - 0.15, 0.06, '#5e3b22'); }
  else { ell(c, 0, -0.26, 0.3, 0.15, '#9a6a44'); stroke(c); c.strokeStyle = '#9a6a44'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-dir * 0.28, -0.3); c.lineTo(-dir * 0.42, -0.42 + wag); c.stroke(); circ(c, dir * 0.3, -0.38, 0.15, '#8a5a3a'); stroke(c); circ(c, dir * 0.42, -0.36, 0.05, '#2a1a12'); circ(c, dir * 0.33, -0.42, 0.025, '#111'); circ(c, dir * 0.24, -0.5, 0.06, '#5e3b22'); }
  c.fillStyle = alert ? '#ff5a5f' : '#d33'; c.fillRect(vert ? -0.12 : dir * 0.13 - 0.03, vert ? -0.34 : -0.38, vert ? 0.24 : 0.06, vert ? 0.05 : 0.18);
}
function drawPresent(c, t, small) {
  const s = small ? 0.75 : 1; c.save(); c.scale(s, s);
  ell(c, 0, 0.02, 0.32, 0.1, 'rgba(0,0,0,.35)');
  box3(c, -0.28, -0.14, 0.56, 0.16, 0.42, '#2aa860', '#1f8a4c');
  c.fillStyle = '#f6c343'; c.fillRect(-0.05, -0.56, 0.1, 0.58); c.fillRect(-0.28, -0.5, 0.56, 0.05);
  c.beginPath(); c.ellipse(-0.1, -0.62, 0.1, 0.07, -0.4, 0, TAU); c.ellipse(0.1, -0.62, 0.1, 0.07, 0.4, 0, TAU); c.fill(); stroke(c, 0.02);
  const z = (t * 0.8) % 1; c.globalAlpha = 1 - z; c.fillStyle = '#fff'; c.font = '600 0.22px Fredoka, sans-serif'; c.fillText('z', 0.25 + z * 0.15, -0.7 - z * 0.3); c.globalAlpha = 1;
  c.restore();
}
function drawSanta(c, type, ang, sack = 1, box = false) {
  c.save(); c.translate(0, 0.5);
  if (box) drawPresent(c, 0, false); else figure(c, Object.assign({ ang: Math.PI / 2, sack, seed: 0 }, SANTA_LOOK[type] || SANTA_LOOK.classic), 0);
  c.restore();
}
function drawDrone(c, a, t) {
  const hy = -1.15 + Math.sin(t * 3 + a.phaseT) * 0.05;
  c.save(); c.translate(a.x, a.y + hy);
  c.strokeStyle = '#8a93b5'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.3, -0.15); c.lineTo(0.3, 0.15); c.moveTo(0.3, -0.15); c.lineTo(-0.3, 0.15); c.stroke();
  for (const [x, y] of [[-0.3, -0.15], [0.3, -0.15], [0.3, 0.15], [-0.3, 0.15]]) { ell(c, x, y, 0.17, 0.07, 'rgba(160,175,215,.4)'); c.strokeStyle = '#c9d2f2'; c.lineWidth = 0.025; c.beginPath(); c.ellipse(x, y, 0.15, 0.06, 0, t * 20, t * 20 + 1.4); c.stroke(); }
  ell(c, 0, 0, 0.16, 0.11, '#1a1f33'); stroke(c); circ(c, 0, 0.06, 0.06, a.meter > 0 ? '#ff5a5f' : '#fff3b0');
  c.restore();
}
function beamPoly(W, a) {
  const pts = [[a.x, a.y]], n = Math.max(10, Math.round(a.half * 30));
  for (let i = 0; i <= n; i++) { const an = a.ang - a.half + (2 * a.half * i) / n, d = castRay(W.L, a.x, a.y, an, a.r); pts.push([a.x + Math.cos(an) * d, a.y + Math.sin(an) * d]); }
  return pts;
}
function bubble(c, x, y, txt, bg, fg) { c.fillStyle = bg; rr(c, x - 0.17, y - 0.38, 0.34, 0.36, 0.09); c.fill(); stroke(c, 0.02); c.beginPath(); c.moveTo(x - 0.05, y - 0.03); c.lineTo(x + 0.05, y - 0.03); c.lineTo(x, y + 0.06); c.fill(); c.fillStyle = fg; c.font = '800 0.3px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText(txt, x, y - 0.1); c.textAlign = 'left'; }

function renderWorld(c, W, view, stat, opts = {}) {
  const L = W.L, { ts, ox, oy } = view, t = W.t, s = W.santa;
  c.save(); c.translate(ox, oy);
  c.drawImage(stat.floor, 0, 0, L.w * ts, L.h * ts);
  c.scale(ts, ts);
  const ex = L.spawn.x + 0.5, ey = L.spawn.y + 0.5;
  /* floor level: exit ring, gift rings, drone lights, torch beams, routes */
  if (W.exitOpen) { const p = (t * 1.3) % 1; c.strokeStyle = `rgba(120,255,170,${1 - p})`; c.lineWidth = 0.08; circ(c, ex, ey, 0.35 + p * 1.0); c.stroke(); c.fillStyle = 'rgba(120,255,170,.25)'; circ(c, ex, ey, 0.5); c.fill(); }
  for (const g of L.gifts) { if (g.done) continue; const x = g.x + 0.5, y = g.y + 0.5, pu = 0.5 + 0.5 * Math.sin(t * 4 + g.x), col = g.req ? '232,65,79' : '246,195,67'; const gg = c.createRadialGradient(x, y, 0.05, x, y, 0.7); gg.addColorStop(0, `rgba(${col},${0.5 + 0.2 * pu})`); gg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gg; circ(c, x, y, 0.7); c.fill(); c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = 0.05; c.setLineDash([0.12, 0.08]); circ(c, x, y, 0.36 + 0.04 * pu); c.stroke(); c.setLineDash([]); }
  for (const a of W.actors) if (a.kind === 'drone') { const dg = c.createRadialGradient(a.x, a.y, 0.1, a.x, a.y, a.r), red = a.meter > 0; dg.addColorStop(0, red ? 'rgba(255,110,120,.55)' : 'rgba(220,240,255,.45)'); dg.addColorStop(0.8, red ? 'rgba(255,110,120,.25)' : 'rgba(200,230,255,.18)'); dg.addColorStop(1, 'rgba(200,230,255,0)'); c.fillStyle = dg; circ(c, a.x, a.y, a.r); c.fill(); ell(c, a.x, a.y, 0.28, 0.12, 'rgba(0,0,0,.3)'); }
  for (const a of W.actors) {
    if (a.kind === 'drone' || ['wrapped', 'sleep', 'stun', 'wake'].includes(a.state)) continue;
    const pts = beamPoly(W, a), alert = ['alert', 'chase', 'point'].includes(a.state), sus = ['investigate', 'hunt', 'search', 'tobed'].includes(a.state) || a.meter > 0.05;
    const col = alert ? '255,80,95' : sus ? '255,170,80' : a.kind === 'walker' || a.kind === 'sleeper' ? '255,190,230' : '255,214,120';
    const bg = c.createRadialGradient(a.x, a.y, 0.2, a.x, a.y, a.r); bg.addColorStop(0, `rgba(${col},${a.big ? 0.55 : 0.45})`); bg.addColorStop(1, `rgba(${col},0.06)`);
    c.fillStyle = bg; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.fill();
  }
  if (opts.routes) {
    c.setLineDash([0.12, 0.14]); c.lineWidth = 0.06;
    for (const a of W.actors) {
      if (a.state === 'wrapped') continue;
      const col = a.kind === 'drone' ? 'rgba(150,210,255,.85)' : a.kind === 'walker' ? 'rgba(255,170,220,.85)' : a.kind === 'dog' ? 'rgba(255,200,140,.85)' : a.sub === 'boss' ? 'rgba(246,195,67,.95)' : 'rgba(255,240,190,.8)';
      c.strokeStyle = col;
      if (a.route) { c.beginPath(); a.route.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.stroke(); for (const i of a.pauses) { const p = a.route[i]; if (p) { c.fillStyle = col; circ(c, p.x, p.y, 0.1); c.fill(); } } }
      else if (a.sub === 'sentry') { c.beginPath(); c.arc(a.home.x, a.home.y, 1.2, a.base - 0.95 - a.half, a.base + 0.95 + a.half); c.stroke(); }
      else if (a.kind === 'sleeper' || (a.kind === 'dog' && a.asleep)) { c.beginPath(); c.arc(a.home ? a.home.x : a.x, a.home ? a.home.y : a.y, 2.2, 0, TAU); c.stroke(); }
    }
    c.setLineDash([]);
    for (const h of L.hides) { c.strokeStyle = 'rgba(120,255,170,.9)'; c.lineWidth = 0.05; circ(c, h.x + 0.5, h.y + 0.5, 0.5); c.stroke(); }
  }
  /* things that stand up, row by row, so nearer things cover farther ones */
  const sprites = [];
  for (const a of W.actors) if (a.kind !== 'drone') sprites.push({ y: a.kind === 'sleeper' && a.state === 'sleep' ? a.bed.y + a.bed.h - 0.5 : a.y, a });
  if (s) sprites.push({ y: s.y, santa: 1 });
  for (const d of W.decoys) sprites.push({ y: d.y, decoy: d });
  for (const g of L.gifts) if (g.done) sprites.push({ y: g.y + 0.6, gift: g });
  sprites.sort((p, q) => p.y - q.y);
  let si = 0;
  for (let r = 0; r < L.h; r++) {
    c.drawImage(stat.rows[r], 0, r - MARG, L.w, MARG + 1);
    for (const d of L.doors) if (d.y === r) drawDoor(c, d, L);
    if (L.fire.y === r) drawFire(c, L, t);
    if (r === 0 || true) drawRowLights(c, L, r, t);
    while (si < sprites.length && sprites[si].y < r + 1) drawSprite(c, W, sprites[si++], t);
  }
  while (si < sprites.length) drawSprite(c, W, sprites[si++], t);
  /* above everything: gift markers, exit sign, noise, drones, snowballs */
  for (const g of L.gifts) if (!g.done) { const x = g.x + 0.5, y = g.y + 0.5 - 0.55 + Math.sin(t * 3 + g.x) * 0.06; c.save(); c.translate(x, y); c.fillStyle = g.req ? '#e8414f' : '#f6c343'; if (g.kind === 'stocking') { c.beginPath(); c.moveTo(-0.1, -0.2); c.lineTo(0.06, -0.2); c.lineTo(0.06, 0.06); c.lineTo(0.2, 0.12); c.lineTo(0.14, 0.22); c.lineTo(-0.1, 0.12); c.closePath(); c.fill(); stroke(c, 0.02); c.fillStyle = '#fff'; c.fillRect(-0.12, -0.24, 0.2, 0.07); } else { rr(c, -0.15, -0.12, 0.3, 0.26, 0.04); c.fill(); stroke(c, 0.02); c.fillStyle = '#fff'; c.fillRect(-0.025, -0.12, 0.05, 0.26); circ(c, -0.05, -0.15, 0.05); c.fill(); circ(c, 0.05, -0.15, 0.05); c.fill(); } c.restore(); }
  if (W.exitOpen) {
    const by = (L.fire.y === 0 ? 1 - WH - 0.9 : ey - 1.25) + Math.sin(t * 4) * 0.1, bx = L.fire.y === 0 ? L.fire.x + 0.5 : ex - 0.2;
    c.fillStyle = '#2fd47f'; c.beginPath(); c.moveTo(bx - 0.25, by - 0.1); c.lineTo(bx + 0.25, by - 0.1); c.lineTo(bx, by + 0.25); c.closePath(); c.fill(); stroke(c, 0.03);
    c.fillStyle = '#2fd47f'; rr(c, bx - 0.42, by - 0.52, 0.84, 0.34, 0.1); c.fill(); stroke(c, 0.03); c.fillStyle = '#062012'; c.font = '800 0.24px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('EXIT', bx, by - 0.27); c.textAlign = 'left';
    if (s && !W.ended && dist(s.x, s.y, ex, ey) > 3) { const a = Math.atan2(ey - s.y, ex - s.x), px = s.x + Math.cos(a) * 0.85, py = s.y - 0.45 + Math.sin(a) * 0.85; c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = 'rgba(47,212,127,.95)'; c.beginPath(); c.moveTo(0.22, 0); c.lineTo(-0.12, -0.15); c.lineTo(-0.05, 0); c.lineTo(-0.12, 0.15); c.closePath(); c.fill(); stroke(c, 0.025); c.restore(); }
  }
  for (const n of L.noisers) if (n.play > 0) { for (let k = 0; k < 3; k++) { const p = (t * 0.8 + k / 3) % 1; c.globalAlpha = 1 - p; c.fillStyle = '#c9a0ff'; c.font = '700 0.45px Fredoka, sans-serif'; c.fillText('♪', n.x - 0.2 + Math.sin(p * 6 + k) * 0.3, n.y - 0.8 - p * 1.2); } c.globalAlpha = 1; }
  for (const r of W.rings) { const p = r.t / 0.9, col = r.kind === 'creak' ? '255,170,80' : r.kind === 'decoy' ? '120,220,255' : r.kind === 'music' ? '200,160,255' : '255,255,255'; c.strokeStyle = `rgba(${col},${0.75 * (1 - p)})`; c.lineWidth = 0.06; circ(c, r.x, r.y, r.r * Math.min(1, p * 1.6)); c.stroke(); }
  for (const a of W.actors) if (a.kind === 'drone') drawDrone(c, a, t);
  if (opts.aim && s && !W.ended) {
    const p = aimLand(W, opts.aim.ang, opts.aim.d), col = p.hit ? '120,255,170' : '255,255,255';
    c.strokeStyle = `rgba(${col},.9)`; c.lineWidth = 0.05; c.setLineDash([0.08, 0.1]); c.beginPath();
    for (let i = 0; i <= 12; i++) { const k = i / 12, x = lerp(s.x, p.x, k), y = lerp(s.y - 0.5, p.y, k) - Math.sin(k * Math.PI) * 0.7; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(${col},.22)`; circ(c, p.x, p.y, 0.42); c.fill(); c.strokeStyle = `rgba(${col},.95)`; circ(c, p.x, p.y, 0.42); c.stroke();
  }
  for (const g of W.tosses) { if (g.landed) continue; const k = Math.min(1, g.t / 0.38), x = lerp(g.x0, g.x, k), y = lerp(g.y0 - 0.5, g.y, k) - Math.sin(k * Math.PI) * 0.7; ell(c, lerp(g.x0, g.x, k), lerp(g.y0, g.y, k), 0.15, 0.06, 'rgba(0,0,0,.3)'); c.save(); c.translate(x, y); c.rotate(k * 5); c.scale(0.5, 0.5); c.fillStyle = '#e8414f'; rr(c, -0.35, -0.35, 0.7, 0.7, 0.08); c.fill(); stroke(c); c.fillStyle = '#f6c343'; c.fillRect(-0.06, -0.35, 0.12, 0.7); c.fillRect(-0.35, -0.06, 0.7, 0.12); c.restore(); }
  for (const b of W.balls) { ell(c, b.x, b.y, 0.1, 0.04, 'rgba(0,0,0,.35)'); circ(c, b.x, b.y - 0.5, 0.11, '#ffffff'); stroke(c, 0.02); }
  for (const p of W.parts) { c.globalAlpha = 1 - p.t / p.life; c.fillStyle = p.col; c.fillRect(p.x - p.s, p.y - 0.4 - p.s, p.s * 2, p.s * 2); } c.globalAlpha = 1;
  c.textAlign = 'center';
  for (const tx of W.texts) { c.globalAlpha = 1 - tx.t / 1.3; c.fillStyle = tx.col; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 0.06; c.font = '700 0.42px Fredoka, sans-serif'; c.strokeText(tx.txt, tx.x, tx.y - 0.7 - tx.t * 0.6); c.fillText(tx.txt, tx.x, tx.y - 0.7 - tx.t * 0.6); } c.globalAlpha = 1; c.textAlign = 'left';
  if (L.theme === 'garden' || L.theme === 'roof') { c.fillStyle = 'rgba(240,248,255,.75)'; for (let i = 0; i < 60; i++) { const x = (i * 7.31 + Math.sin(t * 0.7 + i) * 0.6) % L.w, y = (i * 3.7 + t * (0.6 + (i % 5) * 0.12)) % (L.h + 1) - 1; circ(c, (x + L.w) % L.w, y, 0.035 + (i % 3) * 0.015); c.fill(); } }
  c.restore();
  /* night vignette */
  const cw = c.canvas.width, ch = c.canvas.height, vg = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
  vg.addColorStop(0, 'rgba(4,6,16,0)'); vg.addColorStop(1, 'rgba(4,6,16,.5)'); c.fillStyle = vg; c.fillRect(0, 0, cw, ch);
}
function drawRowLights(c, L, r, t) {
  const blink = Math.floor(t * 2);
  if (r === 0) for (let x = 0; x < L.w; x++) if (L.t[x] === WALL && tileAt(L, x, 1) !== WALL) circ(c, x + 0.5, 1 - WH + 0.06, 0.06, LIGHTS[(x + blink) % 5]);
  for (const x of [0, L.w - 1]) if (L.t[r * L.w + x] === WALL && !(L.fire.x === x && Math.abs(r - L.fire.y) <= 1)) circ(c, x + (x ? 0.2 : 0.8), r + 0.5 - WH, 0.06, LIGHTS[(r + blink + 2) % 5]);
}
function drawDoor(c, d, L) {
  const a = d.anim || 0, H = WH * 0.95, x = d.x, y = d.y, wood = '#8a5a35', woodTop = '#a06c42';
  if (d.vert) { const len = 1 - a * 0.78; box3(c, x + 0.38, y, 0.24, len, H, woodTop, wood); }
  else { const len = 1 - a * 0.78; box3(c, x, y + 0.38, len, 0.24, H, woodTop, wood); if (a < 0.5) circ(c, x + len - 0.15, y + 0.62 - H * 0.45, 0.04, '#e6c07a'); }
}
function drawFire(c, L, t) {
  const f = L.fire, fl = 0.5 + 0.15 * Math.sin(t * 9) + 0.1 * Math.sin(t * 23);
  const fx = f.y === 0 ? f.x + 0.5 : 0.68, fyy = f.y === 0 ? 1 - 0.12 : f.y + 0.5 - (WH + 0.3);
  const g = c.createRadialGradient(fx, fyy, 0.05, fx, fyy, 1.6); g.addColorStop(0, `rgba(255,150,60,${0.5 * fl})`); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; circ(c, fx, fyy, 1.6); c.fill();
  for (let k = 0; k < 3; k++) { const ox = (k - 1) * 0.14, h = 0.28 + 0.1 * Math.sin(t * 11 + k * 2); c.fillStyle = k === 1 ? '#ffd166' : '#ff7a2a'; c.beginPath(); c.moveTo(fx + ox - 0.09, fyy); c.quadraticCurveTo(fx + ox, fyy - h * 1.4, fx + ox + 0.09, fyy); c.closePath(); c.fill(); }
  circ(c, fx, fyy - 0.04, 0.06, '#fff0b0');
}
function drawSprite(c, W, sp, t) {
  const s = W.santa;
  if (sp.santa) {
    c.save(); c.translate(s.x, s.y);
    if (s.flying) { const k = Math.min(1, s.flying / 0.8); c.translate(0, -k * 1.6); c.rotate(k * 8); c.globalAlpha = 1 - k * 0.6; }
    if (s.exiting) { const k = Math.min(1, s.exiting / 0.7), f = W.L.fire; c.translate(((f.x + 0.5) - s.x) * k * 0.6, ((f.y + 0.5) - s.y) * k * 0.6 - k * 1.2); c.scale(1 - k * 0.6, 1 - k * 0.6); c.globalAlpha = 1 - k; }
    if (s.hidden) { const pk = (Math.sin(t * 2) > 0.3); c.translate(0, -0.55); circ(c, -0.08, 0, 0.06, '#fff'); circ(c, 0.08, 0, 0.06, '#fff'); circ(c, -0.08 + (pk ? 0.02 : 0), 0.01, 0.028, '#111'); circ(c, 0.08 + (pk ? 0.02 : 0), 0.01, 0.028, '#111'); }
    else if (s.disguise > 0 && !s.moving) { drawPresent(c, t, false); }
    else {
      const glow = c.createRadialGradient(0, -0.4, 0.1, 0, -0.4, 0.9); glow.addColorStop(0, 'rgba(255,130,130,.22)'); glow.addColorStop(1, 'rgba(255,130,130,0)'); c.fillStyle = glow; circ(c, 0, -0.4, 0.9); c.fill();
      if (s.inv > 0 && Math.floor(t * 12) % 2) c.globalAlpha = 0.4;
      figure(c, Object.assign({ ang: s.ang, moving: s.moving, sack: 0.35 + 0.65 * s.sack, seed: 1 }, SANTA_LOOK[W.santaType] || SANTA_LOOK.classic), t);
      if (s.disguise > 0) { c.strokeStyle = 'rgba(47,179,111,.9)'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, -1.35, 0.15, -Math.PI / 2, -Math.PI / 2 + TAU * (s.disguise / 6)); c.stroke(); }
    }
    c.restore();
    if (s.path && s.path.length && !W.ended) { const p = s.path[s.path.length - 1]; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.05; circ(c, p.x, p.y, 0.18 + 0.04 * Math.sin(t * 8)); c.stroke(); }
    return;
  }
  if (sp.decoy) { const d = sp.decoy; c.save(); c.translate(d.x, d.y); ell(c, 0, 0, 0.18, 0.07, 'rgba(0,0,0,.35)'); box3(c, -0.14, -0.08, 0.28, 0.08, 0.1, '#9a7448', '#7a5a36'); circ(c, 0, -0.28, 0.17, 'rgba(190,235,255,.7)'); stroke(c, 0.02); circ(c, -0.05, -0.32, 0.04, '#fff'); c.restore(); return; }
  if (sp.gift) { const g = sp.gift; c.save(); c.translate(g.x + 0.5, g.y + 0.6); c.scale(0.6, 0.6); ell(c, 0, 0.02, 0.32, 0.1, 'rgba(0,0,0,.35)'); box3(c, -0.28, -0.14, 0.56, 0.16, 0.42, g.req ? '#e8414f' : '#f6c343', g.req ? '#c62f3d' : '#d9a62c'); c.fillStyle = '#fff'; c.fillRect(-0.05, -0.56, 0.1, 0.58); c.restore(); return; }
  const a = sp.a;
  if (a.state === 'wrapped') { c.save(); c.translate(a.x, a.y); if (a.big) c.scale(1.3, 1.3); drawPresent(c, t, a.kind === 'dog'); c.restore(); return; }
  if (a.kind === 'sleeper' && a.state === 'sleep') {
    const b = a.bed, hz = b.w >= b.h, H = b.kind === 'bench' ? 0.28 : b.kind === 'armchair' ? 0.4 : 0.35;
    const hx = hz ? b.x + 0.38 : b.x + b.w / 2, hy = (hz ? b.y + b.h / 2 : b.y + 0.4) - H;
    c.fillStyle = a.colr || '#c06fa0'; if (b.kind === 'armchair') { rr(c, b.x + 0.2, b.y + 0.3 - H, 0.6, 0.5, 0.15); c.fill(); stroke(c, 0.02); } else { rr(c, hz ? b.x + 0.55 : b.x + 0.1, hz ? b.y + 0.1 - H : b.y + 0.55 - H, hz ? b.w - 0.7 : b.w - 0.2, hz ? b.h - 0.2 : b.h - 0.7, 0.15); c.fill(); stroke(c, 0.02); }
    circ(c, hx, hy, 0.18, '#f1c9a5'); stroke(c, 0.02); c.fillStyle = '#3a4bb0'; c.beginPath(); c.arc(hx, hy, 0.18, hz ? Math.PI * 0.5 : Math.PI, hz ? Math.PI * 1.5 : TAU); c.fill();
    if (a.stir > 0) bubble(c, hx + 0.25, hy - 0.2, '?', '#ff9a3c', '#20140a');
    else { const z = (t * 0.6 + a.phaseT) % 1; c.globalAlpha = 1 - z; c.fillStyle = '#dfe7ff'; c.font = '600 0.32px Fredoka, sans-serif'; c.fillText('Z', hx + 0.25 + z * 0.3, hy - 0.25 - z * 0.5); c.globalAlpha = 1; }
    return;
  }
  c.save(); c.translate(a.x, a.y);
  const moving = ['patrol', 'investigate', 'hunt', 'return', 'tobed', 'alert', 'chase'].includes(a.state) && !(a.state === 'patrol' && a.wait > 0);
  if (a.kind === 'dog') drawDog(c, a, t);
  else if (a.kind === 'walker' || a.kind === 'sleeper') figure(c, { ang: a.ang, moving, body: a.colr || '#c06fa0', stripe: 'rgba(255,255,255,.35)', hat: 'nightcap', skin: '#f1c9a5', legs: '#e9e2f5', seed: a.phaseT, alert: a.state === 'point' }, t);
  else figure(c, Object.assign({ ang: a.ang, moving, seed: a.phaseT }, guardLook(a)), t);
  c.restore();
  const top = a.kind === 'dog' ? 0.75 : (a.big ? 1.55 : 1.2);
  if (a.kind === 'dog' && a.state === 'sleep') { const z = (t * 0.6 + a.phaseT) % 1; c.globalAlpha = 1 - z; c.fillStyle = '#dfe7ff'; c.font = '600 0.3px Fredoka, sans-serif'; c.fillText('z', a.x + 0.2 + z * 0.3, a.y - 0.4 - z * 0.4); c.globalAlpha = 1; return; }
  if (['alert', 'chase', 'point'].includes(a.state)) bubble(c, a.x, a.y - top, '!', '#e8414f', '#fff');
  else if (['investigate', 'hunt', 'search', 'wake', 'tobed'].includes(a.state)) bubble(c, a.x, a.y - top, '?', '#ff9a3c', '#20140a');
  if (a.meter > 0.02 && !['alert', 'chase', 'point'].includes(a.state)) { c.strokeStyle = '#ff5a5f'; c.lineWidth = 0.07; c.beginPath(); c.ellipse(a.x, a.y, a.big ? 0.55 : 0.42, a.big ? 0.25 : 0.19, 0, -Math.PI / 2, -Math.PI / 2 + TAU * a.meter); c.stroke(); }
  if (a.sub === 'boss') for (let i = 0; i < a.hp; i++) circ(c, a.x - 0.25 + i * 0.25, a.y + 0.3, 0.08, '#f6c343');
  if (a.state === 'stun') for (let i = 0; i < 3; i++) { const an = t * 5 + i * 2.1; circ(c, a.x + Math.cos(an) * 0.35, a.y - top + 0.2 + Math.sin(an) * 0.1, 0.06, '#f6c343'); }
}
