/* ===== maps, modes, screens, input and the main loop ===== */
const MAPS = [
  { name: 'Snowy Garden', theme: 'garden', sub: 'Hedges, bushes and a dozing gardener', levels: [
    ['Front Gate', { type: 'deliver', rooms: 1, g: { P: 2, Z: 1 }, req: 2, bonus: 1, hides: 2, tip: 'Watch one patrol loop before you move, then go while their back is turned.' }],
    ['Hedge Rows', { type: 'takedown', rooms: 2, g: { P: 3, S: 1 }, bonus: 1, hides: 2, tip: 'Walk into a guard from behind or the side to gift-wrap them. Keep out of torch beams.' }],
    ['Crunchy Path', { type: 'deliver', rooms: 2, g: { P: 2, S: 1, Z: 1, d: 1 }, req: 3, bonus: 1, hides: 2, creak: 3, tip: 'Crunchy snow patches make noise even when you sneak. Guards walk over to check.' }],
    ['Kennel Corner', { type: 'deliver', rooms: 3, g: { P: 3, S: 1, d: 1, Z: 1 }, req: 3, bonus: 1, hides: 2, creak: 3, tip: 'Running is loud, so sneak past the sleeping dog.' }],
    ['Lantern Walk', { type: 'takedown', rooms: 3, g: { P: 3, S: 1, R: 1, d: 1, Z: 1 }, bonus: 1, hides: 3, creak: 2, tip: 'Sprinters are fast but see only a short way. Duck into a bush if someone spots you.' }],
    ["Gardener's Nap", { type: 'deliver', rooms: 3, g: { P: 3, S: 1, R: 1, Z: 2, d: 1 }, req: 3, bonus: 2, hides: 2, creak: 4, tip: 'The gardener naps on a bench. Noise wakes him, and he screams for the guards.' }],
    ['Frozen Fountain', { so: 2, type: 'takedown', rooms: 4, g: { P: 4, S: 1, R: 1, D: 1, Z: 1, W: 1 }, bonus: 2, hides: 3, creak: 3, tip: 'Awake dogs smell you up close. Wrap one from behind and it dozes off.' }],
    ['Wind Chime Way', { type: 'deliver', rooms: 4, g: { P: 3, S: 2, R: 1, W: 1, Z: 2, d: 1 }, req: 4, bonus: 2, hides: 3, creak: 3, music: 1, tip: 'Touch the wind chimes to make noise on purpose and pull guards away.' }],
    ['Night Kennels', { type: 'deliver', rooms: 4, g: { P: 4, S: 2, R: 1, d: 1, Z: 2, W: 1 }, req: 4, bonus: 2, hides: 3, creak: 4, tip: 'Plan a route first: the dotted-line button at the top shows every patrol path.' }],
    ['Gatehouse Showdown', { so: 1, type: 'takedown', rooms: 5, g: { P: 4, S: 2, R: 2, d: 1, Z: 2, W: 1 }, bonus: 2, hides: 3, creak: 4, tip: 'Wrap all seven guards. Take the lonely ones first.' }],
  ] },
  { name: 'The Mansion', theme: 'mansion', sub: 'Bedrooms, doors, wardrobes and a ballroom', levels: [
    ['Upstairs Landing', { type: 'deliver', rooms: 2, g: { P: 2, S: 1, Z: 3 }, req: 3, bonus: 1, hides: 2, tip: 'Closed doors block torch beams until someone walks through. Fill the stockings by the beds.' }],
    ['Guest Wing', { type: 'deliver', rooms: 3, g: { P: 3, S: 1, Z: 2, d: 1 }, req: 3, bonus: 1, hides: 3, creak: 3, tip: 'Hide in a wardrobe to shake off a guard who is chasing you.' }],
    ['Ballroom Watch', { type: 'takedown', rooms: 3, g: { P: 3, S: 1, B: 1, Z: 2, W: 1 }, bonus: 1, hides: 2, creak: 2, tip: 'Blasters see far and throw fast. Never cross their long beam.' }],
    ['Sleepwalker', { so: 1, type: 'deliver', rooms: 3, g: { P: 3, S: 1, B: 1, W: 1, Z: 2, d: 1 }, req: 3, bonus: 2, hides: 2, creak: 4, music: 1, tip: 'Someone is sleepwalking. Family cannot be wrapped, so stay out of their sight.' }],
    ['Kitchen Bulldog', { type: 'deliver', rooms: 4, g: { P: 3, S: 1, B: 1, d: 1, Z: 3, W: 1 }, req: 4, bonus: 1, hides: 3, creak: 4, tip: 'Creaky boards near doors are noisy. Step around them.' }],
    ['Night Shift', { so: 1, type: 'takedown', rooms: 4, g: { P: 3, S: 1, R: 1, B: 1, D: 1, Z: 3, W: 1 }, bonus: 2, hides: 3, creak: 3, tip: 'A wrapped guard left in plain sight makes the others curious.' }],
    ['Gramophone Trick', { so: 1, type: 'deliver', rooms: 4, g: { P: 4, S: 1, B: 1, W: 1, Z: 3, d: 1 }, req: 4, bonus: 2, hides: 3, creak: 5, music: 1, tip: 'Start the gramophone to pull guards into one room, then slip past.' }],
    ['Long Corridors', { so: 1, type: 'takedown', rooms: 5, g: { P: 4, S: 1, R: 1, B: 2, Z: 3, W: 1 }, bonus: 2, hides: 3, creak: 4, tip: 'Seven guards. Use doors to stay out of sight while you wait.' }],
    ['Whole Family Home', { so: 4, type: 'deliver', rooms: 5, g: { P: 4, S: 2, R: 1, B: 1, D: 1, W: 1, Z: 3 }, req: 5, bonus: 2, hides: 3, creak: 5, music: 1, tip: 'Five stockings, a whole family and a dog. Plan your route first.' }],
    ['Lieutenant Vell', { so: 1, type: 'boss', rooms: 4, g: { P: 3, S: 2, R: 1, B: 1, Z: 3, W: 1, d: 1 }, boss: { name: 'Lieutenant Vell', hp: 2 }, bonus: 2, hides: 3, creak: 3, tip: 'Lieutenant Vell takes two wraps. Each one sends the guards running at you, so hide.' }],
  ] },
  { name: 'Gallery & Rooftop', theme: 'gallery', sub: 'Glass cases, drones, shields and the boss', levels: [
    ['East Gallery', { type: 'deliver', rooms: 2, g: { P: 3, S: 1, F: 1, W: 1, Z: 2 }, req: 3, bonus: 1, hides: 2, tip: 'Floodlight drones cannot be wrapped. Stay out of their light or you are caught on camera.' }],
    ['Shield Wall', { type: 'takedown', rooms: 3, g: { P: 3, S: 1, H: 1, F: 1, Z: 1, W: 1, d: 1 }, bonus: 1, hides: 2, creak: 2, tip: 'Shield guards can only be wrapped from straight behind.' }],
    ['Statue Hall', { type: 'deliver', rooms: 3, g: { P: 3, S: 1, H: 1, F: 1, W: 1, Z: 2, d: 1 }, req: 3, bonus: 1, hides: 3, creak: 4, tip: 'Creaky parquet near doorways gives you away.' }],
    ['Glass Cases', { so: 1, type: 'takedown', rooms: 4, g: { P: 3, S: 1, B: 1, H: 1, F: 1, Z: 2, W: 1, d: 1 }, bonus: 2, hides: 3, creak: 3, tip: 'The Gift-box disguise in the shop fools guards while you stand still.' }],
    ["Grandpa's Lounge", { so: 1, type: 'deliver', rooms: 4, g: { P: 3, S: 1, R: 1, H: 1, F: 1, d: 1, W: 1, Z: 3 }, req: 4, bonus: 2, hides: 3, creak: 4, music: 1, tip: 'Switch on the radio to draw the Nightwatch away from the stockings.' }],
    ['Vault Patrol', { type: 'takedown', rooms: 4, g: { P: 3, S: 2, R: 1, B: 1, H: 1, F: 1, Z: 2, W: 1 }, bonus: 2, hides: 3, creak: 4, tip: 'Five different guard types in one floor.' }],
    ['Two Drones', { type: 'deliver', rooms: 5, g: { P: 4, S: 1, H: 1, F: 2, Z: 3, W: 1, d: 1 }, req: 4, bonus: 2, hides: 3, creak: 5, tip: 'Watch both drone loops before you move.' }],
    ['Night Museum', { type: 'takedown', rooms: 5, g: { P: 4, S: 1, R: 1, B: 1, H: 1, F: 1, D: 1, Z: 2, W: 1 }, bonus: 2, hides: 3, creak: 4, tip: 'A dog on patrol can sniff you out of a corner.' }],
    ['Grand Exhibit', { so: 1, type: 'deliver', rooms: 5, g: { P: 4, S: 2, R: 1, B: 1, H: 1, F: 2, W: 1, Z: 2, d: 1 }, req: 5, bonus: 2, hides: 4, creak: 5, music: 1, tip: 'The last floor before the roof. Everything at once.' }],
    ['Captain Brask', { so: 12, type: 'boss', theme: 'roof', rooms: 1, g: { P: 3, S: 2, R: 1, B: 1, H: 1, F: 1, d: 1, W: 1 }, boss: { name: 'Captain Brask', hp: 3 }, bonus: 2, hides: 3, creak: 4, tip: 'Captain Brask, head of the Nightwatch. Three wraps put him to sleep for good.' }],
  ] },
];
const PUNCH = {
  deliver: ['Every stocking is full and nobody saw a thing.', 'The Frostwells wake up to presents they never heard arrive.', 'Not a creak, not a jingle. Just gifts.'],
  takedown: ['The Frostwells wake up to find their security crew wrapped under the tree.', 'The Nightwatch is snoring in ribbons.', 'Best-wrapped security team in town.'],
  boss: ['The boss is a present now. Merry Christmas, Nightwatch.'],
};
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const joyMode = () => SAVE.controls === 'joy' || (SAVE.controls !== 'tap' && matchMedia('(pointer:coarse)').matches);
const G = { joy: { L: null, R: null }, mouseAim: null, screen: 'menu', mode: 'story', map: 0, lvl: 0, W: null, base: null, L: null, stat: null, view: { ts: 32, ox: 0, oy: 0 }, input: { kx: 0, ky: 0, run: false }, keys: {}, runToggle: false, routesOn: false, routesT: 0, paused: false, endT: 0, rush: null, endless: null, cache: new Map(), portrait: false, toastT: 0 };

