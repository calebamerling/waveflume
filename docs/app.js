/* The page: controls, drawing and the time loop. Physics lives in model.js, absorbers in absorbers.js. */
{
const F = window.Flume, AB = window.Absorbers, SH = window.Share, IN = F.inch, $ = id => document.getElementById(id), PI2 = 2 * Math.PI;
const RPM = [400, 1751], RAD = [1, 12], PLATE = { new: 8.5, old: 8.63 }, DUCK = .95, DT = 1 / 60, SPAN = 24, GAP = [30, 65], FOAM = [43 * F.inch, 5 * F.inch];   // foam beach: front and back edge from the end wall, scaled from the drawing
const PRE = [
  ['Clean 84 mm', 785, 5, 'new', 'The worked example in the plate design: 5 in hole at 1 Hz.'],
  ['Tallest run', 785, 8.5, 'new', 'The last hole at 1 Hz. It is steep, but still inside the design.'],
  ['Make it break', 1570, 5, 'new', 'At 2 Hz the waves are short, so they break at only about 55 mm.'],
  ['Our 720 rpm test', 720, 8.63, 'old', 'The speed of the team’s probe test. The radius is from last year’s Crank Arm drawing.']];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = { rpm: 720, r: 8.63, rod: 'old', run: !calm, slow: false, tank: 'short', end: 'present', probe: 40, back: 53 }, swapped = '';   // opens on the flume as it stands today
const clamp = (v, [a, c]) => Math.min(c, Math.max(a, v)), ok = s => s && isFinite(s.rpm) && isFinite(s.r) && F.RODS[s.rod];
const front = (t = S.tank) => F.TANKS[t] - S.back * IN, echoOf = (t = S.tank) => AB.reflect(S.end, t, S.rpm), kr = () => echoOf().k, reach = () => [12, Math.floor(front() / IN) - 6];   // paddle to end wall, m; echo; where the probe can stand, in
const load = s => { if (ok(s)) S = { ...S, rpm: clamp(+s.rpm, RPM), r: clamp(+s.r, RAD), rod: s.rod, tank: F.TANKS[s.tank] ? s.tank : S.tank, end: AB.LIST[s.end] ? s.end : S.end, back: isFinite(s.back) ? clamp(+s.back, GAP) : S.back, probe: isFinite(s.probe) ? +s.probe : S.probe }; fits(); S.probe = clamp(S.probe, reach()); };
function fits() { swapped = ''; if (!echoOf()) { swapped = AB.LIST[S.end].name; S.end = 'present'; } }   // some absorbers were only simulated in the 12 ft tank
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

function verdict() {
  const past = S.rod == 'old' ? Math.abs(S.r - PLATE.old) > .02 : S.r > PLATE.new + 1e-6, hot = N.T > F.Tmax, more = [];
  const plate = S.rod == 'new' ? 'The last hole on the new plate is 8.5 in, so this radius can’t be set.' : 'The present plate has one position, 8.63 in, so this radius can’t be set.';
  const torque = `It needs ${Math.round(N.T)} N·m at the crank, and the motor gives ${Math.floor(F.Tmax)}.`;
  const slow = Math.floor(stopRpm(S.r, S.rod) / 10) * 10, fix = slow > RPM[0] ? `Slow to ${slow} rpm to get under 75% of breaking.` : 'Use a smaller radius.';
  let s, t;
  if (N.ratio >= 1) { s = 3; t = `<b>These waves break.</b> Theory asks for ${mm(N.h)} mm, but waves this short break at about ${mm(N.H.Hb)} mm. ${fix}`; }
  else if (hot) { s = 3; t = `<b>Too much torque.</b> ${torque}`; }
  else if (N.ratio >= .75) { s = 2; t = `<b>Too steep to run.</b> The wave is at ${pct(N.ratio)}% of breaking height. ${fix}`; }
  else if (past) { s = 2; t = `<b>The crank can’t be set there.</b> ${plate}`; }
  else if (N.ratio >= .5) { s = 1; t = `<b>Steep, uneven waves.</b> At ${mm(N.h)} mm the wave is past half of its ${mm(N.H.Hb)} mm breaking height.`; }
  else { s = 0; t = `<b>Clean waves.</b> At ${mm(N.h)} mm the wave is well under its ${mm(N.H.Hb)} mm breaking height.`; }
  if (hot && !t.includes(torque)) more.push(torque);
  if (past && !t.includes(plate)) more.push(plate);
  $('verdict').dataset.s = s; $('vtext').innerHTML = [t, ...more].join(' ');
  $('vicon').setAttribute('d', s == 0 ? 'M4 13l5 5L20 6' : s == 1 ? 'M12 3L2 20h20zM12 10v4M12 17v.1' : s == 2 ? 'M8 2h8l6 6v8l-6 6H8l-6-6V8zM12 7v6M12 17v.1' : 'M5 5l14 14M19 5L5 19');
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
  out('oF', N.f.toFixed(2), 'Hz'); out('oL', N.H.L.toFixed(2), 'm'); out('oS', mm(N.stroke), 'mm');
  N.ratio >= 1 ? out('oH', 'breaks', `near ${mm(N.H.Hb)} mm`) : out('oH', mm(N.h), 'mm');
  $('mB').textContent = `${pct(N.ratio)}% of ${mm(N.H.Hb)} mm`; $('bB').style.width = Math.min(100, N.ratio * 100) + '%'; $('bB').className = N.ratio >= .75 ? 'hot' : '';
  $('mT').textContent = `${N.T.toFixed(0)} of ${Math.floor(F.Tmax)} N·m`; $('bT').style.width = Math.min(100, N.T / F.Tmax * 100) + '%'; $('bT').className = N.T > F.Tmax ? 'hot' : '';
  verdict();
  document.querySelectorAll('[data-rod]').forEach(e => e.setAttribute('aria-pressed', e.dataset.rod == S.rod));
  const hit = PRE.find(p => p[1] == S.rpm && p[2] == +S.r.toFixed(2) && p[3] == S.rod);
  document.querySelectorAll('#presets button').forEach((e, i) => e.setAttribute('aria-pressed', PRE[i] == hit));
  $('phint').textContent = hit ? hit[4] : 'Pick an example, or move the sliders.';
  $('chain').innerHTML = [
    ['Crank', `${(S.rpm / F.N).toFixed(1)} rpm`, `The motor’s ${Math.round(S.rpm)} rpm divided by the 13.08 gearbox. One turn makes one wave, so ${N.f.toFixed(2)} each second.`],
    ['Paddle', `±${(N.th * 180 / Math.PI).toFixed(1)}°`, `A ${+S.r.toFixed(2)} in crank swings the paddle this far, which is ${mm(N.stroke)} mm of travel at the waterline.`],
    ['Wave', `${mm(N.h)} mm`, `At this frequency each mm of stroke gives ${N.H.HS.toFixed(2)} mm of height: ${N.H.HS.toFixed(3)} × ${(N.stroke * 1000).toFixed(1)} = ${mm(N.h)}.`],
    ['Limit', `${mm(N.H.Hb)} mm`, `A wave ${N.H.L.toFixed(2)} m long topples past this height. Faster waves are shorter, so they break sooner.`]
  ].map(([a, n, c]) => `<li>${a}<b class="n">${n}</b><p>${c}</p></li>`).join('');
  $('tnote').textContent = (N.ratio >= 1 ? 'The dashed lines mark the breaking height.' : `The dashed lines are the calculated ${mm(N.h)} mm without echoes.`) + ' The shaded stretch is before the main echo gets back.';
  document.querySelectorAll('[data-tank]').forEach(e => e.setAttribute('aria-pressed', e.dataset.tank == S.tank));
  for (const o of $('end').querySelectorAll('option')) { const no = !AB.reflect(o.value, S.tank, S.rpm); o.disabled = no; o.textContent = AB.LIST[o.value].name + (no ? ' (12 ft tank only)' : ''); }
  $('end').value = S.end;
  { const e = echoOf(), how = { run: `simulated at ${S.rpm} rpm`, between: 'read between two simulated speeds', estimate: `an estimate, because it wasn’t simulated at ${S.rpm} rpm` }[e.kind];
    $('ehint').textContent = (swapped ? `“${swapped}” was only simulated in the 12 ft tank, so this is the foam beach. ` : '') + (e.kind == 'ideal' ? '' : `Sends back ${pct(e.k)}% of the wave height, ${how}. `) + AB.LIST[S.end].note; } if (from != 'gapIn') $('gapIn').value = S.back;
  compare();
  $('run').textContent = S.run ? 'Stop motor' : 'Start motor'; $('slow').setAttribute('aria-pressed', S.slow);
  try { localStorage.setItem('waveflume', JSON.stringify(S)); } catch {}
  clearTimeout(linkT); linkT = setTimeout(() => { try { history.replaceState(null, '', SH.write(S)); } catch {} }, 300); $('link').hidden = true;
  drawMap();
}
function compare() {
  const x = S.probe * IN, both = ['short', 'long'].map(t => { const D = front(t), e = echoOf(t); return { ...F.echo(N.f, D, x, e ? e.k : 0), has: !!e, D, len: F.TANKS[t], ok: x < D - .1 }; });
  const wv = b => !b.ok ? 0 : b.waves < 10 ? +b.waves.toFixed(1) : Math.round(b.waves), top = Math.max(1, ...both.map(b => b.ok ? b.waves : 0)), hs = Math.min(N.h, N.H.Hb);
  $('cnote').textContent = `Waves past a probe ${inch(S.probe)} from the paddle before the main echo gets back, at ${N.f.toFixed(2)} Hz. The first one or two are uneven, and weaker, faster waves get back early, so treat the last third as less clean.` + (kr() ? '' : ' The perfect absorber you picked has no echo, so these are the counts for a real one.');
  $('pair').innerHTML = both.map((b, i) => `<div><span>${i ? '30 ft' : '12 ft'}</span><i class="${i ? '' : 'now'}" style="width:${b.ok ? b.waves / top * 70 : 0}%"></i><b>${b.ok ? wv(b) : 'past the end'}</b></div>`).join('');
  const row = (n, f) => `<tr><td>${n}</td>${both.map(b => `<td><b>${f(b)}</b></td>`).join('')}</tr>`, s1 = v => (v < 10 ? v.toFixed(1) : Math.round(v)) + ' s';
  $('cmp').innerHTML = row('Main echo reaches the probe after', b => b.ok ? s1(b.back) : '–') + row('Waves reach the far end after', b => s1(b.D / b.c)) + row('Wavelengths that fit in front of the paddle', b => (b.n / 2).toFixed(1))
    + row('Height at the probe once echoes settle', b => !b.has ? 'not simulated' : !b.ok ? '–' : hs * b.settled > N.H.Hb ? 'breaks' : mm(hs * b.settled) + ' mm') + row('Nearest resonant speed', b => Math.round(b.res * F.N * 60) + ' rpm') + row('Resonant speeds are this far apart', b => Math.round(b.gap * F.N * 60) + ' rpm')
    + row('Height lost to friction by the far end', b => (b.loss * 100).toFixed(1) + '%') + row('Water at 18.5 in deep', b => Math.round(F.gallons(b.len)) + ' gal');
}
const inch = v => `${Math.round(v)} in`;
function set(o, from) {
  const was = [S.tank, S.end, S.back].join(), px = S.probe; Object.assign(S, o); S.rpm = Math.round(clamp(S.rpm, RPM)); S.r = clamp(S.r, RAD); S.back = clamp(S.back, GAP); fits(); S.probe = clamp(Math.round(S.probe), reach());
  if (was != [S.tank, S.end, S.back].join()) still0(); else if (px != S.probe) trace = [];
  show(from); tank.end(kr(), N.f);
}

/* colours follow the theme */
let C = {}; const probe = document.body.appendChild(document.createElement('i')); probe.hidden = true;
function colours() { for (const k of ['wall', 'ink', 'soft', 'line', 'w1', 'w2', 'back', 'metal', 'pale', 'crank', 'z0', 'z1', 'z2', 'z3']) { probe.style.color = `var(--${k})`; C[k] = getComputedStyle(probe).color; } }
function fit(cv) { const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * d), H = Math.round(h * d); if (cv.width != W || cv.height != H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; }
const font = (n, w = 500) => `${w} ${n}px Barlow, system-ui, sans-serif`;

/* the moving flume */
let tank = new F.Tank(front(), kr(), N.f), rear = new F.Tank(S.back * IN, .05, 1), run0 = 0;   // run0: how far the main wave train has run since still water, m
function still0() { tank = new F.Tank(front(), kr(), N.f); rear = new F.Tank(S.back * IN, .05, 1); run0 = 0; om = 0; th = F.paddle(rr, ph, LL); trace = []; foam = []; }
let ph = 0, om = 0, rr = S.r * IN, LL = F.RODS[S.rod], cap = 1, th = 0, foam = [], drops = [], trace = [];
function step(d = DT) {
  const k = 1 - Math.exp(-d / .45); om += ((S.run ? PI2 * freq(S.rpm) : 0) - om) * k; if (!S.run && om < .02) om = 0;
  rr += (S.r * IN - rr) * k; LL += (F.RODS[S.rod] - LL) * k; ph += om * d;
  const t = F.paddle(rr, ph, LL); tank.step(d, t - th); rear.step(d, th - t); th = t; if (S.run) run0 += F.speed(F.wavenum(freq(S.rpm))) * d;
  cap += (Math.min(1, 1 / N.ratio) - cap) * k;
  const top = .8 * N.H.Hb, pk = tank.peak() * cap; if (pk > top) tank.scale(1 - Math.min(.5, pk / top - 1) * d * 6);   // echoes can't pile up past breaking
  if (tank.t - (trace.at(-1)?.[0] ?? -1) > .045) { trace.push([tank.t, tank.at(S.probe * IN) * cap, run0]); while (trace[0][0] < tank.t - SPAN) trace.shift(); }
}
function settle() { om = PI2 * freq(S.rpm); rr = S.r * IN; LL = F.RODS[S.rod]; th = F.paddle(rr, ph, LL); cap = Math.min(1, 1 / N.ratio); const run = S.run; S.run = true; for (let i = 0; i < 300; i++) step(DT * 2); S.run = run; }
const cvS = $('scene'); let V = {};
/* what stands at the far end: x of the end wall, floor, px per metre across and up */
function endAt(c, x, fl, sx, sy, tall) {
  const kind = AB.LIST[S.end].draw, X = i => x - i * F.inch * sx, Z = i => fl - i * F.inch * sy;   // inches in front of the end wall, inches above the floor
  const pad = p => { c.fillStyle = C.ink; c.globalAlpha = .6; c.beginPath(); p.forEach(q => c.lineTo(X(q[0]), Z(q[1]))); c.fill(); c.globalAlpha = 1; };
  const low = kind == 'foamLow' ? 2 : 0;
  if (kind == 'foam' || low) pad([[43, 15 - low], [43, 18 - low], [5, 24.5 - low], [5, 21.5 - low]]);
  if (kind == 'beach') pad([[62, 6.5], [62, 9.5], [2, 20.5], [2, 17.5]]);
  if (kind == 'combo') pad([[17, 1], [17, 24], [2, 24], [2, 1]]);
  if (kind == 'paddle' || kind == 'combo') { const at = AB.LIST[S.end].at, zig = 26; c.strokeStyle = C.crank; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(X(at), Z(2.5)); c.lineTo(X(at), Z(31)); c.stroke(); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(X(at * (1 - i / 8)), Z(zig) + (i % 2 ? 4 : -4)); c.stroke(); }
  c.fillStyle = C.metal; c.globalAlpha = kind == 'none' ? .35 : 1; c.fillRect(x, fl - tall * sy, Math.max(3, .02 * sx), tall * sy); c.globalAlpha = 1;
}
function drawScene(dt) {
  const [c, w, h] = fit(cvS); if (!w) return;
  const s = Math.min(w / 2.95, h / 1.74), X = x => (x + 1.4) * s, fl = h - 10, Y = y => fl - y * s; V = { s, x0: 1.4 };
  const right = w / s - 1.4, line = (x1, y1, x2, y2, col, t) => { c.strokeStyle = col; c.lineWidth = t; c.beginPath(); c.moveTo(X(x1), Y(y1)); c.lineTo(X(x2), Y(y2)); c.stroke(); };
  const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r, 0, PI2); c.fill(); };
  const lev = x => tank.at(Math.max(0, x)) * cap, z = F.z0, cx = -F.dx, cy = z + F.dy;
  const push = x => th * (F.h - z) * Math.exp(-x / .25), face = y => Math.tan(th) * (y - z);
  c.lineCap = 'round'; c.lineJoin = 'round';
  // post and circle swept by the crank
  c.fillStyle = C.pale; c.fillRect(X(cx) - .05 * s, Y(cy), .1 * s, fl - Y(cy));
  c.beginPath(); c.arc(X(cx), Y(cy), rr * s, 0, PI2); c.strokeStyle = C.line; c.lineWidth = 1.5; c.setLineDash([4, 5]); c.stroke(); c.setLineDash([]);
  // water behind the paddle moves the opposite way
  const D = front(), bw = -S.back * IN, tall = 32 * IN, bl = x => rear.at(x) * cap;
  c.fillStyle = C.back; c.beginPath(); c.moveTo(X(bw), fl); for (let x = bw; x < 0; x += .02) c.lineTo(X(x + push(-x) * Math.min(1, (x - bw) / .2)), Y(F.h + bl(-x)));
  c.lineTo(X(face(F.h)), Y(F.h + bl(0))); c.lineTo(X(0), Y(z)); c.lineTo(X(0), fl); c.fill();
  // water in front
  const gr = c.createLinearGradient(0, Y(F.h + .08), 0, fl); gr.addColorStop(0, C.w1); gr.addColorStop(1, C.w2); c.fillStyle = gr;
  const top = []; const far = Math.min(right + .05, D); for (let x = 0; x < far + .015; x += .015) { const q = Math.min(x, far); top.push([X(q + push(q)), Y(F.h + lev(q)), q]); }
  c.beginPath(); c.moveTo(X(0), fl); c.lineTo(X(0), Y(z)); top.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X(far), fl); c.fill();
  c.strokeStyle = '#ffffffb0'; c.lineWidth = 2; c.beginPath(); top.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  endAt(c, X(D), fl, s, s, tall); line(bw - .012, 0, bw - .012, tall, C.metal, Math.max(3, .02 * s));
  { const x = S.probe * IN; if (x < Math.min(right, D)) { line(x, F.h - .3, x, F.h + .3, C.crank, 2.5); dot(x, F.h + .3, 5, C.crank); } }
  // foam where crests are past the limit
  if (N.ratio > .9 && om > 1) for (const p of top) if (lev(p[2]) > .32 * N.H.Hb && Math.random() < .22) foam.push([p[2], Math.random() ** 2 * 9, Math.random() * .6 + .3, 1.2 + Math.random() * 2.6]);
  c.fillStyle = '#fff'; foam = foam.slice(-260).filter(q => (q[2] -= dt) > 0); for (const q of foam) { q[0] += .25 * dt; c.globalAlpha = Math.min(1, q[2] * 2); c.beginPath(); c.arc(X(q[0] + push(q[0])), Y(F.h + lev(q[0])) + q[3] + q[1], q[3], 0, PI2); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = C.w1; drops = drops.filter(d => (d[1] += (d[3] -= 9.81 * dt) * dt) > 0); for (const d of drops) { d[0] += d[2] * dt; dot(d[0], F.h + d[1], d[4], C.w1); }
  // duck
  { const u = Math.max(15, .085 * s), a = Math.atan2(lev(DUCK + .05) - lev(DUCK - .05), .1); c.save(); c.translate(X(DUCK), Y(F.h + lev(DUCK))); c.rotate(-a); c.scale(u / 20, u / 20);
    c.fillStyle = '#ffce1f'; c.beginPath(); c.moveTo(-19, -9); c.quadraticCurveTo(-13, -7, -8, -8); c.lineTo(8, -7); c.quadraticCurveTo(17, -4, 13, 4); c.quadraticCurveTo(0, 9, -12, 4); c.quadraticCurveTo(-19, 0, -19, -9); c.fill(); c.beginPath(); c.arc(7, -15, 8.5, 0, PI2); c.fill();
    c.fillStyle = '#eda900'; c.beginPath(); c.moveTo(-10, -3); c.quadraticCurveTo(-1, -7, 5, -1); c.quadraticCurveTo(-3, 4, -10, -3); c.fill();
    c.fillStyle = '#e8491d'; c.beginPath(); c.moveTo(14.5, -17); c.lineTo(22, -13.5); c.lineTo(14, -11.5); c.fill(); c.fillStyle = '#0d2329'; c.beginPath(); c.arc(9.5, -17, 1.6, 0, PI2); c.fill(); c.restore(); }
  // wavelength bracket
  { const L = N.H.L, x1 = .32, y = F.h + .2, inn = x1 + L < right - .04, x2 = inn ? x1 + L : right; c.strokeStyle = C.soft; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x1), Y(y)); c.lineTo(X(x2), Y(y)); for (const x of inn ? [x1, x2] : [x1]) { c.moveTo(X(x), Y(y) - 5); c.lineTo(X(x), Y(y) + 5); } c.stroke();
    c.font = font(14, 600); c.fillStyle = C.ink; c.textAlign = 'center'; const m = X((x1 + x2) / 2), txt = `${L.toFixed(2)} m wave`, tw = c.measureText(txt).width; tw + 14 < X(x2) - X(x1) ? (c.fillStyle = C.wall, c.fillRect(m - tw / 2 - 6, Y(y) - 9, tw + 12, 18), c.fillStyle = C.ink, c.fillText(txt, m, Y(y) + 5)) : (c.textAlign = 'left', c.fillText(txt, X(x2) + 8, Y(y) + 5)); }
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
  const [c, w, h] = fit(cvL); if (!w) return;
  const len = F.TANKS[S.tank], D = front(), bw = S.back * IN, m = 6, s = (w - 2 * m) / len, X = x => m + (x + bw) * s, fl = h - 24, v = 150, y0 = fl - .37 * v, tall = .62, Y = z => y0 - z * v; K = { m, s, bw };
  c.lineCap = 'round'; c.lineJoin = 'round'; c.font = font(13);
  c.fillStyle = C.back; c.beginPath(); c.moveTo(X(-bw), fl); for (let x = bw; x > 0; x -= .03) c.lineTo(X(-x), Y(rear.at(x) * cap)); c.lineTo(X(0), Y(0)); c.lineTo(X(0), fl); c.fill();
  const gr = c.createLinearGradient(0, Y(.1), 0, fl); gr.addColorStop(0, C.w1); gr.addColorStop(1, C.w2); c.fillStyle = gr;
  const dx = Math.max(.012, 1.2 / s), pts = []; for (let x = 0; x < D; x += dx) pts.push([X(x), Y(tank.at(x) * cap)]); pts.push([X(D), Y(tank.at(D) * cap)]);
  c.beginPath(); c.moveTo(X(0), fl); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(X(D), fl); c.fill();
  c.fillStyle = C.metal; c.fillRect(m - 3, fl, w - 2 * m + 6, 4); c.fillRect(m - 3, fl - tall * v, 3, tall * v);
  endAt(c, X(D), fl, s, v * .8, tall / .8);
  { const n = Math.round((len / IN - 142) / 72) + 2; c.strokeStyle = C.metal; c.lineWidth = 1.5; c.fillStyle = C.soft; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < n; i++) { const a = len * i / n, z = X(a - bw); if (i) { c.globalAlpha = .5; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(z, fl); c.lineTo(z, fl - tall * v); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } c.fillText(i == 0 ? 'Paddle' : i == n - 1 ? 'End' : c.measureText('New section').width + 10 > len / n * s ? 'New' : 'New section', X(a - bw + len / n / 2), h - 9); } }
  c.strokeStyle = C.metal; c.lineWidth = 4; c.beginPath(); c.moveTo(X(0), fl - 2); c.lineTo(X(0) + Math.tan(th) * tall * v, fl - tall * v); c.stroke();
  { const x = X(DUCK), y = Y(tank.at(DUCK) * cap) - 4; c.fillStyle = '#ffce1f'; c.beginPath(); c.arc(x, y, 6, 0, PI2); c.fill(); c.beginPath(); c.arc(x + 4, y - 7, 4, 0, PI2); c.fill(); }
  { const x = X(S.probe * IN), t = `Probe, ${inch(S.probe)}`, half = c.measureText(t).width / 2 + 2; c.strokeStyle = C.crank; c.lineWidth = 3; c.beginPath(); c.moveTo(x, fl - 8); c.lineTo(x, 30); c.stroke(); c.fillStyle = C.crank; c.beginPath(); c.arc(x, 32, 9, 0, PI2); c.fill(); c.fillStyle = C.ink; c.font = font(14, 600); c.fillText(t, clamp(x, [half, w - half]), 10); }
  if (run0 > .1 && run0 < 2 * D && kr() + (run0 < D)) { const out = run0 < D, x = X(out ? run0 : 2 * D - run0), y = fl - tall * v - 3, a = out ? 1 : -1, t = out ? 'Waves' : 'Echo', tw = c.measureText(t).width; c.strokeStyle = c.fillStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(x - a * 22, y); c.lineTo(x, y); c.moveTo(x - a * 6, y - 5); c.lineTo(x, y); c.lineTo(x - a * 6, y + 5); c.stroke(); c.textAlign = out ? 'right' : 'left'; const tx = x - a * 27; if (tx - tw > 0 || !out) c.fillText(t, tx, y); }
  c.textBaseline = 'alphabetic';
}
const cvT = $('trace');
function drawTrace() {
  const [c, w, h] = fit(cvT); if (!w) return; const H = Math.min(N.h, N.H.Hb) * 500, big = trace.reduce((a, p) => Math.max(a, Math.abs(p[1])), 0) * 1000, R = [15, 30, 60, 90, 120, 180, 240].find(v => v > Math.max(H * 1.25, big)) || 300, l = 40, y = v => h / 2 - v / R * (h / 2 - 14), x = t => l + (w - l) * (1 - (Math.max(tank.t, SPAN) - t) / SPAN);
  c.font = font(13); c.textAlign = 'right'; c.textBaseline = 'middle';
  const px = S.probe * IN, hit = d => trace.find((p, i) => p[2] >= d && (i ? trace[i - 1][2] < d : p[0] < .2)), a = hit(px), e = kr() && hit(2 * front() - px), now = trace.at(-1);
  if (now && now[2] > px && (!kr() || now[2] < 2 * front() - px || e)) { const x0 = Math.max(l, a ? x(a[0]) : l), x1 = e ? x(e[0]) : x(now[0]); c.fillStyle = C.z0; c.globalAlpha = .55; c.fillRect(x0, 0, Math.max(0, x1 - x0), h); c.globalAlpha = 1; }
  for (const v of [R / 1.5, 0, -R / 1.5]) { c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(l, y(v)); c.lineTo(w, y(v)); c.stroke(); c.fillStyle = C.soft; c.fillText((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), l - 6, y(v)); }
  c.textAlign = 'left'; c.fillText('mm', 0, 8);
  c.strokeStyle = C.crank; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); for (const v of [H, -H]) { c.moveTo(l, y(v)); c.lineTo(w, y(v)); } c.stroke(); c.setLineDash([]);
  c.strokeStyle = C.w1; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); trace.forEach((p, i) => i ? c.lineTo(x(p[0]), y(p[1] * 1000)) : c.moveTo(x(p[0]), y(p[1] * 1000))); c.stroke();
  if (e) { const X = x(e[0]); c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 0); c.lineTo(X, h); c.stroke(); c.font = font(14, 600); c.fillStyle = C.ink; c.textAlign = X > w - 110 ? 'right' : 'left'; c.fillText('Main echo', X + (X > w - 110 ? -6 : 6), 10); }
  c.textBaseline = 'alphabetic';
}
/* the settings map */
const cvM = $('map'), grid = {}; let M;
function curves(rod) {
  if (grid[rod]) return grid[rod];
  const rs = Array.from({ length: 84 }, (_, i) => 1e-3 + i * .24), ths = rs.map(r => F.swing(r * IN, F.RODS[rod], 60));
  const inv = t => { for (let i = 1; i < rs.length; i++) if (ths[i] >= t) return rs[i - 1] + (rs[i] - rs[i - 1]) * (t - ths[i - 1]) / (ths[i] - ths[i - 1]); return 99; };
  const q = Array.from({ length: 61 }, (_, i) => RPM[0] + (RPM[1] - RPM[0]) * i / 60), H = q.map(v => F.hydro(freq(v), 40));
  const lim = p => q.map((v, i) => [v, inv(p * H[i].Hb / H[i].HT)]), hgt = a => q.map((v, i) => [v, inv(a / 1000 / H[i].HT)]);
  const tq = q.map((v, i) => [v, F.loads(12.5 * IN, F.RODS[rod], H[i], 90).T < F.Tmax ? 99 : F.root1(r => F.loads(r * IN, F.RODS[rod], H[i], 90).T - F.Tmax, 1, 12.5)]);
  return grid[rod] = { half: lim(.5), stop: lim(.75), brk: lim(1), tq, h: [25, 50, 75, 100, 125, 150].map(a => [a, hgt(a), lim(1)]) };
}
function drawMap() {
  const [c, w, h] = fit(cvM); if (!w) return; const G = curves(S.rod), l = 34, bt = 44, x = v => l + (w - l - 6) * (v - RPM[0]) / (RPM[1] - RPM[0]), y = r => 6 + (h - bt - 6) * (1 - (r - RAD[0]) / (RAD[1] - RAD[0])); M = { l, bt, w, h };
  const area = (col, a, b) => { c.fillStyle = col; c.beginPath(); a.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](x(p[0]), y(p[1]))); [...b].reverse().forEach(p => c.lineTo(x(p[0]), y(p[1]))); c.fill(); };
  const flat = r => G.half.map(p => [p[0], r]), path = (P, lo = RAD[0], hi = RAD[1]) => { c.beginPath(); let on = 0; for (const p of P) { if (p[1] < lo || p[1] > hi) { on = 0; continue; } c[on ? 'lineTo' : 'moveTo'](x(p[0]), y(p[1])); on = 1; } c.stroke(); };
  c.save(); c.beginPath(); c.rect(x(RPM[0]), y(12), x(RPM[1]) - x(RPM[0]), y(1) - y(12)); c.clip();
  area(C.z0, flat(0), G.half); area(C.z1, G.half, G.stop); area(C.z2, G.stop, G.brk); area(C.z3, G.brk, flat(120));
  c.strokeStyle = C.ink; c.globalAlpha = .45; c.lineWidth = 1; for (const [, P, b] of G.h) path(P.filter((p, i) => p[1] < b[i][1])); c.globalAlpha = 1;
  c.font = font(13, 600); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.ink;
  for (const [a, P, b] of G.h) { const i = P.findIndex(p => p[1] < (a == 150 ? 10.6 : 1.6 + (p[0] - 400) * .0185)); if (i < 0) continue; const t = P[i][1] / b[i][1]; c.strokeStyle = t < .5 ? C.z0 : t < .72 ? C.z1 : C.z2; c.lineWidth = 7; c.lineJoin = 'round'; const X = x(P[i][0]) + 6, Y = y(P[i][1]); c.strokeText(a + ' mm', X, Y); c.fillText(a + ' mm', X, Y); }
  c.strokeStyle = C.ink; c.lineWidth = 2; c.setLineDash([7, 5]); const pl = PLATE[S.rod]; c.beginPath(); c.moveTo(x(RPM[0]), y(pl)); c.lineTo(w, y(pl)); c.stroke(); c.setLineDash([2, 5]); c.lineCap = 'round'; path(G.tq); c.setLineDash([]); c.restore();
  c.fillStyle = C.ink; c.font = font(14, 600); c.textAlign = 'right'; c.fillText('Breaks', x(1735), y(4)); c.fillText('Motor torque limit', x(1735), y(G.tq.at(-1)[1]) + 15);
  c.textAlign = 'left'; c.fillText('Clean', x(425), y(1.7)); c.textAlign = 'right'; c.fillText(S.rod == 'new' ? 'Last plate hole' : 'Present radius', x(1735), y(pl) - 11);
  { const at = (P, v) => P.reduce((a, p) => Math.abs(p[0] - v) < Math.abs(a[0] - v) ? p : a)[1], mid = (A, B, v) => y((at(A, v) + at(B, v)) / 2); c.textAlign = 'center'; c.fillText('Steep', x(1010), mid(G.half, G.stop, 1010)); c.fillText('Stop', x(1010), mid(G.stop, G.brk, 1010)); }
  c.font = font(13); c.fillStyle = C.soft; c.textAlign = 'right'; for (const r of [1, 3, 5, 7, 9, 11]) c.fillText(r, l - 7, y(r)); c.textAlign = 'center'; for (const v of [400, 700, 1000, 1300, 1600]) c.fillText(v, x(v), h - bt + 13);
  c.fillText('Motor speed, rpm. Radius up the side, in.', l + (w - l) / 2, h - 9);
  c.strokeStyle = C.wall; c.lineWidth = 3; c.fillStyle = C.crank; c.beginPath(); c.arc(x(S.rpm), y(S.r), 10, 0, PI2); c.fill(); c.stroke(); c.textBaseline = 'alphabetic';
}
const spot = e => { const b = cvM.getBoundingClientRect(), { l, bt, w, h } = M; return { rpm: RPM[0] + (RPM[1] - RPM[0]) * (e.clientX - b.left - l) / (w - l - 6), r: Math.round((RAD[0] + (RAD[1] - RAD[0]) * (1 - (e.clientY - b.top - 6) / (h - bt - 6))) * 10) / 10 }; };
const near = e => { const b = cvM.getBoundingClientRect(), { l, bt, w, h } = M; return Math.hypot(e.clientX - b.left - l - (w - l - 6) * (S.rpm - RPM[0]) / (RPM[1] - RPM[0]), e.clientY - b.top - 6 - (h - bt - 6) * (1 - (S.r - RAD[0]) / (RAD[1] - RAD[0]))) < 32; };
let drag = false;
cvM.addEventListener('touchstart', e => { if (near(e.touches[0])) e.preventDefault(); }, { passive: false });   // the dot drags, the rest scrolls
cvM.addEventListener('pointerdown', e => { if (near(e) || e.pointerType == 'mouse') { drag = true; cvM.setPointerCapture?.(e.pointerId); if (e.pointerType == 'mouse') set(spot(e)); } });
cvM.addEventListener('pointermove', e => drag && set(spot(e)));
for (const n of ['pointerup', 'pointercancel']) cvM.addEventListener(n, () => drag = false);
cvM.addEventListener('click', e => set(spot(e)));

