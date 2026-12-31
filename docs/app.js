/* The page: controls, drawing and the time loop. Physics lives in model.js, absorbers in absorbers.js,
   saved runs in runs.js and the 3D tank in tank3d.js. */
{
const F = window.Flume, AB = window.Absorbers, SH = window.Share, RU = window.Runs, IN = F.inch, $ = id => document.getElementById(id), PI2 = 2 * Math.PI;
const RPM = [300, 1751], RAD = [1, 12], PLATE = { new: 8.5, old: 8.63 }, DUCK = .95, DT = 1 / 60, SPAN = 24, GAP = [30, 65];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = { rpm: 720, r: 8.63, rod: 'old', run: !calm, slow: false, tank: 'short', end: 'present', probe: 40, back: 53, mode: 'live', vs: 'built' }, swapped = '', left = '';   // opens on the flume as it stands today
const clamp = (v, [a, c]) => Math.min(c, Math.max(a, v)), ok = s => s && isFinite(s.rpm) && isFinite(s.r) && F.RODS[s.rod];
const front = (t = S.tank) => F.TANKS[t] - S.back * IN, echoOf = (t = S.tank) => AB.reflect(S.end, t, S.rpm), kr = () => echoOf().k, reach = () => [12, Math.floor(front() / IN) - 6];   // paddle to end wall, m; echo; where the probe can stand, in
const load = s => { if (ok(s)) S = { ...S, rpm: clamp(+s.rpm, RPM), r: clamp(+s.r, RAD), rod: s.rod, tank: F.TANKS[s.tank] ? s.tank : S.tank, end: AB.LIST[s.end] ? s.end : S.end, back: isFinite(s.back) ? clamp(+s.back, GAP) : S.back, probe: isFinite(s.probe) ? +s.probe : S.probe, mode: s.mode == 'full' ? 'full' : 'live', vs: AB.LIST[s.vs] ? s.vs : S.vs }; fits(); S.probe = clamp(S.probe, reach()); };
function fits() { swapped = ''; if (!echoOf()) { swapped = AB.LIST[S.end].name; S.end = 'present'; } if (!AB.reflect(S.vs, S.tank, S.rpm)) S.vs = 'built'; if (S.mode == 'full' && !RU.match(S)) { S.mode = 'live'; left = 'These settings have no full simulation, so this is the live model. '; } }   // some absorbers were only simulated in the 12 ft tank
const linked = () => { const s = SH.read(location.hash, AB.LIST); return s && { ...S, ...s }; };
try { load(JSON.parse(localStorage.getItem('waveflume'))); } catch {}
load(linked());

/* numbers for one setting */
const memo = new Map(), hyd = f => { const k = f.toFixed(4); if (!memo.has(k)) memo.set(k, F.hydro(f, 60)); return memo.get(k); };
const freq = rpm => rpm / F.N / 60;
function calc(rpm, r, rod) {
  const f = freq(rpm), H = hyd(f), L = F.RODS[rod], th = F.swing(r * IN, L), l = F.loads(r * IN, L, H), h = H.HT * th;
  return { f, H, th, h, ratio: h / H.Hb, stroke: 2 * (F.h - F.z0) * th, T: l.T, pin: l.F };
}
function stopRpm(r, rod) {               // speed where this radius reaches 75% of breaking
  const th = F.swing(r * IN, F.RODS[rod]), q = rpm => { const H = F.hydro(freq(rpm)); return H.HT * th / H.Hb - .75; };
  return q(RPM[1]) < 0 ? RPM[1] : q(RPM[0]) > 0 ? RPM[0] : F.root1(q, ...RPM);
}
let N = calc(S.rpm, S.r, S.rod), linkT;
const mm = v => Math.round(v * 1000), pct = v => Math.round(v * 100);

/* only settings that shouldn't be run get a warning */
function warning() {
  const past = S.rod == 'old' ? Math.abs(S.r - PLATE.old) > .02 : S.r > PLATE.new + 1e-6, hot = N.T > F.Tmax, say = [], slow = Math.floor(stopRpm(S.r, S.rod) / 10) * 10;
  const fix = slow > RPM[0] ? `Slow to ${slow} rpm to stay under 75% of breaking.` : 'Use a smaller crank radius.';
  if (N.ratio >= 1) say.push(`These waves break. ${fix}`); else if (N.ratio >= .75) say.push(`Too steep to run. ${fix}`);
  if (hot) say.push(`The motor is overloaded: this needs ${Math.round(N.T)} N·m at the crank, and it gives ${Math.floor(F.Tmax)}.`);
  if (past) say.push(S.rod == 'new' ? 'The last hole on the new plate is 8.5 in, so this radius can’t be set.' : 'The present crank only has an 8.63 in position, so this radius can’t be set.');
  $('warn').hidden = !say.length; $('warn').textContent = say.join(' ');
}
const out = (id, v, u) => $(id).innerHTML = `${v} <small>${u}</small>`;
function show(from) {
  N = calc(S.rpm, S.r, S.rod);
  for (const [n, s, v, lim] of [['rpm', 'rpmS', S.rpm, RPM], ['rad', 'radS', S.r, RAD]]) {
    if (from != n) $(n).value = +v.toFixed(2);
    if (from != s) $(s).value = v;
    $(s).style.setProperty('--p', (v - lim[0]) / (lim[1] - lim[0]) * 100 + '%');
  }
  $('radS').setAttribute('aria-valuetext', S.r.toFixed(2) + ' inches');
  $('hole').textContent = `${Math.round(S.r * 25.4)} mm. ` + (S.rod == 'old' ? 'The present plate has one radius.' : S.r > 8.5 ? 'The new plate ends at 8.5 in.' : Math.abs(S.r * 2 - Math.round(S.r * 2)) < .01 ? 'There is a hole here on the new plate.' : `Between holes. The nearest is ${Math.round(S.r * 2) / 2} in.`);
  warning(); $('torque').textContent = `Peak torque at the crank: ${N.T.toFixed(0)} of the motor’s ${Math.floor(F.Tmax)} N·m.`;
  document.querySelectorAll('[data-rod]').forEach(e => e.setAttribute('aria-pressed', e.dataset.rod == S.rod));
  $('tnote').textContent = (S.mode == 'full' && N.ratio < 1 ? `The dashed lines are the live model’s ${mm(N.h)} mm, for comparison.` : N.ratio >= 1 ? 'The dashed lines mark the breaking height.' : `The dashed lines are the calculated ${mm(N.h)} mm without echoes.`) + ' The shaded part is clean: no echo from the far end has come back yet.';
  document.querySelectorAll('[data-tank]').forEach(e => e.setAttribute('aria-pressed', e.dataset.tank == S.tank));
  for (const o of $('end').querySelectorAll('option')) { const no = !AB.reflect(o.value, S.tank, S.rpm); o.disabled = no; o.textContent = AB.LIST[o.value].name + (no ? ' (12 ft only)' : ''); }
  $('end').value = S.end;
  $('ehint').textContent = (swapped ? `“${swapped}” was only simulated in the 12 ft tank, so this is the foam beach. ` : '') + AB.LIST[S.end].note;
  modes(); figures(); chart();
  $('run').textContent = S.mode == 'full' ? (S.run ? 'Pause' : 'Play') : S.run ? 'Stop motor' : 'Start motor'; $('slow').setAttribute('aria-pressed', S.slow);
  try { localStorage.setItem('waveflume', JSON.stringify(S)); } catch {}
  clearTimeout(linkT); linkT = setTimeout(() => { try { history.replaceState(null, '', SH.write(S)); } catch {} }, 300); $('link').hidden = true;
}
/* live model or full simulation, and what the label says */
const near3 = () => RU.SPEEDS.reduce((a, v) => Math.abs(v - S.rpm) < Math.abs(a - S.rpm) ? v : a);
function modes() {
  const e = echoOf(), full = S.mode == 'full', on = full && rec, kind = on ? 'full' : e.kind == 'estimate' ? 'estimate' : 'live', n = RU.nearest(S);
  $('badge').dataset.k = kind; $('badge').textContent = on ? `Full simulation, ${S.rpm} rpm` : full ? 'Live model while the full simulation loads' : e.kind == 'estimate' ? `Estimate, ${S.rpm} rpm` : `Live model, ${S.rpm} rpm`;
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode == S.mode)); $('seekrow').hidden = !on;
  const diff = [n.end != S.end && AB.LIST[n.end].name.toLowerCase(), n.tank != S.tank && '12 ft tank', n.rpm != S.rpm && `${n.rpm} rpm`, (Math.abs(n.r - S.r) > .02 || S.rod != 'old') && 'the present 8.63 in crank and 41 in arm', S.back != n.back && 'the paddle 53 in from the back wall'].filter(Boolean);
  $('mhint').textContent = fail || (full ? 'Played back from a finished water simulation, where waves can break and the absorber moves.'
    : left + (diff.length ? `Any speed, worked out as you watch. The nearest full simulation uses ${diff.join(', ')}.` : 'Any speed, worked out as you watch. These settings also have a full simulation.'));
  for (const [id, k] of [['A', S.end], ['B', S.vs]]) { const q = AB.reflect(k, S.tank, S.rpm); $('n' + id).textContent = AB.LIST[k].name; $('k' + id).textContent = `Sends back ${pct(q.k)}% at ${S.rpm} rpm${q.kind == 'estimate' ? ', an estimate' : ''}`; }
  for (const o of $('vs').querySelectorAll('option')) { const no = !AB.reflect(o.value, S.tank, S.rpm); o.disabled = no; o.textContent = AB.LIST[o.value].name + (no ? ' (12 ft only)' : ''); } $('vs').value = S.vs;
  $('chint').textContent = 'The darker band is how far the water moved in the last 3 seconds. If it pinches and bulges, a lot is coming back. Heights are drawn larger than lengths.' + (full && rec && !recB ? ' The second absorber has no full simulation at this speed, so it isn’t shown.' : '');
}
/* saved runs */
let rec = null, recB = null, fail = '', T = 0, got = '', asked = 0;
async function fetchRuns() {
  const key = [S.tank, S.rpm, S.end, S.vs].join(); if (S.mode != 'full') { rec = recB = null; got = ''; asked++; return; } if (key == got) return;
  const me = ++asked, base = [S.tank, S.rpm].join(); if (!got.startsWith(base + ',')) T = 0; got = key; fail = ''; rec = recB = null;   // never draw one absorber with another one's run
  try {
    const a = await RU.load(S.end, S.tank, S.rpm), b = RU.has(S.vs, S.tank, S.rpm) ? await RU.load(S.vs, S.tank, S.rpm).catch(() => null) : null;
    if (me != asked) return; rec = a; recB = b;
  } catch { if (me != asked) return; got = ''; rec = recB = null; S.mode = 'live'; fail = 'The full simulation didn’t load, so this is the live model. Check your connection and try again.'; still0(); }
  show(); wake(); redraw();
}
const runEnd = () => Math.min(RU.end(rec), recB ? RU.end(recB) : 1e9);
/* what the pictures draw: the live model, or a saved run at time T */
function source(b) {
  const d = b ? recB : rec;
  if (S.mode == 'full' && rec) { if (!d) return null; const g = AB.place(b ? S.vs : S.end, S.tank).gx; return { full: true, th: RU.angle(d, d.g, T), ph: RU.crank(S.rpm, T), rr: 8.635 * IN, LL: F.RODS.old, lev: x => RU.level(d, g + x, T), back: x => RU.level(d, g - x, T), tilt: d.a ? RU.angle(d, d.a, T) : 0, run: F.speed(F.wavenum(freq(S.rpm))) * Math.max(0, T - 1) }; }
  const w = b ? tankB : tank; return { full: false, th, ph, rr, LL, lev: x => w.at(Math.max(0, x)) * cap, back: x => rear.at(x) * cap, tilt: 0, run: run0 };
}
/* the three numbers under the tank */
function figures() {
  const e = echoOf(), full = S.mode == 'full' && rec, brk = N.ratio >= 1;
  out('oH', full ? RU.HEIGHT[RU.SPEEDS.indexOf(S.rpm)] : mm(brk ? N.H.Hb : N.h), 'mm');
  $('sH').textContent = full ? (S.tank == 'long' ? 'From the full simulation' : 'From the 30 ft full simulation') : brk ? 'Held at breaking height' : `${N.f.toFixed(2)} Hz, ${N.H.L.toFixed(2)} m long`;
  $('oK').textContent = (e.kind == 'estimate' ? '~' : '') + pct(e.k) + '%'; $('sK').textContent = (e.k <= GOAL ? 'Meets the 20% goal' : 'Over the 20% goal') + (e.kind == 'estimate' ? ', estimate' : '');
  $('oB').textContent = pct(N.ratio) + '%'; $('sB').textContent = brk ? 'Breaks' : N.ratio >= .75 ? 'Too steep' : N.ratio >= .5 ? 'Steep, uneven waves' : 'Clean waves';
}
/* how much each absorber sends back at each speed */
const GOAL = .2, SVG = $('refl'); let hov = null, R3 = null;
const seriesOf = id => RU.SPEEDS.map(v => { const q = AB.reflect(id, S.tank, v); return q && q.kind != 'estimate' ? [v, q.k] : null; }).filter(Boolean);
function chart() {
  const w = SVG.clientWidth, h = SVG.clientHeight; if (!w) return; const l = 44, r = 14, t = 12, b = 46, x0 = 280, x1 = 870, X = v => l + (w - l - r) * (v - x0) / (x1 - x0), Y = k => t + (h - t - b) * (1 - k), n = 'none';
  const A = seriesOf(S.end), B = seriesOf(S.vs), line = (p, c) => `<polyline points="${p.map(q => X(q[0]) + ',' + Y(q[1])).join(' ')}" fill="none" stroke="var(--${c})" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`, dot = (v, k, c, big) => `<circle cx="${X(v)}" cy="${Y(k)}" r="${big ? 8 : 4}" fill="var(--${c})" stroke="var(--wall)" stroke-width="2"/>`;
  const at = hov ?? S.rpm, inn = at >= 300 && at <= 850, now = id => AB.reflect(id, S.tank, at)?.k; R3 = { X, l, r, w, x0, x1 };
  SVG.setAttribute('viewBox', `0 0 ${w} ${h}`);
  SVG.innerHTML = [0, .5, 1].map(k => `<line x1="${l}" x2="${w - r}" y1="${Y(k)}" y2="${Y(k)}" stroke="var(--line)"/><text x="${l - 8}" y="${Y(k) + 5}" text-anchor="end">${k * 100}%</text>`).join('')
    + `<rect x="${l}" y="${Y(GOAL)}" width="${w - l - r}" height="${Y(0) - Y(GOAL)}" fill="var(--tint)"/><line x1="${l}" x2="${w - r}" y1="${Y(GOAL)}" y2="${Y(GOAL)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="k" x="${l + 6}" y="${Y(0) - 8}">Goal: 20% or less</text>`
    + [300, 400, 500, 600, 700, 800].map(v => `<text x="${X(v)}" y="${h - b + 20}" text-anchor="middle">${v}</text>`).join('') + `<text x="${(l + w - r) / 2}" y="${h - 5}" text-anchor="middle">Motor speed, rpm</text>`
    + (inn ? `<line x1="${X(at)}" x2="${X(at)}" y1="${t}" y2="${Y(0)}" stroke="var(--soft)"/>` : '') + line(B, 'b') + line(A, 'a') + B.map(q => dot(...q, 'b')).join('') + A.map(q => dot(...q, 'a')).join('') + (inn ? dot(at, now(S.vs), 'b', 1) + dot(at, now(S.end), 'a', 1) : '');
  const tip = $('tipR'); tip.hidden = hov == null; if (hov != null) { tip.replaceChildren(`${hov} rpm`, ...[S.end, S.vs].flatMap(id => [document.createElement('br'), `${pct(now(id))}%  ${AB.LIST[id].name}`])); const px = X(hov); tip.style.transform = `translate(${px > w / 2 ? px - tip.offsetWidth - 12 : px + 12}px,${t}px)`; }
  $('rtab').innerHTML = `<tr><th>Motor speed</th><th>${AB.LIST[S.end].name}</th><th>${AB.LIST[S.vs].name}</th></tr>` + RU.SPEEDS.map(v => `<tr><td>${v} rpm</td>${[S.end, S.vs].map(id => { const q = AB.reflect(id, S.tank, v); return `<td>${q.kind == 'estimate' ? 'not run' : pct(q.k) + '%'}</td>`; }).join('')}</tr>`).join('');
}
SVG.addEventListener('pointermove', e => { const x = e.clientX - SVG.getBoundingClientRect().left, v = R3.x0 + (x - R3.l) / (R3.w - R3.l - R3.r) * (R3.x1 - R3.x0); hov = RU.SPEEDS.reduce((a, q) => Math.abs(q - v) < Math.abs(a - v) ? q : a); chart(); });
for (const n of ['pointerleave', 'blur']) SVG.addEventListener(n, () => { hov = null; chart(); });
SVG.addEventListener('click', () => { if (hov) set({ rpm: hov }); });
SVG.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); const i = RU.SPEEDS.indexOf(hov ?? near3()); hov = RU.SPEEDS[clamp(i + (hov == null ? 0 : d), [0, 7])]; chart(); });
const inch = v => `${Math.round(v)} in`;
function set(o, from) {
  left = fail = ''; const was = [S.tank, S.end, S.back, S.mode, S.vs].join(), px = S.probe; Object.assign(S, o); S.rpm = Math.round(clamp(S.rpm, RPM)); S.r = clamp(S.r, RAD); S.back = clamp(S.back, GAP); fits(); S.probe = clamp(Math.round(S.probe), reach());
  if (was != [S.tank, S.end, S.back, S.mode, S.vs].join()) still0(); else if (px != S.probe) trace = [];
  fetchRuns(); show(from); tank.end(kr(), N.f); tankB.end(krB(), N.f); if (idle()) redraw();
}
const idle = () => S.mode == 'full' ? !S.run : tank.t >= still;