function specFor(mode, map, lvl, n) {
  if (mode === 'endless') return endlessSpec(n);
  const [name, s] = MAPS[map].levels[lvl];
  return Object.assign({ theme: MAPS[map].theme, name, speed: 1 + lvl * 0.025 + map * 0.05 }, s);
}
function endlessSpec(n) {
  const theme = ['garden', 'mansion', 'gallery'][n % 3], type = n % 3 === 2 ? 'takedown' : 'deliver', R = RNG(G.endless.seed + n * 31);
  const pool = ['P', 'P', 'S'].concat(n >= 1 ? ['R'] : [], n >= 3 ? ['B'] : [], n >= 4 ? ['H'] : [], n >= 2 ? ['D'] : []);
  const g = {}; const k = Math.min(10, 2 + Math.floor(n * 0.8));
  for (let i = 0; i < k; i++) { const t = R.pick(pool); g[t] = (g[t] || 0) + 1; }
  if (theme === 'gallery' && n >= 2) g.F = 1 + (n >= 8 ? 1 : 0);
  if (theme !== 'gallery') g.Z = 1 + (n >= 4 ? 1 : 0) + (n >= 8 ? 1 : 0);
  if (n >= 2) g.W = 1; if (n >= 1) g.d = 1;
  return { theme, type, name: 'House ' + (n + 1), rooms: Math.min(5, 2 + Math.floor(n / 2)), g, req: Math.min(5, 2 + Math.floor(n / 3)), bonus: 1 + (n > 3 ? 1 : 0), hides: 3, creak: Math.min(6, 1 + n), music: n >= 2 ? 1 : 0, speed: 1 + Math.min(0.35, n * 0.025), tip: 'One snowball ends the run. How many houses can you visit?' };
}
function levelKey() { return G.mode === 'endless' ? 'e' + G.endless.seed + '-' + G.endless.n : G.map + '-' + G.lvl; }
function getBase() {
  const k = levelKey(); if (G.cache.has(k)) return G.cache.get(k);
  const spec = specFor(G.mode, G.map, G.lvl, G.endless && G.endless.n);
  const seed = G.mode === 'endless' ? G.endless.seed + G.endless.n * 977 : (G.map * 100 + G.lvl) * 1013 + 7 + (spec.so || 0) * 104729;
  const L = genLevel(spec, seed, idleSafe); G.cache.set(k, L); return L;
}
function orientLevel(base) { return G.portrait ? transposeLevel(base) : transposeLevel(transposeLevel(base)); }
const COLR = ['#c06fa0', '#5fa8a0', '#d08a4a', '#8a7ad0'];
function startLevel(showIntro = true) {
  hideOv(); hideHome();
  G.base = getBase(); G.L = orientLevel(G.base);
  G.W = makeWorld(G.L, { santa: SAVE.santa, gadget: SAVE.gadget, speed: G.L.spec.speed || 1 });
  G.W.actors.forEach((a, i) => a.colr = COLR[i % COLR.length]);
  G.L.doors.forEach(d => d.anim = 0);
  G.screen = showIntro ? 'intro' : 'play'; resetJoy();
  layout(); if (G.W.L !== G.L) return;
  G.endT = 0; G.paused = false;
  setHud(true);
  if (showIntro) showIntroCard(); else G.routesT = 1.5;
}
function goalText(W, L) {
  const s = L.spec;
  if (s.type === 'deliver') return `Leave ${W.reqTotal} gifts, then escape`;
  if (s.type === 'takedown') return `Wrap all ${W.guardTotal} guards, then escape`;
  const b = W.actors.find(a => a.sub === 'boss'); return `Wrap ${b ? b.name : 'the boss'}, then escape`;
}
function levelTitle() {
  if (G.mode === 'endless') return `Night Shift · House ${G.endless.n + 1}`;
  return `${MAPS[G.map].name} · ${G.lvl + 1}. ${MAPS[G.map].levels[G.lvl][0]}`;
}
const WHO = [
  ['patrol', 'P', 'Patroller', 'Patrollers', 'Watch the loop, wait for the turn, then wrap from behind.'],
  ['sentry', 'S', 'Sentry', 'Sentries', 'The torch sweeps side to side. Move in while it points away.'],
  ['sprinter', 'R', 'Sprinter', 'Sprinters', 'Fast, with a short beam. Wait behind a corner and wrap as they pass.'],
  ['blaster', 'B', 'Blaster', 'Blasters', 'Long beam and fast snowballs. Go round the beam, never across it.'],
  ['shield', 'H', 'Shield guard', 'Shield guards', 'Only a wrap from straight behind works.'],
  ['boss', 'boss', 'Boss', 'Bosses', 'Takes several wraps, and each one sends the crew after you.'],
  ['dogA', 'D', 'Guard dog', 'Guard dogs', 'A dog smells you up close and barks. Wrap it from behind.'],
  ['dogS', 'd', 'Sleeping dog', 'Sleeping dogs', 'Noise wakes a sleeping dog, and so does standing right next to it.'],
  ['sleeper', 'Z', 'Sleeping family member', 'Sleeping family members', 'Noise wakes them, and they scream for the guards.'],
  ['walker', 'W', 'Sleepwalker', 'Sleepwalkers', "Can't be wrapped. Stay out of their sight."],
  ['drone', 'F', 'Floodlight drone', 'Floodlight drones', "Can't be wrapped. About a second in its light and you're caught."],
];
function whoKey(a) { return a.kind === 'drone' ? 'drone' : a.kind === 'sleeper' ? 'sleeper' : a.kind === 'walker' ? 'walker' : a.kind === 'dog' ? (a.asleep ? 'dogS' : 'dogA') : a.sub; }
function seenBefore(code) {
  if (G.mode === 'endless') return true;
  for (let m = 0; m <= G.map; m++) for (let l = 0; l < (m < G.map ? 10 : G.lvl); l++) { const sp = MAPS[m].levels[l][1]; if (code === 'boss' ? sp.boss : sp.g[code]) return true; }
  return false;
}
function showIntroCard() {
  const W = G.W, L = G.L, s = L.spec, joy = joyMode(), boss = W.actors.find(a => a.sub === 'boss');
  const giftHow = joy && matchMedia('(pointer:coarse)').matches ? 'walk over a spot, or aim with the right joystick and let go to throw' : joy ? 'walk over a spot, or point the mouse and click to throw' : 'walk over each spot';
  const steps = [];
  if (s.type === 'deliver') steps.push(`Leave <b>${W.reqTotal} gifts</b> on the red glowing spots: ${giftHow}.`);
  else if (s.type === 'takedown') steps.push(`Gift-wrap all <b>${W.guardTotal} guards</b> by walking into them from behind or the side.`);
  else steps.push(`Wrap <b>${esc(boss.name)}</b> ${boss.hp} times from behind. After each wrap the crew comes running, so get out of sight.`);
  steps.push('Stay out of the torch beams. If a beam turns red, break the line of sight or hide in a spot with a green ring.');
  const extra = [];
  if (L.t.some(t => t === CREAK)) extra.push(L.theme === 'garden' ? 'step around the crunchy snow patches' : 'step around the cracked, creaky boards');
  if (L.noisers.length) extra.push(`touch the ${THEMES[L.theme].music === 'chimes' ? 'wind chimes' : THEMES[L.theme].music} to pull guards over to it`);
  if (extra.length) steps.push(extra.map((t, i) => i ? t : t[0].toUpperCase() + t.slice(1)).join(', and ') + '.');
  steps.push('When the green EXIT sign appears, walk back to the fireplace.');
  const counts = {}; for (const a of W.actors) { const k = whoKey(a); counts[k] = (counts[k] || 0) + 1; }
  const who = WHO.filter(w => counts[w[0]]).map(w => { const n = counts[w[0]], nm = w[0] === 'boss' ? esc(boss.name) : (n > 1 ? n + ' ' + w[3] : '1 ' + w[2]); return `<li><b>${nm}</b>${seenBefore(w[1]) ? '' : ' <span style="color:#f6c343">NEW</span>'}: ${w[4]}</li>`; }).join('');
  const total = W.actors.length;
  const tiles = WHO.filter(w => counts[w[0]]).map(w => { const n = counts[w[0]], nm = w[0] === 'boss' ? esc(boss.name) : (n > 1 ? w[3] : w[2]);
    return `<div class="who"><canvas width="112" height="112" data-who="${w[0]}"></canvas><div><b><em>${n}</em> ${nm}${seenBefore(w[1]) ? '' : '<span class="new">NEW</span>'}</b><span>${w[4]}</span></div></div>`; }).join('');
  const kicker = G.mode === 'endless' ? 'Night Shift' : `${MAPS[G.map].name} · Level ${G.lvl + 1}`;
  const title = G.mode === 'endless' ? `House ${G.endless.n + 1}` : MAPS[G.map].levels[G.lvl][0];
  const goal = s.type === 'deliver' ? [W.reqTotal, 'gifts to leave', '🎁'] : s.type === 'takedown' ? [W.guardTotal, 'guards to wrap', '🎀'] : [boss.hp, 'wraps on ' + esc(boss.name), '👑'];
  const rush = G.mode === 'rush' ? `<div class="clock">⏱ ${fmt(G.rush.clock)} left on the clock</div>` : '';
  showOv(`<div class="fest"><i class="cane"></i>
  <div class="lvhead"><div class="badge">${G.mode === 'endless' ? G.endless.n + 1 : G.lvl + 1}</div><div><div class="kick">${esc(kicker)}</div><h2 class="lvname">${esc(title)}</h2></div></div>
  <div class="goalrow"><div class="goal"><span class="gi">${goal[2]}</span><b>${goal[0]}</b><span>${goal[1]}</span></div><div class="goal sm"><b>${total}</b><span>people in the house</span></div></div>${rush}
  <div class="sec">How to clear it</div><ol class="steps">${steps.map((t, i) => `<li><i>${i + 1}</i><span>${t}</span></li>`).join('')}</ol>
  <div class="sec">Who's here</div><div class="whos">${tiles}</div>
  ${s.tip ? `<div class="tipnote"><b>Tip</b>${esc(s.tip)}</div>` : ''}
  <div class="starsrow"><div><i>★</i>Escape</div><div><i>★</i>Every gold bonus gift${W.bonusTotal ? ` (${W.bonusTotal})` : ''}</div><div><i>★</i>Never raise the alarm</div></div>
  <p class="ctl">${controlsLine()} Dotted lines are patrol routes.</p>
  <div class="footbar"><button class="cbtn go" id="goStart">Start</button><button class="cbtn" id="goMenu">Menu</button></div></div>`);
  $('ovc').classList.add('festc');
  $('ovc').querySelectorAll('canvas[data-who]').forEach(cv => { const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 112, 112); x.translate(56, 104); x.scale(68, 68); whoPortrait(x, cv.dataset.who); });
  $('goStart').onclick = () => { SFX.init(); SFX.click(); hideOv(); G.screen = 'play'; G.routesT = 2.2; };
  $('goMenu').onclick = () => toMenu();
  G.routesT = 99;
}
function whoPortrait(c, k) {
  if (k === 'dogA' || k === 'dogS') { c.translate(0, -0.1); c.scale(1.5, 1.5); drawDog(c, { ang: 0.3, state: k === 'dogS' ? 'sleep' : 'patrol' }, 0); return; }
  if (k === 'drone') { c.translate(0, 0.25); drawDrone(c, { x: 0, y: 0, phaseT: 0 }, 0); return; }
  if (k === 'sleeper' || k === 'walker') { figure(c, { ang: Math.PI / 2, body: '#c06fa0', stripe: 'rgba(255,255,255,.35)', hat: 'nightcap', skin: '#f1c9a5', legs: '#e9e2f5', seed: 0 }, 0); return; }
  const lk = guardLook({ sub: k, state: 'patrol' }); if (lk.sc) { c.scale(1 / lk.sc, 1 / lk.sc); }
  figure(c, Object.assign({ ang: Math.PI / 2 - 0.3, seed: 0 }, lk), 0);
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = t => { t = Math.max(0, t); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); };