/* controls */
{ const groups = {}; for (const [k, v] of Object.entries(AB.LIST)) (groups[v.group] ||= []).push(`<option value="${k}">${v.name}</option>`);
  $('end').innerHTML = Object.entries(groups).map(([g, o]) => `<optgroup label="${g}">${o.join('')}</optgroup>`).join(''); }
$('end').onchange = e => { set({ end: e.target.value }); wake(); };
$('copy').onclick = async () => { const url = location.href.split('#')[0] + SH.write(S), b = $('copy');
  try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => b.textContent = 'Copy link to this setup', 2000); }
  catch { const i = $('link'); i.hidden = false; i.value = url; i.focus(); i.select(); } };
addEventListener('hashchange', () => { const s = linked(); if (s) { load(s); still0(); show(); wake(); } });
{ // measured runs, against the present arm at 8.63 in. Table 13 of last year's report and Table 21 of this term's.
  const D = F.TANKS.short - 53 * IN, W = F.hydro(720 / F.N / 60), up = k => mm(W.HT * F.swing(8.63 * IN, F.RODS.old) / Math.hypot(1 - k * Math.cos(2 * W.k * D), k * Math.sin(2 * W.k * D)));
  const RUNS = [[.5, 24.4, 4.56, '30 rpm at the crank', c => `Measured waves were less than half as high. These waves are longer than the tank, so an echo could be part of it.`],
    [720 / F.N / 60, 114.7, 0, '720 rpm at the motor', c => `This term's ruler test with the foam beach. The model gives ${c} mm alone, or ${up(.123)} mm with the foam’s echo bouncing off the paddle again. Part of that close match may be luck.`],
    [1, 135.9, 5.26, '60 rpm at the crank', c => `Within 7% in height and wavelength.`],
    [100 / 60, 188, 3.3, '100 rpm at the crank', c => `Waves this short should break near ${c} mm. The camera was filming over the foam, where water piles up, so the two may not be the same thing.`]];
  $('runs').innerHTML = RUNS.map(([f, m, L, t, say]) => { const H = F.hydro(f), v = H.HT * F.swing(8.63 * IN, F.RODS.old), b = v > H.Hb, q = mm(Math.min(v, H.Hb)); return `<div><h3>${t}</h3><div class="bar"><i style="width:${m / 188 * 52}%"></i><span>${Math.round(m)} mm measured</span></div><div class="bar"><i class="c" style="width:${q / 188 * 52}%"></i><span>${b ? 'breaks near ' : ''}${q} mm${b ? '' : ' calculated'}</span></div><p>${say(q)}${L ? ` Wavelength: ${L.toFixed(2)} ft measured, ${(H.L / .3048).toFixed(2)} ft in theory.` : ''}</p></div>`; }).join('');
}
$('presets').innerHTML = PRE.map((p, i) => `<button data-pre="${i}">${p[0]}</button>`).join('');
$('rpmS').oninput = e => set({ rpm: +e.target.value }, 'rpmS');
$('radS').oninput = e => set({ r: +e.target.value }, 'radS');
for (const [id, k, lim] of [['rpm', 'rpm', RPM], ['rad', 'r', RAD]]) { $(id).oninput = e => { const v = +e.target.value; if (e.target.value !== '' && v >= lim[0] && v <= lim[1]) set({ [k]: v }, id); }; $(id).onchange = e => set(e.target.value !== '' && isFinite(+e.target.value) ? { [k]: +e.target.value } : {}); }
document.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.rpm) set({ rpm: S.rpm + +d.rpm }); if (d.rad) set({ r: d.rad > 0 ? Math.floor(S.r * 2 + 1.001) / 2 : Math.ceil(S.r * 2 - 1.001) / 2 }); if (d.rod) set({ rod: d.rod }); if (d.tank) { set({ tank: d.tank }); wake(); }
  if (d.pre) { const p = PRE[d.pre]; set({ rpm: p[1], r: p[2], rod: p[3] }); } });