/* colours follow the theme */
let C = {}; const probe = document.body.appendChild(document.createElement('i')); probe.hidden = true;
function colours() { for (const k of ['wall', 'ink', 'soft', 'line', 'tint', 'w1', 'w2', 'back', 'metal', 'crank', 'a', 'b']) { probe.style.color = `var(--${k})`; C[k] = getComputedStyle(probe).color; } }
function fit(cv) { const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * d), H = Math.round(h * d); if (cv.width != W || cv.height != H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; }
const font = (n, w = 500) => `${w} ${n}px Barlow, system-ui, sans-serif`;

/* the moving flume */
let tank = new F.Tank(front(), kr(), N.f), tankB = null, rear = new F.Tank(S.back * IN, .05, 1), run0 = 0; const krB = () => AB.reflect(S.vs, S.tank, S.rpm).k;   // run0: how far the main wave train has run since still water, m
function still0() { tank = new F.Tank(front(), kr(), N.f); tankB = new F.Tank(front(), krB(), N.f); past = [[], []]; rear = new F.Tank(S.back * IN, .05, 1); run0 = 0; om = 0; th = F.paddle(rr, ph, LL); trace = []; foam = []; }
const NB = 160; let past = [[], []], pastT = 0;   // the last 3 s of both tanks, for the bands
let ph = 0, om = 0, rr = S.r * IN, LL = F.RODS[S.rod], cap = 1, th = 0, foam = [], drops = [], trace = [];
function step(d = DT) {
  const k = 1 - Math.exp(-d / .45); om += ((S.run ? PI2 * freq(S.rpm) : 0) - om) * k; if (!S.run && om < .02) om = 0;
  rr += (S.r * IN - rr) * k; LL += (F.RODS[S.rod] - LL) * k; ph += om * d;
  const t = F.paddle(rr, ph, LL); tank.step(d, t - th); tankB.step(d, t - th); rear.step(d, th - t); th = t; if (S.run) run0 += F.speed(F.wavenum(freq(S.rpm))) * d;
  cap += (Math.min(1, 1 / N.ratio) - cap) * k;
  const top = .8 * N.H.Hb, pk = tank.peak() * cap; if (pk > top) tank.scale(1 - Math.min(.5, pk / top - 1) * d * 6); const pb = tankB.peak() * cap; if (pb > top) tankB.scale(1 - Math.min(.5, pb / top - 1) * d * 6);   // echoes can't pile up past breaking
  if (tank.t - (trace.at(-1)?.[0] ?? -1) > .045) { trace.push([tank.t, tank.at(S.probe * IN) * cap, run0]); while (trace[0][0] < tank.t - SPAN) trace.shift(); }
  if (tank.t < pastT || tank.t - pastT > 1 / 15) { pastT = tank.t; [tank, tankB].forEach((w, i) => { past[i].push(Float32Array.from({ length: NB }, (_, j) => w.at(w.len * j / (NB - 1)) * cap)); if (past[i].length > 45) past[i].shift(); }); }
}
function settle() { om = PI2 * freq(S.rpm); rr = S.r * IN; LL = F.RODS[S.rod]; th = F.paddle(rr, ph, LL); cap = Math.min(1, 1 / N.ratio); const run = S.run; S.run = true; for (let i = 0; i < 300; i++) step(DT * 2); S.run = run; }
const cvS = $('scene'); let V = {};
/* what stands at the far end: x of the end wall, floor, px per metre across and up */
function endAt(c, x, fl, sx, sy, tall, id = S.end, tilt = 0) {
  const g = AB.place(id, S.tank), X = m => x - (g.L - m) * sx, Z = m => fl - m * sy;
  c.fillStyle = C.ink; c.globalAlpha = .6; for (const f of g.foam) if (f[0][0] > g.gx) { c.beginPath(); f.forEach(p => c.lineTo(X(p[0]), Z(p[1]))); c.fill(); } c.globalAlpha = 1;
  if (g.ax) {                              // the paddle on its hinge, and the spring or water behind it
    const z = .0635, len = id == 'lite' ? .8 : 1.14, up = h => [X(g.ax + h * Math.sin(tilt)), Z(z + h * Math.cos(tilt))], [tx, ty] = up(len), [px, py] = up(.62), wall = X(g.L);
    c.strokeStyle = C.crank; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(g.ax), Z(z)); c.lineTo(tx, ty); c.stroke(); if (id != 'dmp') { c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(px + (wall - px) * i / 8, py + (i % 2 ? 4 : -4)); c.stroke(); }
  }
  c.fillStyle = C.metal; c.globalAlpha = id == 'none' ? .35 : 1; c.fillRect(x, fl - tall * sy, Math.max(3, .02 * sx), tall * sy); c.globalAlpha = 1;
}
function drawScene(dt) {
  if (cvS.hidden) return; const [c, w, h] = fit(cvS); if (!w) return; const q0 = source(), { th, ph, rr } = q0;
  const s = Math.min(w / 2.95, (h - 10) / 1.74), X = x => (x + 1.4) * s, fl = h - 10, Y = y => fl - y * s; V = { s, x0: 1.4 };
  const right = w / s - 1.4, line = (x1, y1, x2, y2, col, t) => { c.strokeStyle = col; c.lineWidth = t; c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(X(x2), Y(y2)); c.stroke(); };
  const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r, 0, PI2); c.fill(); };
  const lev = q0.lev, z = F.z0, cx = -F.dx, cy = z + F.dy;
  const push = x => q0.full ? Math.max(0, face(F.h) - x) : th * (F.h - z) * Math.exp(-x / .25), face = y => Math.tan(th) * (y - z);
  c.lineCap = 'round'; c.lineJoin = 'round';
  // post and circle swept by the crank
  c.fillStyle = C.line; c.fillRect(X(cx) - .05 * s, Y(cy), .1 * s, fl - Y(cy));
  c.beginPath(); c.arc(X(cx), Y(cy), rr * s, 0, PI2); c.strokeStyle = C.line; c.lineWidth = 1.5; c.setLineDash([4, 5]); c.stroke(); c.setLineDash([]);
  // water behind the paddle moves the opposite way
  const D = front(), bw = -S.back * IN, tall = 32 * IN, bl = q0.back;
  c.fillStyle = C.back; c.beginPath(); c.moveTo(X(bw), fl); for (let x = bw; x < 0; x += .02) c.lineTo(X(q0.full ? Math.min(x, face(F.h)) : x + push(-x) * Math.min(1, (x - bw) / .2)), Y(F.h + bl(-x)));
  c.lineTo(X(face(F.h)), Y(F.h + bl(0))); c.lineTo(X(0), Y(z)); c.lineTo(X(0), fl); c.fill();
  // water in front
  const gr = c.createLinearGradient(0, Y(F.h + .08), 0, fl); gr.addColorStop(0, C.w1); gr.addColorStop(1, C.w2); c.fillStyle = gr;
  const top = []; const far = Math.min(right + .05, D); for (let x = 0; x < far + .015; x += .015) { const q = Math.min(x, far); top.push([X(q + push(q)), Y(F.h + lev(q)), q]); }
  c.beginPath(); c.moveTo(X(0), fl); c.lineTo(X(0), Y(z)); top.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X(far), fl); c.fill();
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 2; c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  endAt(c, X(D), fl, s, s, tall, S.end, q0.tilt); line(bw - .012, 0, bw - .012, tall, C.metal, Math.max(3, .02 * s));
  // foam where crests are past the limit
  if (!q0.full && N.ratio > .9 && om > 1) for (const p of top) if (lev(p[2]) > .32 * N.H.Hb && Math.random() < .22) foam.push([p[2], Math.random() ** 2 * 9, Math.random() * .6 + .3, 1.2 + Math.random() * 2.6]);
  c.fillStyle = '#fff'; foam = foam.slice(-260).filter(q => (q[2] -= dt) > 0); for (const q of foam) { q[0] += .25 * dt; c.globalAlpha = Math.min(1, q[2] * 2); c.beginPath(); c.arc(X(q[0] + push(q[0])), Y(F.h + lev(q[0])) + q[3] + q[1], q[3], 0, PI2); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = C.w1; drops = drops.filter(d => (d[1] += (d[3] -= 9.81 * dt) * dt) > 0); for (const d of drops) { d[0] += d[2] * dt; dot(d[0], F.h + d[1], d[4], C.w1); }
  // duck
  { const u = Math.max(15, .085 * s), a = Math.atan2(lev(DUCK + .05) - lev(DUCK - .05), .1); c.save(); c.translate(X(DUCK), Y(F.h + lev(DUCK))); c.rotate(-a); c.scale(u / 20, u / 20);
    c.fillStyle = '#ffce1f'; c.beginPath(); c.moveTo(-19, -9); c.quadraticCurveTo(-13, -7, -8, -8); c.lineTo(8, -7); c.quadraticCurveTo(17, -4, 13, 4); c.quadraticCurveTo(0, 9, -12, 4); c.quadraticCurveTo(-19, 0, -19, -9); c.fill(); c.beginPath(); c.arc(7, -15, 8.5, 0, PI2); c.fill();
    c.fillStyle = '#eda900'; c.beginPath(); c.moveTo(-10, -3); c.quadraticCurveTo(-1, -7, 5, -1); c.quadraticCurveTo(-3, 4, -10, -3); c.fill();
    c.fillStyle = '#e8491d'; c.beginPath(); c.moveTo(14.5, -17); c.lineTo(22, -13.5); c.lineTo(14, -11.5); c.fill(); c.fillStyle = '#0d2329'; c.beginPath(); c.arc(9.5, -17, 1.6, 0, PI2); c.fill(); c.restore(); }
  // floor, paddle, rod, crank
  c.fillStyle = C.metal; c.fillRect(0, fl, w, 10);
  const px = F.Lp * Math.sin(th), py = z + F.Lp * Math.cos(th), bx = cx + rr * Math.cos(ph), by = cy + rr * Math.sin(ph), k = Math.max(4, .035 * s);
  line(0, z, px, py, C.metal, k); line(0, 0, 0, z, C.metal, k); dot(0, z, k * .85, C.crank);
  line(bx, by, px, py, C.metal, k * .7); line(cx, cy, bx, by, C.crank, k * 1.5);
  dot(cx, cy, k * 1.1, C.metal); dot(cx, cy, k * .4, C.wall); dot(bx, by, k * .75, C.metal); dot(px, py, k * .75, C.metal); dot(px, py, k * .3, C.wall);
}
/* the whole tank */
const cvL = $('long'); let K = {};
function drawLong() {
  const [c, w, h] = fit(cvL); if (!w) return; const { lev, back, th, tilt } = source();
  const len = F.TANKS[S.tank], D = front(), bw = S.back * IN, m = 6, s = (w - 2 * m) / len, X = x => m + (x + bw) * s, fl = h - 5, v = 150, y0 = fl - .37 * v, tall = .62, Y = z => y0 - z * v; K = { m, s, bw };
  c.lineCap = 'round'; c.lineJoin = 'round'; c.font = font(13);
  c.fillStyle = C.back; c.beginPath(); c.moveTo(X(-bw), fl); for (let x = bw; x > 0; x -= .03) c.lineTo(X(-x), Y(back(x))); c.lineTo(X(0), Y(0)); c.lineTo(X(0), fl); c.fill();
  const gr = c.createLinearGradient(0, Y(.1), 0, fl); gr.addColorStop(0, C.w1); gr.addColorStop(1, C.w2); c.fillStyle = gr;
  const dx = Math.max(.012, 1.2 / s), pts = []; for (let x = 0; x < D; x += dx) pts.push([X(x), Y(lev(x))]); pts.push([X(D), Y(lev(D))]);
  c.beginPath(); c.moveTo(X(0), fl); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X(D), fl); c.fill();
  c.fillStyle = C.metal; c.fillRect(m - 3, fl, w - 2 * m + 6, 4); c.fillRect(m - 3, fl - tall * v, 3, tall * v);
  endAt(c, X(D), fl, s, v * .8, tall / .8, S.end, tilt);
  c.strokeStyle = C.metal; c.lineWidth = 4; c.beginPath(); c.moveTo(X(0), fl - 2); c.lineTo(X(0) + Math.tan(th) * tall * v, fl - tall * v); c.stroke();
  { const x = X(S.probe * IN), t = `Probe, ${inch(S.probe)}`, half = c.measureText(t).width / 2 + 2; c.strokeStyle = C.crank; c.lineWidth = 3; c.beginPath(); c.moveTo(x, fl - 8); c.lineTo(x, 30); c.stroke(); c.fillStyle = C.crank; c.beginPath(); c.arc(x, 32, 9, 0, PI2); c.fill(); c.fillStyle = C.ink; c.font = font(14, 600); c.fillText(t, clamp(x, [half, w - half]), 10); }
  c.textBaseline = 'alphabetic';
}
/* one of the two compared tanks, with the band the water moved through in the last 3 s */
let cmpSeen = false;
function drawCmp(b) {
  const cv = $(b ? 'cB' : 'cA'), [c, w, h] = fit(cv), q = source(b); if (!w || !q) return;
  const id = b ? S.vs : S.end, D = front(), bw = S.back * IN, len = F.TANKS[S.tank], s = (w - 8) / len, X = x => 4 + (x + bw) * s, fl = h, v = (h - 8) / (F.h + .28), Y = z => fl - (F.h + z) * v, xs = j => D * j / (NB - 1);
  const lo = new Float32Array(NB).fill(9), hi = new Float32Array(NB).fill(-9), put = (j, z) => { if (z < lo[j]) lo[j] = z; if (z > hi[j]) hi[j] = z; };
  if (q.full) { const d = b ? recB : rec, gx = AB.place(id, S.tank).gx; for (let t = Math.max(0, T - 3); t <= T; t += 1 / 15) for (let j = 0; j < NB; j++) put(j, RU.level(d, gx + Math.max(.12, xs(j)), t)); } else for (const a of past[b]) for (let j = 0; j < NB; j++) put(j, a[j]);
  c.fillStyle = C.back; c.beginPath(); c.moveTo(X(-bw), fl); for (let x = bw; x > 0; x -= .03) c.lineTo(X(-x), Y(q.back(x))); c.lineTo(X(0), fl); c.fill();
  c.fillStyle = C.w1; c.beginPath(); c.moveTo(X(0), fl); for (let j = 0; j < NB; j++) c.lineTo(X(xs(j)), Y(q.lev(xs(j)))); c.lineTo(X(D), fl); c.fill();
  if (hi[0] > -9) { c.fillStyle = C.w2; c.globalAlpha = .32; c.beginPath(); for (let j = 0; j < NB; j++) c.lineTo(X(xs(j)), Y(hi[j])); for (let j = NB - 1; j >= 0; j--) c.lineTo(X(xs(j)), Y(lo[j])); c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = C.w2; c.lineWidth = 2; c.beginPath(); for (let j = 0; j < NB; j++) c.lineTo(X(xs(j)), Y(q.lev(xs(j)))); c.stroke();
  endAt(c, X(D), fl, s, v, F.h + .26, id, q.tilt); c.fillStyle = C.metal; c.fillRect(1, Y(.26), 3, h);
  c.strokeStyle = C.metal; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(0), fl - F.z0 * v); c.lineTo(X(.66 * Math.sin(q.th)), fl - (F.z0 + .66 * Math.cos(q.th)) * v); c.stroke();
}
const cvT = $('trace');
function drawTrace() {
  const [c, w, h] = fit(cvT); if (!w) return; const F1 = S.mode == 'full' && rec, now0 = F1 ? T : tank.t; if (F1) { trace = []; const g = AB.place(S.end, S.tank).gx + S.probe * IN, sp = F.speed(F.wavenum(freq(S.rpm))); for (let t = Math.max(0, T - SPAN); t <= T; t += 1 / 15) trace.push([t, RU.level(rec, g, t), sp * Math.max(0, t - 1)]); }
  const H = Math.min(N.h, N.H.Hb) * 500, big = trace.reduce((a, p) => Math.max(a, Math.abs(p[1])), 0) * 1000, R = [15, 30, 60, 90, 120, 180, 240].find(v => v > Math.max(H * 1.25, big)) || 300, l = 40, y = v => h / 2 - v / R * (h / 2 - 14), x = t => l + (w - l) * (1 - (Math.max(now0, SPAN) - t) / SPAN);
  c.font = font(13); c.textAlign = 'right'; c.textBaseline = 'middle';
  const px = S.probe * IN, hit = d => trace.find((p, i) => p[2] >= d && (i ? trace[i - 1][2] < d : p[0] < .2)), a = hit(px), e = kr() && hit(2 * front() - px), now = trace.at(-1);
  if (now && now[2] > px && (!kr() || now[2] < 2 * front() - px || e)) { const x0 = Math.max(l, a ? x(a[0]) : l), x1 = e ? x(e[0]) : x(now[0]); c.fillStyle = C.w1; c.globalAlpha = .18; c.fillRect(x0, 0, Math.max(0, x1 - x0), h); c.globalAlpha = 1; }
  for (const v of [R / 1.5, 0, -R / 1.5]) { c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(l, y(v)); c.lineTo(w, y(v)); c.stroke(); c.fillStyle = C.soft; c.fillText((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), l - 6, y(v)); }
  c.textAlign = 'left'; c.fillText('mm', 0, 8);
  c.strokeStyle = C.crank; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); for (const v of [H, -H]) { c.moveTo(l, y(v)); c.lineTo(w, y(v)); } c.stroke(); c.setLineDash([]);
  c.strokeStyle = C.w1; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); trace.forEach((p, i) => i ? c.lineTo(x(p[0]), y(p[1] * 1000)) : c.moveTo(x(p[0]), y(p[1] * 1000))); c.stroke();
  if (e) { const X = x(e[0]); c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, h); c.stroke(); c.font = font(14, 600); c.fillStyle = C.ink; c.textAlign = X > w - 110 ? 'right' : 'left'; c.fillText('Main echo', X + (X > w - 110 ? -6 : 6), 10); }
  c.textBaseline = 'alphabetic';
}
/* controls */
{ const groups = {}; for (const [k, v] of Object.entries(AB.LIST)) (groups[v.group] ||= []).push(`<option value="${k}">${v.name}</option>`);
  $('end').innerHTML = $('vs').innerHTML = Object.entries(groups).map(([g, o]) => `<optgroup label="${g}">${o.join('')}</optgroup>`).join(''); }