/* ----- layout ----- */
function layout() {
  const st = $('stage'), r = st.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const portrait = r.height > r.width * 1.05;
  if (portrait !== G.portrait) {
    G.portrait = portrait;
    if (G.base && (G.screen === 'play' || G.screen === 'intro' || G.screen === 'pause')) { const was = G.screen; startLevel(was !== 'play'); if (was === 'play') toast('Screen turned, so the level restarted'); return; }
    if (G.demoBase) setupDemo();
  }
  const W = G.screen === 'menu' || !G.W ? G.demo : G.W; if (!W) return;
  if (W === G.W && W.L !== G.L) return;
  const pad = G.screen !== 'menu' && joyMode() && G.portrait ? Math.round(118 * dpr) : 0;
  const L = W.L, ts = Math.min(cv.width / L.w, (cv.height - pad) / L.h);
  G.view = { ts, ox: (cv.width - L.w * ts) / 2, oy: (cv.height - pad - L.h * ts) / 2 };
  W.stat = buildStatic(L, ts);
}
function setupDemo() {
  if (!G.demoBase) G.demoBase = genLevel({ theme: 'mansion', type: 'deliver', rooms: 4, g: { P: 3, S: 1, B: 1, W: 1, Z: 2 }, req: 3, bonus: 1, hides: 3, creak: 3, music: 1 }, 4242, null);
  const L = G.portrait ? transposeLevel(G.demoBase) : transposeLevel(transposeLevel(G.demoBase));
  G.demo = makeWorld(L, { demo: true }); G.demo.actors.forEach((a, i) => a.colr = COLR[i % 4]);
}

/* ----- HUD ----- */
function setHud(on) { $('hud').classList.toggle('hide', !on); $('ctrls').classList.toggle('hide', !on); const j = on && joyMode(); $('ctrls').classList.toggle('joym', j); const sticks = j && matchMedia('(pointer:coarse)').matches; $('joyL').classList.toggle('hide', !sticks); $('joyR').classList.toggle('hide', !sticks); }
const controlsLine = () => joyMode() ? (matchMedia('(pointer:coarse)').matches ? 'Left joystick moves Santa (push it all the way to run). Right joystick turns him to aim; let go to throw a gift onto a glowing spot.' : 'WASD or arrows move, Shift runs. Point the mouse to aim and click to throw a gift onto a glowing spot.') : 'Tap or click to sneak there, double-tap to run. Walk over glowing spots to leave gifts.';
function updHud() {
  const W = G.W; if (!W) return;
  $('hName').textContent = levelTitle(); $('hGoal').textContent = goalText(W, W.L);
  const ph = $('hPhase'); ph.className = 'chip ' + W.phase; ph.textContent = W.phase === 'alert' ? 'ALERT' : W.phase === 'search' ? 'Searching' : 'Calm';
  const s = W.L.spec;
  if (s.type === 'deliver') { const d = W.L.gifts.filter(g => g.req && g.done).length; $('hObj').textContent = `🎁 ${d}/${W.reqTotal}`; }
  else if (s.type === 'takedown') $('hObj').textContent = `🎀 ${W.actors.filter(a => a.kind === 'guard' && a.state === 'wrapped').length}/${W.guardTotal}`;
  else { const b = W.actors.find(a => a.sub === 'boss'); $('hObj').textContent = `👑 ${b && b.state === 'wrapped' ? 0 : b ? b.hp : 0} left`; }
  if (W.exitOpen) $('hObj').textContent = 'Exit open';
  $('hCoins').textContent = '🍬 ' + (SAVE.coins + W.coins);
  $('hTime').textContent = G.mode === 'rush' ? fmt(G.rush.clock) : fmt(W.t);
  $('hTime').style.color = G.mode === 'rush' && G.rush.clock < 20 ? '#ff6b78' : '';
  $('gN').textContent = W.gadgetUses; $('bGadget').classList.toggle('off', W.gadgetUses <= 0);
  $('gName').textContent = GADGETS[W.gadget].short; $('bRun').classList.toggle('on', G.runToggle || G.input.run);
  $('bRoutes').classList.toggle('on', G.routesOn);
}
function toast(msg, t = 2.4) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); G.toastT = t; }