$('run').onclick = () => { set({ run: !S.run }); wake(); }; $('calm').onclick = () => { still0(); set({ run: true }); wake(); };
$('gapIn').oninput = e => { const v = +e.target.value; if (e.target.value !== '' && v >= GAP[0] && v <= GAP[1]) set({ back: v }, 'gapIn'); }; $('gapIn').onchange = () => set({});
{ let on = false; const at = e => { const b = cvL.getBoundingClientRect(); set({ probe: ((e.clientX - b.left - K.m) / K.s - K.bw) / IN }); if (calm && !S.run) drawLong(); };
  cvL.addEventListener('pointerdown', e => { on = true; cvL.setPointerCapture?.(e.pointerId); at(e); }); cvL.addEventListener('pointermove', e => on && at(e)); for (const n of ['pointerup', 'pointercancel']) cvL.addEventListener(n, () => on = false);
  cvL.addEventListener('keydown', e => { const d = { ArrowLeft: -6, ArrowRight: 6 }[e.key]; if (d) { e.preventDefault(); set({ probe: S.probe + d }); drawLong(); } }); }
$('slow').onclick = () => set({ slow: !S.slow });
cvS.addEventListener('click', e => { const b = cvS.getBoundingClientRect(), x = (e.clientX - b.left) / V.s - V.x0; if (x > .05 && x < front()) { tank.splash(x); for (let i = 0; i < 16; i++) drops.push([x, .01, (Math.random() - .5) * 1.1, .8 + Math.random() * 1.5, 1.5 + Math.random() * 2.5]); wake(); } });

/* loop */
let last = 0, owe = 0, still = calm ? 0 : 1e9;
function wake() { still = calm && !S.run ? tank.t + 6 : 1e9; }
function frame(t) {
  const dt = Math.min(.08, (t - last) / 1000 || 0); last = t;
  if (tank.t < still) { owe = Math.min(owe + dt, 5 * DT); while (owe >= DT) { step(S.slow ? DT / 4 : DT); owe -= DT; } drawScene(S.slow ? dt / 4 : dt); drawLong(); drawTrace(); }
  requestAnimationFrame(frame);
}
function repaint() { colours(); drawScene(0); drawLong(); drawTrace(); drawMap(); }
function start() {
  colours(); N = calc(S.rpm, S.r, S.rod); still0(); show(); repaint();
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', repaint);
  const ro = new ResizeObserver(repaint); for (const c of [cvS, cvL, cvT, cvM]) ro.observe(c);
  document.fonts?.ready.then(repaint); still0(); setTimeout(() => { if (calm) settle(); repaint(); requestAnimationFrame(frame); }, 30);   // open on still water, so the first waves and their echo can be seen
}
start();
}