$('vs').onchange = e => { set({ vs: e.target.value }); wake(); };
function mode(m) {
  if (m == 'live') { set({ mode: 'live' }); return wake(); }
  const n = RU.nearest(S); set({ ...n, mode: 'full', run: true }); wake();
}
$('seek').oninput = e => { if (!rec) return; T = e.target.value / 1000 * runEnd() * .9999; if (S.run) { S.run = false; show(); } redraw(); };
$('end').onchange = e => { set({ end: e.target.value }); wake(); };
$('copy').onclick = async () => { const url = location.href.split('#')[0] + SH.write(S), b = $('copy');
  try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => b.textContent = 'Copy link to this setup', 2000); }
  catch { const i = $('link'); i.hidden = false; i.value = url; i.focus(); i.select(); } };
addEventListener('hashchange', () => { const s = linked(); if (s) { load(s); still0(); fetchRuns(); show(); wake(); redraw(); } });
$('rpmS').oninput = e => set({ rpm: +e.target.value }, 'rpmS');
$('radS').oninput = e => set({ r: +e.target.value }, 'radS');
for (const [id, k, lim] of [['rpm', 'rpm', RPM], ['rad', 'r', RAD]]) { $(id).oninput = e => { const v = +e.target.value; if (e.target.value !== '' && v >= lim[0] && v <= lim[1]) set({ [k]: v }, id); }; $(id).onchange = e => set(e.target.value !== '' && isFinite(+e.target.value) ? { [k]: +e.target.value } : {}); }
document.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.mode) mode(d.mode); if (d.rpm) set({ rpm: S.rpm + +d.rpm }); if (d.rad) set({ r: d.rad > 0 ? Math.floor(S.r * 2 + 1.001) / 2 : Math.ceil(S.r * 2 - 1.001) / 2 }); if (d.rod) set({ rod: d.rod }); if (d.tank) { set({ tank: d.tank }); wake(); } });
$('run').onclick = () => { set({ run: !S.run }); wake(); }; $('calm').onclick = () => { still0(); T = 0; set({ run: true }); wake(); };
{ let on = false; const at = e => { const b = cvL.getBoundingClientRect(); set({ probe: ((e.clientX - b.left - K.m) / K.s - K.bw) / IN }); if (idle()) redraw(); };
  cvL.addEventListener('pointerdown', e => { on = true; cvL.setPointerCapture?.(e.pointerId); at(e); }); cvL.addEventListener('pointermove', e => on && at(e)); for (const n of ['pointerup', 'pointercancel']) cvL.addEventListener(n, () => on = false);
  cvL.addEventListener('keydown', e => { const d = { ArrowLeft: -6, ArrowRight: 6 }[e.key]; if (d) { e.preventDefault(); set({ probe: S.probe + d }); } }); }