/* ----- overlays ----- */
function showOv(html, wide) { $('ovc').className = 'card' + (wide ? ' wide' : ''); $('ovc').innerHTML = html; $('ov').classList.add('show'); const b = $('ovc').querySelector('button.p, button'); if (b && matchMedia('(pointer:fine)').matches) b.focus({ preventScroll: true }); }
function hideOv() { $('ov').classList.remove('show'); }
function totalStars() { return Object.values(SAVE.stars).reduce((a, b) => a + b, 0); }
function toMenu() {
  G.screen = 'menu'; G.W = null; G.paused = false; setHud(false); hideOv(); if (!G.demo) setupDemo();
  $('app').classList.add('home'); $('home').classList.remove('hide'); layout(); refreshHome();
}
function hideHome() { $('home').classList.add('hide'); $('app').classList.remove('home'); }
const SKEYS = Object.keys(SANTAS);
G.hmSel = null; G.hmMode = 'story'; G.hmT = 0; G.hmSnow = [];
function nextStory() {
  for (let m = 0; m < 3; m++) { if (!mapUnlocked(m)) break; for (let l = 0; l < 10; l++) if (lvlUnlocked(m, l) && !SAVE.cleared[m + '-' + l]) return { m, l }; }
  return null;
}
function refreshHome() {
  if (G.hmSel == null || !SANTAS[SKEYS[G.hmSel]]) G.hmSel = Math.max(0, SKEYS.indexOf(SAVE.santa));
  const k = SKEYS[G.hmSel], it = SANTAS[k], own = !!SAVE.owned[k], eq = SAVE.santa === k;
  $('hmCoins').textContent = '🍬 ' + SAVE.coins; $('hmStars').textContent = '★ ' + totalStars() + '/90';
  $('hmSnd').classList.toggle('off', !SAVE.sound);
  $('hmDots').innerHTML = SKEYS.map((q, i) => `<u class="${i === G.hmSel ? 'on' : SAVE.owned[q] ? 'own' : ''}"></u>`).join('');
  $('hmName').textContent = it.name; $('hmDesc').textContent = it.desc;
  $('hmLock').classList.toggle('hide', own);
  const act = $('hmAct');
  if (eq) act.innerHTML = '<span class="tag glass">Playing as this Santa</span>';
  else if (own) act.innerHTML = '<button class="gbtn glass use" id="hmUse">Play as this Santa</button>';
  else act.innerHTML = `<button class="gbtn glass buy" id="hmBuy" ${SAVE.coins < it.price ? 'disabled' : ''}>${SAVE.coins < it.price ? 'Need 🍬 ' + it.price : 'Unlock for 🍬 ' + it.price}</button>`;
  if ($('hmUse')) $('hmUse').onclick = () => { SFX.init(); SFX.click(); SAVE.santa = k; store(); refreshHome(); };
  if ($('hmBuy')) $('hmBuy').onclick = () => { SFX.init(); if (SAVE.owned[k] || SAVE.coins < it.price) return; SAVE.coins -= it.price; SAVE.owned[k] = 1; SAVE.santa = k; store(); SFX.coin(); toast(it.name + ' unlocked', 1.6); refreshHome(); };
  const g = GADGETS[SAVE.gadget] || GADGETS.decoy; $('hmGName').textContent = g.short[0] + g.short.slice(1).toLowerCase() + ' ×' + g.uses;
  const gx = $('hmGCv').getContext('2d'); gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, 96, 96); gx.setTransform(40, 0, 0, 40, 48, 50); gadgetIcon(gx, SAVE.gadget);
  $('home').querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.mode === G.hmMode));
  $('home').querySelector('.tabs').style.setProperty('--ti', ['story', 'rush', 'endless'].indexOf(G.hmMode));
  $('tbStory').textContent = '★ ' + totalStars() + '/90';
  const rb = SAVE.rushBest.filter(v => v != null); $('tbRush').textContent = rb.length ? 'Best ' + fmt(Math.max(...rb)) + ' left' : 'Beat the clock';
  $('tbEnd').textContent = 'Best ' + SAVE.endlessBest + ' house' + (SAVE.endlessBest === 1 ? '' : 's');
  let nx;
  if (G.hmMode === 'story') { const n = nextStory(); nx = n ? `Next: ${MAPS[n.m].name} · ${n.l + 1}. ${MAPS[n.m].levels[n.l][0]}` : 'Every level cleared. Pick any level to replay.'; }
  else if (G.hmMode === 'rush') nx = 'Pick a map, then clear all 10 levels on one clock';
  else nx = 'Endless houses until the Nightwatch catches you';
  $('hmNextLv').textContent = nx;
}
function homePlay() {
  SFX.init(); SFX.click(); if (!SAVE.owned[SKEYS[G.hmSel]]) { G.hmSel = Math.max(0, SKEYS.indexOf(SAVE.santa)); refreshHome(); }
  if (G.hmMode === 'rush') return mapSelect('rush');
  if (G.hmMode === 'endless') { hideHome(); return startEndless(); }
  const n = nextStory(); if (!n) return mapSelect('story');
  G.mode = 'story'; G.map = n.m; G.lvl = n.l; hideHome(); startLevel(true);
}
function cycleSanta(d) { SFX.init(); SFX.click(); G.hmSel = (G.hmSel + d + SKEYS.length) % SKEYS.length; const k = SKEYS[G.hmSel]; if (SAVE.owned[k]) { SAVE.santa = k; store(); } refreshHome(); }
function cycleGadget() {
  SFX.init(); SFX.click(); const own = Object.keys(GADGETS).filter(k => SAVE.owned[k]);
  if (own.length < 2) return shop();
  SAVE.gadget = own[(own.indexOf(SAVE.gadget) + 1) % own.length]; store(); toast('Gadget: ' + GADGETS[SAVE.gadget].name, 1.4); refreshHome();
}
if (/Chrome\//.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent)) $('home').classList.add('lens');
$('home').addEventListener('pointermove', e => { const r = $('home').getBoundingClientRect(); $('home').style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); $('home').style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); });
$('hmPrev').onclick = () => cycleSanta(-1); $('hmNext').onclick = () => cycleSanta(1);
$('hmPlay').onclick = homePlay; $('hmGad').onclick = cycleGadget;
$('hmShop').onclick = () => { SFX.init(); SFX.click(); shop(); };
$('hmLv').onclick = () => { SFX.init(); SFX.click(); mapSelect(G.hmMode === 'rush' ? 'rush' : 'story'); };
$('hmHow').onclick = () => { SFX.init(); SFX.click(); howTo(); };
$('hmSet').onclick = () => { SFX.init(); SFX.click(); settings(); };
$('hmSnd').onclick = () => { SFX.init(); SAVE.sound ^= 1; store(); SFX.refresh(); refreshHome(); if (SAVE.sound) SFX.click(); };
$('home').querySelectorAll('.tab').forEach(t => t.onclick = () => { SFX.init(); SFX.click(); G.hmMode = t.dataset.mode; refreshHome(); });
{ let sx = null; const hc = $('hmSpot');
  hc.addEventListener('pointerdown', e => { sx = e.clientX; });
  hc.addEventListener('pointerup', e => { if (sx != null && Math.abs(e.clientX - sx) > 40) cycleSanta(e.clientX < sx ? 1 : -1); sx = null; }); }
/* ----- home page backdrop: a winter night painted behind the glass ----- */
const HM = { bg: null, w: 0, h: 0, stars: [], snow: [], bokeh: [] };
function homeStatic(w, h, dpr) {
  const R = RNG(77), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#070b26'); g.addColorStop(0.45, '#17184a'); g.addColorStop(0.72, '#3a1d4e'); g.addColorStop(1, '#5a2340');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  /* moon */
  const mx = w * 0.8, my = h * 0.16, mr = Math.min(w, h) * 0.07;
  g = c.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 5); g.addColorStop(0, 'rgba(255,240,210,.35)'); g.addColorStop(1, 'rgba(255,240,210,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  circ(c, mx, my, mr, '#fff4dc'); circ(c, mx - mr * 0.3, my - mr * 0.15, mr * 0.18, 'rgba(220,200,170,.5)'); circ(c, mx + mr * 0.25, my + mr * 0.3, mr * 0.12, 'rgba(220,200,170,.45)');
  /* far snowy hills */
  const hill = (base, amp, col, seed) => { const r = RNG(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += w / 40) c.lineTo(x, base + Math.sin(x / w * 6 + seed) * amp + Math.sin(x / w * 17 + seed * 2) * amp * 0.3 + r() * amp * 0.1); c.lineTo(w, h); c.fill(); };
  hill(h * 0.6, h * 0.04, '#2a2c66', 3); hill(h * 0.66, h * 0.035, '#3b3f80', 5);
  /* pine trees */
  for (let i = 0; i < 18; i++) { const x = R() * w, y = h * (0.62 + R() * 0.08), s = h * (0.04 + R() * 0.05); c.fillStyle = '#1b2a4a'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - s * (1.2 - k * 0.3)); c.lineTo(x - s * (0.35 + k * 0.1), y - s * (0.45 - k * 0.3)); c.lineTo(x + s * (0.35 + k * 0.1), y - s * (0.45 - k * 0.3)); c.fill(); } c.fillStyle = 'rgba(230,240,255,.55)'; c.beginPath(); c.moveTo(x, y - s * 1.2); c.lineTo(x - s * 0.12, y - s * 0.95); c.lineTo(x + s * 0.12, y - s * 0.95); c.fill(); }
  /* row of houses with warm windows and snowy roofs */
  const by = h * 0.74; let x = -w * 0.05;
  while (x < w * 1.05) {
    const hw = Math.max(54 * dpr, w * (0.1 + R() * 0.07)), hh = hw * (0.55 + R() * 0.3), rf = hw * (0.35 + R() * 0.15);
    c.fillStyle = R() < 0.5 ? '#2b2148' : '#241c3e'; c.fillRect(x, by - hh, hw, hh + h);
    c.fillStyle = '#1a1430'; c.beginPath(); c.moveTo(x - hw * 0.06, by - hh); c.lineTo(x + hw / 2, by - hh - rf); c.lineTo(x + hw * 1.06, by - hh); c.fill();
    c.fillStyle = '#e8eeff'; c.beginPath(); c.moveTo(x - hw * 0.08, by - hh + 2 * dpr); c.lineTo(x + hw / 2, by - hh - rf - 3 * dpr); c.lineTo(x + hw * 1.08, by - hh + 2 * dpr); c.lineTo(x + hw * 0.95, by - hh + 5 * dpr); c.lineTo(x + hw / 2, by - hh - rf + 6 * dpr); c.lineTo(x + hw * 0.05, by - hh + 5 * dpr); c.fill();
    c.fillStyle = '#1a1430'; c.fillRect(x + hw * 0.7, by - hh - rf * 0.75, hw * 0.1, rf * 0.5); c.fillStyle = '#e8eeff'; c.fillRect(x + hw * 0.69, by - hh - rf * 0.78, hw * 0.12, 3 * dpr);
    const cols = 2 + (R() * 2 | 0), rows = hh > hw * 0.7 ? 2 : 1;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { if (R() < 0.25) continue; const wx = x + hw * (0.18 + i * (0.64 / cols)), wy = by - hh + hh * (0.2 + j * 0.42), ww = hw * 0.14, wh = hh * 0.22;
      g = c.createRadialGradient(wx + ww / 2, wy + wh / 2, 0, wx + ww / 2, wy + wh / 2, ww * 2); g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(wx - ww * 2, wy - ww * 2, ww * 5, wh + ww * 4);
      c.fillStyle = R() < 0.2 ? '#ff9a6a' : '#ffd07a'; c.fillRect(wx, wy, ww, wh); c.fillStyle = 'rgba(60,30,40,.7)'; c.fillRect(wx + ww / 2 - dpr, wy, 2 * dpr, wh); c.fillRect(wx, wy + wh / 2 - dpr, ww, 2 * dpr); }
    x += hw + w * (0.01 + R() * 0.03);
  }
  /* snow ground */
  g = c.createLinearGradient(0, by, 0, h); g.addColorStop(0, '#c9d4f2'); g.addColorStop(0.12, '#8a96cc'); g.addColorStop(0.45, '#3a3f7a'); g.addColorStop(1, '#1a1c48'); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, by + 6 * dpr); for (let xx = 0; xx <= w; xx += w / 30) c.lineTo(xx, by + Math.sin(xx / w * 9) * 4 * dpr); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  HM.stars = []; for (let i = 0; i < 90; i++) HM.stars.push({ x: R() * w, y: R() * h * 0.55, r: (0.5 + R() * 1.3) * dpr, p: R() * 6 });
  HM.bokeh = []; for (let i = 0; i < 14; i++) HM.bokeh.push({ x: R(), y: 0.2 + R() * 0.6, r: (12 + R() * 34) * dpr, c: ['255,90,110', '255,200,90', '90,220,160', '120,170,255'][i % 4], p: R() * 6, v: 0.004 + R() * 0.008 });
  return cv;
}
function drawHome(dt) {
  const hc = $('hmBg'), r = hc.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
  const dpr = Math.min(1.75, window.devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
  if (hc.width !== w || hc.height !== h || !HM.bg) { hc.width = w; hc.height = h; HM.bg = homeStatic(w, h, dpr); HM.snow = []; }
  G.hmT += dt; const t = G.hmT, c = hc.getContext('2d'), k = SKEYS[G.hmSel || 0], own = !!SAVE.owned[k];
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(HM.bg, 0, 0);
  /* aurora */
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 3; b++) {
    const y0 = h * (0.14 + b * 0.06), amp = h * 0.05, col = ['60,230,170', '90,160,255', '200,90,220'][b];
    const g = c.createLinearGradient(0, y0 - amp * 2, 0, y0 + amp * 2); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${0.10 - b * 0.02})`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, y0 + amp * 2);
    for (let x = 0; x <= w; x += w / 32) c.lineTo(x, y0 + Math.sin(x / w * 5 + t * 0.25 + b * 2) * amp + Math.sin(x / w * 11 - t * 0.4 + b) * amp * 0.4);
    c.lineTo(w, y0 + amp * 3); c.lineTo(0, y0 + amp * 3); c.fill();
  }
  for (const s of HM.stars) { c.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + s.p)); circ(c, s.x, s.y, s.r, '#fff'); }
  c.globalAlpha = 1;
  /* soft floating lights for the glass to bend */
  for (const b of HM.bokeh) { const bx = ((b.x + t * b.v) % 1.1 - 0.05) * w, by = (b.y + Math.sin(t * 0.5 + b.p) * 0.02) * h, g = c.createRadialGradient(bx, by, 0, bx, by, b.r); g.addColorStop(0, `rgba(${b.c},.32)`); g.addColorStop(1, `rgba(${b.c},0)`); c.fillStyle = g; c.fillRect(bx - b.r, by - b.r, b.r * 2, b.r * 2); }
  c.restore();
  /* string of lights across the top */
  const ly = (x) => h * 0.07 + Math.sin(x / w * Math.PI) * h * 0.06;
  c.strokeStyle = 'rgba(20,20,40,.8)'; c.lineWidth = 1.5 * dpr; c.beginPath(); for (let x = 0; x <= w; x += w / 40) c.lineTo(x, ly(x)); c.stroke();
  for (let i = 0; i < 14; i++) { const x = (i + 0.5) / 14 * w, y = ly(x) + 5 * dpr, col = ['#ff5a6e', '#ffd166', '#5ee0a0', '#6fb0ff'][i % 4], on = 0.6 + 0.4 * Math.sin(t * 2 + i * 1.7);
    const g = c.createRadialGradient(x, y, 0, x, y, 16 * dpr); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = on * 0.55; c.fillStyle = g; c.fillRect(x - 16 * dpr, y - 16 * dpr, 32 * dpr, 32 * dpr); c.globalAlpha = 1; ell(c, x, y, 3 * dpr, 4.5 * dpr, col); }
  /* the selected Santa on a snow mound in the spotlight */
  const sp = $('hmSpot').getBoundingClientRect(), cx = (sp.left - r.left + sp.width / 2) * dpr, fy = (sp.top - r.top + sp.height * 0.9) * dpr, S = Math.min(sp.height * 0.5, sp.width * 0.4) * dpr;
  if (S > 8) {
    let g = c.createRadialGradient(cx, fy - S * 0.7, 0, cx, fy - S * 0.7, S * 1.3); g.addColorStop(0, 'rgba(255,236,200,.30)'); g.addColorStop(0.6, 'rgba(160,140,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(cx - S * 1.4, fy - S * 2.1, S * 2.8, S * 2.4);
    c.fillStyle = 'rgba(255,240,210,.07)'; c.beginPath(); c.moveTo(cx - S * 0.15, fy - S * 2.6); c.lineTo(cx + S * 0.15, fy - S * 2.6); c.lineTo(cx + S * 0.8, fy); c.lineTo(cx - S * 0.8, fy); c.closePath(); c.fill();
    g = c.createRadialGradient(cx, fy, 0, cx, fy, S * 0.95); g.addColorStop(0, '#f4f8ff'); g.addColorStop(0.7, '#c4d0f0'); g.addColorStop(1, 'rgba(150,170,220,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(cx, fy, S * 0.95, S * 0.2, 0, 0, TAU); c.fill();
    c.save(); c.translate(cx, fy); c.scale(S, S);
    const pres = (x, sc, a, b2) => { c.save(); c.translate(x, 0.02); c.scale(sc, sc); ell(c, 0, 0.02, 0.32, 0.09, 'rgba(0,0,0,.3)'); box3(c, -0.26, -0.14, 0.52, 0.16, 0.4, a, b2); c.fillStyle = '#f6c343'; c.fillRect(-0.045, -0.54, 0.09, 0.56); c.fillRect(-0.26, -0.48, 0.52, 0.05); c.beginPath(); c.ellipse(-0.09, -0.6, 0.09, 0.06, -0.4, 0, TAU); c.ellipse(0.09, -0.6, 0.09, 0.06, 0.4, 0, TAU); c.fill(); c.restore(); };
    pres(-0.62, 0.62, '#3a8ee0', '#2a6fb8'); pres(0.6, 0.78, '#2aa860', '#1f8a4c'); pres(0.86, 0.5, '#e8414f', '#b83040');
    c.translate(0, -Math.sin(t * 2.2) * 0.02); c.globalAlpha = own ? 1 : 0.42;
    figure(c, Object.assign({ ang: Math.PI / 2 + Math.sin(t * 0.8) * 0.55, sack: 1, seed: 0 }, SANTA_LOOK[k] || SANTA_LOOK.classic), t);
    c.restore(); c.globalAlpha = 1;
  }
  /* snow in two depths */
  const sn = HM.snow; while (sn.length < 110) sn.push({ x: Math.random(), y: Math.random(), v: 0.03 + Math.random() * 0.07, r: 0.8 + Math.random() * 2.4 });
  for (const f of sn) { f.y += f.v * dt * (f.r / 1.6); f.x += Math.sin(t * 0.7 + f.r * 3) * 0.0006; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } c.globalAlpha = 0.35 + f.r / 4; circ(c, f.x * w, f.y * h, f.r * dpr, '#fff'); }
  c.globalAlpha = 1;
}
const MAPART = ['radial-gradient(circle at 30% 40%,#2b7a50 0 18%,transparent 19%),radial-gradient(circle at 70% 60%,#e9f0fb 0 9%,transparent 10%),linear-gradient(#22304f,#1a2644)', 'radial-gradient(circle at 70% 45%,#1c7a43 0 20%,transparent 21%),linear-gradient(90deg,transparent 30%,#4a1f3d 30% 80%,transparent 80%),linear-gradient(#1a2342,#141b36)', 'radial-gradient(circle at 25% 50%,rgba(220,240,255,.5) 0 16%,transparent 30%),linear-gradient(90deg,#1d2139 0 50%,#252a47 50%)'];
function mapUnlocked(m) { return m === 0 || SAVE.demo || SAVE.cleared[(m - 1) + '-9']; }
function lvlUnlocked(m, l) { return SAVE.demo || l === 0 || SAVE.cleared[m + '-' + (l - 1)]; }
function mapStars(m) { let n = 0; for (let l = 0; l < 10; l++) n += SAVE.stars[m + '-' + l] || 0; return n; }
function mapSelect(mode) {
  G.mode = mode;
  showOv(`<h2>${mode === 'rush' ? 'Time Rush' : 'Story'}</h2><p class="mute">${mode === 'rush' ? 'Play all 10 levels of a map on one clock. Each gift or wrap adds 3 seconds, each snowball hit costs 10.' : 'Clear a map\'s tenth level to open the next map.'}</p>
  <div class="maps">${MAPS.map((M, i) => `<button class="map ${mapUnlocked(i) ? '' : 'lock'}" data-m="${i}" ${mapUnlocked(i) ? '' : 'disabled'}><div class="art" style="background:${MAPART[i]}"></div><b>${i + 1}. ${M.name}</b><div class="mute">${M.sub}</div><div class="mute" style="color:#f6c343">${mode === 'rush' ? (SAVE.rushBest[i] != null ? 'Best: ' + fmt(SAVE.rushBest[i]) + ' left' : 'No run yet') : '★ ' + mapStars(i) + '/30'}${mapUnlocked(i) ? '' : ' · locked'}</div></button>`).join('')}</div>
  <div class="row"><button class="b" id="back">Back</button></div>`, true);
  $('ovc').querySelectorAll('.map').forEach(b => b.onclick = () => { SFX.click(); const m = +b.dataset.m; if (mode === 'rush') startRush(m); else levelSelect(m); });
  $('back').onclick = toMenu;
}
function levelSelect(m) {
  G.map = m;
  showOv(`<h2>${MAPS[m].name}</h2><p class="mute">${MAPS[m].sub}</p>
  <div class="lv">${MAPS[m].levels.map((L, l) => { const st = SAVE.stars[m + '-' + l] || 0; return `<button data-l="${l}" class="${L[1].type === 'boss' || l === 9 ? 'boss' : ''}" ${lvlUnlocked(m, l) ? '' : 'disabled'} title="${esc(L[0])}">${l + 1}<small>${'★'.repeat(st)}${'·'.repeat(3 - st)}</small></button>`; }).join('')}</div>
  <p class="mute" id="lvName">Pick a level.</p>
  <div class="row"><button class="b" id="back">Back</button></div>`, true);
  $('ovc').querySelectorAll('.lv button').forEach(b => {
    b.onclick = () => { SFX.click(); G.lvl = +b.dataset.l; G.mode = 'story'; startLevel(true); };
    b.onpointerenter = () => { const L = MAPS[m].levels[+b.dataset.l]; $('lvName').textContent = `${+b.dataset.l + 1}. ${L[0]} · ${L[1].type === 'deliver' ? 'Gift delivery' : L[1].type === 'takedown' ? 'Wrap every guard' : 'Boss'}`; };
  });
  $('back').onclick = () => mapSelect('story');
}
function startRush(m) { G.mode = 'rush'; G.map = m; G.lvl = 0; G.rush = { clock: 300, map: m }; startLevel(true); }
function startEndless() { G.mode = 'endless'; G.endless = { seed: (Date.now() % 100000) | 0, n: 0, coins: 0 }; startLevel(true); }

function shop() {
  const card = (k, it, kind) => { const own = SAVE.owned[k], eq = (kind === 'santa' ? SAVE.santa : SAVE.gadget) === k; return `<div class="it"><canvas width="128" height="128" data-k="${k}" data-kind="${kind}"></canvas><div><b>${it.name}</b><div class="mute">${it.desc}</div></div><button class="b ${eq ? 'g' : own ? '' : 'p'}" data-k="${k}" data-kind="${kind}" ${!own && SAVE.coins < it.price ? 'disabled' : ''}>${eq ? 'Equipped' : own ? 'Equip' : '🍬 ' + it.price}</button></div>`; };
  showOv(`<h2>Shop</h2><p>You have <span class="coins">🍬 ${SAVE.coins}</span> candy coins. Earn them by wrapping guards, leaving gifts and collecting stars.</p>
  <h3>Santas</h3><div class="shop">${Object.entries(SANTAS).map(([k, v]) => card(k, v, 'santa')).join('')}</div>
  <h3>Gadget</h3><div class="shop">${Object.entries(GADGETS).map(([k, v]) => card(k, v, 'gadget')).join('')}</div>
  <div class="row"><button class="b" id="back">Back</button></div>`, true);
  $('ovc').querySelectorAll('.it canvas').forEach(c => { const x = c.getContext('2d'); x.scale(64, 64); x.translate(1, 1); x.fillStyle = '#1b2443'; x.fillRect(-1, -1, 2, 2); if (c.dataset.kind === 'santa') drawSanta(x, c.dataset.k, -Math.PI / 2, 1); else gadgetIcon(x, c.dataset.k); });
  $('ovc').querySelectorAll('.it button').forEach(b => b.onclick = () => {
    const k = b.dataset.k, kind = b.dataset.kind, it = (kind === 'santa' ? SANTAS : GADGETS)[k];
    if (!SAVE.owned[k]) { if (SAVE.coins < it.price) return; SAVE.coins -= it.price; SAVE.owned[k] = 1; SFX.coin(); }
    if (kind === 'santa') SAVE.santa = k; else SAVE.gadget = k; SFX.click(); store(); shop();
  });
  $('back').onclick = toMenu;
}
function gadgetIcon(x, k) {
  if (k === 'decoy') { circ(x, 0, -0.1, 0.42, 'rgba(180,230,255,.55)'); circ(x, 0, -0.1, 0.3, '#e8f6ff'); x.fillStyle = '#7a5a36'; rr(x, -0.35, 0.25, 0.7, 0.25, 0.06); x.fill(); for (let i = 0; i < 5; i++) circ(x, -0.2 + i * 0.1, -0.2 + (i % 2) * 0.15, 0.03, '#fff'); }
  else if (k === 'giftbox') { x.save(); x.scale(1.2, 1.2); drawPresent(x, 0.2, false); x.restore(); }
  else { circ(x, 0, 0, 0.42, '#c9963a'); circ(x, 0, 0, 0.34, '#ddb04f'); for (const [a, b] of [[-0.15, -0.1], [0.12, 0.08], [0.05, -0.18], [-0.08, 0.17]]) circ(x, a, b, 0.05, '#5a3a28'); }
}
function howTo() {
  showOv(`<h2>How to play</h2>
  <h3>Joysticks (phones, and on laptops if you pick them in Settings)</h3><ul><li><b>Left joystick</b> moves Santa. Push it all the way to run, which makes noise.</li><li><b>Right joystick</b> turns Santa's body to aim. Let go to throw a gift up to about 3 tiles onto a glowing spot. A miss lands with a thump that guards hear.</li><li>On a laptop: <kbd>WASD</kbd> moves, the mouse aims, a click throws.</li></ul>
  <h3>Tap to move</h3><ul><li><b>Tap or click</b> a spot to sneak there. Hold and drag to steer.</li><li><b>Double-tap</b>, hold <kbd>Shift</kbd> or switch on <b>RUN</b> to sprint. Running makes noise rings that guards hear.</li><li>Keyboard: <kbd>WASD</kbd> or arrows to move, <kbd>E</kbd> throws a gift ahead, <kbd>Space</kbd> gadget, <kbd>Tab</kbd> patrol routes, <kbd>Esc</kbd> pause, <kbd>R</kbd> restart.</li></ul>
  <h3>The job</h3><ul><li><b>Gift levels:</b> walk over glowing red spots to leave gifts, then go back to the fireplace.</li><li><b>Wrap levels:</b> walk into every guard from behind or the side to gift-wrap them.</li><li><b>Boss levels:</b> wrap the boss several times while the crew hunts you.</li><li>Gold spots are bonus gifts for the second star. The third star means no guard, dog or family member ever raised the alarm.</li></ul>
  <h3>Staying hidden</h3><ul><li>Torch beams are yellow, orange when a guard is curious and red when they have seen you. One snowball sends you back up the chimney.</li><li>Step into a <b>bush, wardrobe, curtain or crate</b> and stand still to hide. It fails if an alerted guard is watching you go in.</li><li>Closed doors block beams. Crunchy snow and creaky boards make noise even when you sneak.</li><li>Sleeping family and dogs wake up to noise. Family members scream for the guards and can't be wrapped.</li><li>Touch a gramophone, radio or wind chimes to make noise on purpose and pull guards away.</li><li>Floodlight drones can't be wrapped. Stay out of their light.</li></ul>
  <div class="row"><button class="b p" id="back">Got it</button></div>`, true);
  $('back').onclick = toMenu;
}
function settings() {
  const row = (id, label, on) => `<div class="tog"><span>${label}</span><button class="b ${on ? 'g' : ''}" id="${id}">${on ? 'On' : 'Off'}</button></div>`;
  showOv(`<h2>Settings</h2><div class="tog"><span>Controls</span><button class="b g" id="sCtl">${joyMode() ? 'Two joysticks' : 'Tap to move'}</button></div>${row('sSound', 'Sound', SAVE.sound)}${row('sMusic', 'Music', SAVE.music)}${row('sDemo', 'Demo mode: open every map and level', SAVE.demo)}
  <div class="tog"><span>Reset all progress and coins</span><button class="b" id="sReset">Reset</button></div>
  <h3>Credits</h3><p class="mute">Music: Mission Impossible Theme, marimba and vibraphone cover by <a href="https://www.youtube.com/watch?v=z_3KXwRRrZI" target="_blank" rel="noopener" style="color:#ffd76a">Yuni Marimba</a>.</p>
  <p class="mute">Progress is saved in this browser only.</p><div class="row"><button class="b" id="back">Back</button></div>`);
  $('sSound').onclick = () => { SAVE.sound ^= 1; store(); SFX.refresh(); settings(); };
  $('sCtl').onclick = () => { SAVE.controls = joyMode() ? 'tap' : 'joy'; store(); settings(); };
  $('sMusic').onclick = () => { SAVE.music ^= 1; store(); SFX.refresh(); settings(); };
  $('sDemo').onclick = () => { SAVE.demo ^= 1; store(); settings(); };
  $('sReset').onclick = () => { const b = $('sReset'); if (b.dataset.sure) { SAVE = JSON.parse(JSON.stringify(DEFAULT_SAVE)); store(); SFX.refresh(); settings(); } else { b.dataset.sure = 1; b.textContent = 'Tap again to reset'; b.classList.add('p'); } };
  $('back').onclick = toMenu;
}
function pause(on) {
  if (G.screen !== 'play' && G.screen !== 'pause') return;
  if (on) { resetJoy(); G.screen = 'pause'; showOv(`<h2>Paused</h2><p class="mute">${esc(levelTitle())}</p><div class="row"><button class="b p" id="pRes">Resume</button><button class="b" id="pRe">Restart</button><button class="b" id="pMenu">Quit to menu</button></div>`); $('pRes').onclick = () => pause(false); $('pRe').onclick = () => { if (G.mode === 'rush') G.rush.clock -= 5; startLevel(false); }; $('pMenu').onclick = toMenu; }
  else { hideOv(); G.screen = 'play'; }
}

/* ----- level end ----- */
function finishLevel() {
  const W = G.W, r = W.result;
  if (G.mode === 'story') {
    if (r.win) {
      const s2 = W.L.gifts.filter(g => !g.req).every(g => g.done), s3 = !W.alarm, stars = 1 + (s2 ? 1 : 0) + (s3 ? 1 : 0);
      const tb = Math.max(0, 30 - Math.floor(W.t / 4)), earned = W.coins + 20 + stars * 10 + tb;
      const k = G.map + '-' + G.lvl; SAVE.stars[k] = Math.max(SAVE.stars[k] || 0, stars); SAVE.cleared[k] = 1; SAVE.coins += earned; store();
      const last = G.lvl === 9, nextMap = last && G.map < 2;
      const p = PUNCH[W.L.spec.type]; const line = W.L.spec.type === 'takedown' && W.wraps ? `The Frostwells wake up to find ${W.wraps} guards wrapped under the tree.` : p[(G.map + G.lvl) % p.length];
      showOv(`<h2>${last ? (G.map === 2 ? 'The Nightwatch is beaten!' : 'Map cleared!') : 'Ho ho ho!'}</h2><div class="stars">${[0, 1, 2].map(i => `<i id="st${i}">★</i>`).join('')}</div>
      <p style="text-align:center">${esc(line)}</p>
      <p class="mute" style="text-align:center">${fmt(W.t)} · ${s2 ? 'all bonus gifts' : 'bonus gifts missed'} · ${s3 ? 'no alarm' : 'alarm raised'} · <span class="coins">+${earned} 🍬</span></p>
      <div class="row" style="justify-content:center">${!last ? '<button class="b p" id="rNext">Next level</button>' : nextMap ? '<button class="b p" id="rNextMap">Next map</button>' : ''}<button class="b" id="rRe">Replay</button><button class="b" id="rMenu">Levels</button></div>`);
      for (let i = 0; i < stars; i++) setTimeout(() => { const e = $('st' + i); if (e) { e.classList.add('on'); SFX.star(i); } }, 350 + i * 300);
      if ($('rNext')) $('rNext').onclick = () => { G.lvl++; startLevel(true); };
      if ($('rNextMap')) $('rNextMap').onclick = () => { G.map++; G.lvl = 0; startLevel(true); };
      $('rRe').onclick = () => startLevel(false); $('rMenu').onclick = () => levelSelect(G.map);
    } else failCard(r.why);
  } else if (G.mode === 'rush') {
    if (r.win) {
      SAVE.coins += W.coins; store();
      if (G.lvl === 9) { const left = G.rush.clock; const best = SAVE.rushBest[G.map]; if (best == null || left > best) SAVE.rushBest[G.map] = left; store(); showOv(`<h2>Map cleared!</h2><p>All 10 levels of ${MAPS[G.map].name} with <b>${fmt(left)}</b> left on the clock.</p><p class="mute">Best: ${fmt(SAVE.rushBest[G.map])} left</p><div class="row"><button class="b p" id="rAgain">Run again</button><button class="b" id="rMenu">Menu</button></div>`); $('rAgain').onclick = () => startRush(G.map); $('rMenu').onclick = toMenu; }
      else { G.lvl++; toast(`Level ${G.lvl} done · ${fmt(G.rush.clock)} left`); startLevel(true); }
    } else { G.rush.clock -= 10; if (G.rush.clock <= 0) rushOver(); else { toast(r.why === 'camera' ? 'Caught on camera · -10 s' : 'Splat! -10 s'); startLevel(false); } }
  } else {
    if (r.win) { SAVE.coins += W.coins + 15; G.endless.n++; if (G.endless.n > SAVE.endlessBest) SAVE.endlessBest = G.endless.n; store(); toast(`House ${G.endless.n} done!`); startLevel(true); }
    else { SAVE.coins += W.coins; store(); const n = G.endless.n; showOv(`<h2>Night over</h2><p>You visited <b>${n}</b> house${n === 1 ? '' : 's'} before the Nightwatch caught you.</p><p class="mute">Best: ${SAVE.endlessBest}</p><div class="row"><button class="b p" id="eAgain">New night</button><button class="b" id="eMenu">Menu</button></div>`); $('eAgain').onclick = startEndless; $('eMenu').onclick = toMenu; G.screen = 'over'; }
  }
}
function rushOver() { G.screen = 'over'; showOv(`<h2>Time's up!</h2><p>You cleared ${G.lvl} of 10 levels in ${MAPS[G.map].name}.</p><div class="row"><button class="b p" id="rAgain">Try again</button><button class="b" id="rMenu">Menu</button></div>`); $('rAgain').onclick = () => startRush(G.map); $('rMenu').onclick = toMenu; }
function failCard(why) {
  G.screen = 'over';
  const msg = why === 'camera' ? 'A floodlight drone caught you on camera.' : 'A snowball got you, so it\'s back up the chimney.';
  showOv(`<h2>Splat!</h2><p>${msg}</p><p class="mute">Try a different route, wait for the turn, or hide when you're spotted.</p><div class="row"><button class="b p" id="fRe">Try again</button><button class="b" id="fMenu">Levels</button></div>`);
  $('fRe').onclick = () => startLevel(false); $('fMenu').onclick = () => levelSelect(G.map);
}

/* ----- input ----- */
function worldPos(e) { const r = cv.getBoundingClientRect(), dpr = cv.width / r.width; return { x: ((e.clientX - r.left) * dpr - G.view.ox) / G.view.ts, y: ((e.clientY - r.top) * dpr - G.view.oy) / G.view.ts }; }
let lastTap = { t: 0, x: 0, y: 0 }, drag = null;
/* ----- twin joysticks: left moves, right aims and throws gifts ----- */
const JR = 52;
function resetJoy() { for (const k of ['L', 'R']) { G.joy[k] = null; const el = $('joy' + k); el.classList.remove('act'); el.style.left = ''; el.style.top = ''; el.firstElementChild.style.transform = ''; } }
function joyStart(e) {
  const r = $('stage').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, side = x < r.width / 2 ? 'L' : 'R';
  if (G.joy[side]) return;
  const cx = clamp(x, 64, r.width - 64), cy = clamp(y, 64, r.height - 64);
  G.joy[side] = { id: e.pointerId, cx, cy, dx: 0, dy: 0, m: 0, ang: G.W.santa.ang };
  const el = $('joy' + side); el.style.left = cx + 'px'; el.style.top = cy + 'px'; el.classList.add('act');
  joyMove(e);
}
function joyMove(e) {
  for (const k of ['L', 'R']) {
    const j = G.joy[k]; if (!j || j.id !== e.pointerId) continue;
    const r = $('stage').getBoundingClientRect(); let dx = (e.clientX - r.left - j.cx) / JR, dy = (e.clientY - r.top - j.cy) / JR; const m = Math.hypot(dx, dy);
    if (m > 1) { dx /= m; dy /= m; } j.dx = dx; j.dy = dy; j.m = Math.min(1, m); if (j.m > 0.15) j.ang = Math.atan2(dy, dx);
    $('joy' + k).firstElementChild.style.transform = `translate(${dx * JR}px,${dy * JR}px)`;
    return true;
  }
  return false;
}
function joyEnd(e) {
  for (const k of ['L', 'R']) {
    const j = G.joy[k]; if (!j || j.id !== e.pointerId) continue;
    if (k === 'R' && j.m > 0.25 && G.screen === 'play' && G.W) tossGift(G.W, j.ang, j.m * TOSS_MAX);
    G.joy[k] = null; const el = $('joy' + k); el.classList.remove('act'); el.style.left = ''; el.style.top = ''; el.firstElementChild.style.transform = '';
  }
}
cv.addEventListener('pointerdown', e => {
  SFX.init();
  if (G.screen !== 'play' || !G.W || G.W.ended) return;
  e.preventDefault(); cv.setPointerCapture(e.pointerId);
  if (joyMode()) {
    if (e.pointerType === 'mouse') { const p = worldPos(e), s = G.W.santa; tossGift(G.W, Math.atan2(p.y - s.y, p.x - s.x), dist(s.x, s.y, p.x, p.y)); }
    else joyStart(e);
    return;
  }
  const p = worldPos(e), now = performance.now();
  const dbl = now - lastTap.t < 320 && dist(p.x, p.y, lastTap.x, lastTap.y) < 2;
  lastTap = { t: now, x: p.x, y: p.y };
  santaPathTo(G.W, p.x, p.y); G.W.santa.runPath = dbl || G.runToggle;
  drag = { id: e.pointerId, t: now, x: p.x, y: p.y };
});
cv.addEventListener('pointermove', e => {
  if (joyMode()) { if (e.pointerType === 'mouse') G.mouseAim = worldPos(e); else joyMove(e); return; }
  if (!drag || drag.id !== e.pointerId || G.screen !== 'play' || !G.W) return;
  const p = worldPos(e), now = performance.now();
  if (now - drag.t > 90 && dist(p.x, p.y, drag.x, drag.y) > 0.45) { const run = G.W.santa.runPath; santaPathTo(G.W, p.x, p.y); G.W.santa.runPath = run; drag.t = now; drag.x = p.x; drag.y = p.y; }
});
const endDrag = e => { joyEnd(e); if (drag && drag.id === e.pointerId) drag = null; };
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') G.mouseAim = null; });
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
$('bRun').addEventListener('pointerdown', e => { e.preventDefault(); SFX.init(); G.runToggle = !G.runToggle; if (G.W && G.W.santa) G.W.santa.runPath = G.runToggle && !!G.W.santa.path; });
$('bGadget').addEventListener('pointerdown', e => { e.preventDefault(); SFX.init(); if (G.screen === 'play' && G.W) useGadget(G.W); });
$('bRoutes').onclick = () => { G.routesOn = !G.routesOn; };
$('bPause').onclick = () => { SFX.init(); pause(G.screen === 'play'); };
const KEYMAP = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  SFX.init();
  if (e.code === 'Tab') { e.preventDefault(); if (G.W) G.routesOn = !G.routesOn; return; }
  if (KEYMAP[e.code]) { G.keys[e.code] = 1; if (G.screen === 'play') e.preventDefault(); }
  if (e.key === 'Shift') G.input.run = true;
  if (G.screen === 'play') {
    if (e.code === 'Space') { e.preventDefault(); useGadget(G.W); }
    if (e.code === 'KeyE') { const s = G.W.santa, a = aimNow(); tossGift(G.W, a ? a.ang : s.ang, a ? a.d : 1.8); }
    if (e.code === 'Escape' || e.code === 'KeyP') pause(true);
    if (e.code === 'KeyR') startLevel(false);
    if (e.code === 'KeyM') { SAVE.music ^= 1; store(); SFX.refresh(); }
  } else if (G.screen === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) pause(false);
  else if (G.screen === 'over' && e.code === 'KeyR') startLevel(false);
  else if (G.screen === 'menu' && !$('ov').classList.contains('show')) { if (e.code === 'ArrowLeft') cycleSanta(-1); else if (e.code === 'ArrowRight') cycleSanta(1); else if (e.code === 'Enter') { e.preventDefault(); homePlay(); } }
});
addEventListener('keyup', e => { delete G.keys[e.code]; if (e.key === 'Shift') G.input.run = false; });
addEventListener('blur', () => { G.keys = {}; G.input.run = false; if (G.screen === 'play') pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.screen === 'play') pause(true); });
new ResizeObserver(() => layout()).observe($('stage'));