$('slow').onclick = () => set({ slow: !S.slow });
cvS.addEventListener('click', e => { if (S.mode == 'full') return; const b = cvS.getBoundingClientRect(), x = (e.clientX - b.left) / V.s - V.x0; if (x > .05 && x < front()) { tank.splash(x); for (let i = 0; i < 16; i++) drops.push([x, .01, (Math.random() - .5) * 1.1, .8 + Math.random() * 1.5, 1.5 + Math.random() * 2.5]); wake(); } });

/* the 3D tank, or the close-up when it can't be shown */
let G3 = null, seen3 = true, flat = false; const cv3 = $('c3'), VIEWS = [['all', 'Whole tank'], ['abs', 'Absorber'], ['gen', 'Generator'], ['side', 'From the side']];
let liveD = null;
function draw3() {
  if (!G3 || flat || !seen3) return; const g = AB.place(S.end, S.tank), run = S.mode == 'full' && rec, opt = RU.NAME[S.end] || S.end, speed = near3();
  if (run) { G3.set({ ...rec, L: g.L }, opt, S.rpm); return G3.frame(T); }
  const nx = S.tank == 'long' ? 303 : 150, x0 = S.tank == 'long' ? .015 : .012, dx = S.tank == 'long' ? .03001 : .02397, q = source(), k = front() / (g.L - g.gx), kb = S.back * IN / g.gx;   // the 3D paddle always stands 53 in from the back wall
  if (!liveD || liveD.id != S.end || liveD.nx != nx) liveD = { id: S.end, L: g.L, nx, x0, dx, n: 2, fps: 1, e: new Float32Array(2 * nx), g: [0, 0], gx: g.gx, foam: g.foam, ...(g.ax ? { ax: g.ax, a: [0, 0] } : {}) };
  for (let j = 0; j < nx; j++) { const x = x0 + j * dx - g.gx; liveD.e[j] = liveD.e[j + nx] = (x < 0 ? q.back(-x * kb) : q.lev(x * k)) / RU.UNIT; }
  G3.set(liveD, opt, speed); G3.frame(0, { th: q.th, ph: q.ph, r: q.rr / IN, len: q.LL / IN });
}
function views() {
  const b = $('vbar'), at = document.activeElement?.dataset?.view; b.innerHTML = (G3 ? VIEWS : []).concat([['flat', G3 ? '2D close-up' : 'Close-up']]).map(([k, n]) => `<button data-view="${k}" aria-pressed="${flat ? k == 'flat' : G3.v == k}">${n}</button>`).join('') + (G3 && !flat ? `<button data-view="frame" aria-pressed="${!!G3.bare}">Hide steel frame</button>` : '');
  if (at) b.querySelector(`[data-view="${at}"]`)?.focus();
  cvS.hidden = !flat; cv3.hidden = flat; $('zi').parentNode.hidden = flat; if (flat) $('tip3').hidden = true;
}
$('vbar').onclick = e => { const k = e.target.closest('button')?.dataset.view; if (!k) return; if (k == 'frame') { G3.bare = !G3.bare; G3.showFrame(!G3.bare); } else { flat = k == 'flat'; if (!flat) { cv3.hidden = false; G3.size(); G3.view(k); } } views(); redraw(); };
$('zi').onclick = () => G3?.zoom(.8); $('zo').onclick = () => G3?.zoom(1.25);
const script = u => new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = no; document.head.append(e); });
async function start3() {
  try {
    const cad = fetch('data/cad.json').then(q => { if (!q.ok) throw 0; return q.json(); }); cad.catch(() => {}); await script('vendor/three.min.js'); await script('tank3d.js');
    G3 = window.Tank3D(cv3, $('tip3'), () => ({ dark: matchMedia('(prefers-color-scheme: dark)').matches }), await cad); G3.onmove = () => { if (idle()) draw3(); };
    draw3(); G3.size(); G3.view('all'); $('ld3').hidden = true; let w = 0; new ResizeObserver(() => { if (flat || !cv3.clientWidth) return; const v = cv3.clientWidth; G3.size(); if (v != w) G3.view(G3.v); w = v; draw3(); }).observe(cv3);
  } catch (e) { console.warn('3D tank:', e); G3 = null; flat = true; $('ld3').hidden = true; }
  views(); redraw();
}
function redraw() { drawScene(0); drawLong(); drawTrace(); draw3(); drawCmp(0); drawCmp(1); clock(); }
function clock() { if (S.mode != 'full' || !rec) return; $('clock').textContent = T.toFixed(1) + ' s'; if (document.activeElement != $('seek') || S.run) $('seek').value = T / runEnd() * 1000; $('seek').style.setProperty('--p', T / runEnd() * 100 + '%'); }