/* ----- main loop ----- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0) $('toast').classList.remove('show'); }
  if (G.screen === 'play' && G.W) {
    let kx = 0, ky = 0; for (const k in G.keys) if (KEYMAP[k]) { kx += KEYMAP[k][0]; ky += KEYMAP[k][1]; }
    let km = null; const jl = G.joy.L;
    if (jl && jl.m > 0.12) { kx += jl.dx; ky += jl.dy; km = Math.min(1, jl.m / 0.8); }
    G.input.kx = kx; G.input.ky = ky;
    const a = aimNow(); G.aimView = a;
    const run = G.input.run || G.runToggle || !!(jl && jl.m > 0.95); G.W.inputRun = run;
    let left = dt; while (left > 1e-4) { const h = Math.min(1 / 60, left); updateWorld(G.W, h, { kx, ky, km, run, aim: a ? a.ang : null }); left -= h; }
    if (G.mode === 'rush' && !G.W.ended) { G.rush.clock -= dt; if (G.rush.clock <= 0) { G.W.ended = true; rushOver(); } }
    for (const ev of G.W.events) handleEvent(ev); G.W.events.length = 0;
    if (G.W.ended && G.screen === 'play') { G.endT += dt; if (G.endT > (G.W.result && G.W.result.win ? 0.75 : 0.9)) { G.screen = 'end'; finishLevel(); } }
    SFX.setIntensity(G.W.phase === 'alert' ? 1 : G.W.phase === 'search' ? 0.4 : 0);
  } else if (G.screen === 'end' || G.screen === 'over' || G.screen === 'pause' || G.screen === 'intro') {
    if (G.W && G.screen !== 'pause' && G.screen !== 'intro') updateWorld(G.W, dt, {});
    if (G.W && G.screen === 'intro') { G.W.t += 0; }
  } else if (G.screen === 'menu' && G.demo) { updateWorld(G.demo, dt, {}); SFX.setIntensity(0); }
  if (G.routesT > 0 && G.screen === 'play') G.routesT -= dt;
  const W = G.screen === 'menu' ? G.demo : G.W;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, cv.width, cv.height);
  if (W && W.stat && W.stat.pv !== G_PROPV) { W.stat = buildStatic(W.L, W.stat.ts); }
  if (W && W.stat) renderWorld(ctx, W, G.view, W.stat, { routes: G.routesOn || G.routesT > 0 || G.screen === 'intro', aim: G.screen === 'play' ? G.aimView : null });
  if (G.W && G.screen !== 'menu') updHud();
  if (G.screen === 'menu' && !$('home').classList.contains('hide')) drawHome(dt);
  SFX.setMode(G.screen === 'menu' ? ($('ov').classList.contains('show') ? 'quiet' : 'menu') : G.screen === 'play' ? 'play' : 'quiet');
  requestAnimationFrame(frame);
}
function aimNow() {
  const W = G.W; if (!W || !W.santa) return null; const j = G.joy.R, s = W.santa;
  if (j && j.m > 0.15) return { ang: j.ang, d: j.m * TOSS_MAX };
  if (joyMode() && G.mouseAim) return { ang: Math.atan2(G.mouseAim.y - s.y, G.mouseAim.x - s.x), d: dist(s.x, s.y, G.mouseAim.x, G.mouseAim.y) };
  return null;
}
function handleEvent(ev) {
  const W = G.W;
  switch (ev.t) {
    case 'open': toast(W.L.spec.type === 'deliver' ? 'All gifts left! Back to the fireplace' : 'Chimney open! Back to the fireplace', 3); break;
    case 'firstalarm': toast('Spotted! Break the line of sight or hide', 2.4); break;
    case 'hide': toast('Hidden', 1.2); break;
    case 'hidefail': toast('They saw you go in! Get out of sight first', 2); break;
    case 'wake': toast('Someone woke up to check the noise', 2); break;
    case 'music': toast('Music on! Guards nearby will come to look', 2.2); break;
    case 'gift': case 'wrap': if (G.mode === 'rush') G.rush.clock += 3; break;
  }
}
function boot() { loadSave(); setupDemo(); layout(); toMenu(); requestAnimationFrame(frame); }
boot();