/* loop */
let last = 0, owe = 0, still = calm ? 0 : 1e9;
function wake() { still = calm && !S.run ? tank.t + 6 : 1e9; }
function frame(t) {
  const dt = Math.min(.08, (t - last) / 1000 || 0); last = t;
  if (S.mode == 'full' && rec) { if (S.run) { T += S.slow ? dt / 4 : dt; if (T >= runEnd()) T = 0; drawScene(0); drawLong(); drawTrace(); draw3(); if (cmpSeen) { drawCmp(0); drawCmp(1); } clock(); } }
  else if (tank.t < still) { owe = Math.min(owe + dt, 5 * DT); while (owe >= DT) { step(S.slow ? DT / 4 : DT); owe -= DT; } drawScene(S.slow ? dt / 4 : dt); drawLong(); drawTrace(); draw3(); if (cmpSeen) { drawCmp(0); drawCmp(1); } }
  requestAnimationFrame(frame);
}
function repaint() { colours(); redraw(); chart(); }
function start() {
  colours(); N = calc(S.rpm, S.r, S.rod); still0(); show(); repaint(); fetchRuns(); start3();
  const eye = new IntersectionObserver(es => { for (const e of es) e.target == cv3.parentNode ? seen3 = e.isIntersecting : cmpSeen = e.isIntersecting; }); eye.observe(cv3.parentNode); eye.observe($('cmp'));
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', repaint);
  const ro = new ResizeObserver(repaint); for (const c of [cvS, cvL, cvT, $('cA'), SVG]) ro.observe(c);
  document.fonts?.ready.then(repaint); still0(); setTimeout(() => { if (calm) settle(); repaint(); requestAnimationFrame(frame); }, 30);   // open on still water, so the first waves and their echo can be seen
}
start();
}
