const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { createHash } = require('crypto');
const site = f => path.join(__dirname, '..', 'docs', f);
const F = require(site('model.js')), A = require(site('absorbers.js')), S = require(site('share.js'));

test('the physics file is byte for byte the original simulator model', () => {
  assert.equal(createHash('sha256').update(fs.readFileSync(site('model.js'))).digest('hex'), '892650ae769db6e943b53c7d67c0c57aa7279b34ad3e789ebf45a0f4b30dec83');
});
test('the model gives the published 720 rpm result', () => {
  const H = F.hydro(720 / F.N / 60), mm = 1000 * H.HT * F.swing(8.63 * F.inch, F.RODS.old);
  assert.ok(Math.abs(H.f - .917) < .001); assert.ok(mm > 105 && mm < 130, `got ${mm} mm; the team measured 115`);
});
test('reflection is exact at simulated speeds, in between otherwise, and marked beyond them', () => {
  assert.deepEqual(A.reflect('present', 'short', 720), { k: .12, kind: 'run' });
  const m = A.reflect('built', 'short', 685); assert.equal(m.kind, 'between'); assert.ok(m.k > .60 && m.k < .65);
  assert.deepEqual(A.reflect('present', 'short', 1200), { k: .09, kind: 'estimate' });
  assert.deepEqual(A.reflect('lowered', 'short', 450), { k: .31, kind: 'estimate' });
});
test('an absorber never simulated in the 30 ft tank is refused there', () => {
  for (const id of ['lowered', 'lite', 'own', 'soft']) { assert.equal(A.reflect(id, 'long', 720), null); assert.ok(A.reflect(id, 'short', 720)); }
});
test('reflection always stays between 0 and 0.95', () => {
  for (const id in A.LIST) for (const t of ['short', 'long']) for (let r = 300; r <= 1751; r++) { const e = A.reflect(id, t, r); if (e) assert.ok(e.k >= 0 && e.k <= .95); }
});
test('a link brings back the same settings', () => {
  const s = { rpm: 653, r: 7.5, tank: 'long', end: 'beach60', rod: 'new', probe: 90, back: 53 };
  assert.deepEqual(S.read(S.write(s), A.LIST), s);
  const full = { ...s, mode: 'full', vs: 'wall' }; assert.deepEqual(S.read(S.write(full), A.LIST), full);
});
test('a broken link is cleaned up', () => {
  assert.equal(S.read('', A.LIST), null);
  assert.equal(S.read('#rpm=abc&end=constructor&tank=huge', A.LIST), null);
  assert.deepEqual(S.read('#rpm=99999&end=<b>', A.LIST), { rpm: 1751 });
});

const R = require(site('runs.js')), read = f => JSON.parse(fs.readFileSync(site('data/waves/' + f), 'utf8'));
const now = { rpm: 720, r: 8.63, rod: 'old', back: 53, tank: 'short', end: 'present' };
test('a full simulation is offered only for settings that were run', () => {
  assert.ok(R.match(now));
  for (const o of [{ rpm: 721 }, { r: 8.5 }, { rod: 'new' }, { back: 50 }, { end: 'none' }, { tank: 'long', end: 'lite' }, { end: 'lowered', rpm: 400 }]) assert.ok(!R.match({ ...now, ...o }), JSON.stringify(o));
});
test('the nearest full simulation always exists', () => {
  for (const end in A.LIST) for (const tank of ['short', 'long']) for (let rpm = 300; rpm <= 1751; rpm += 37) { const n = R.nearest({ ...now, end, tank, rpm }); assert.ok(R.match(n), JSON.stringify(n)); }
});
test('every offered run is in its file, and its absorber stands where the app draws it', () => {
  const files = new Map();
  for (const end in A.LIST) for (const tank of ['short', 'long']) for (const rpm of R.SPEEDS) {
    if (!R.has(end, tank, rpm)) continue;
    const f = R.file(end, tank, rpm); if (!files.has(f)) files.set(f, read(f));
    const d = files.get(f)[R.NAME[end] || end], p = A.place(end, tank); assert.ok(d, `${end} ${f}`);
    assert.ok(Math.abs(d.L - p.L) < .001); assert.ok(Math.abs((d.ax ?? 0) - (p.ax ?? 0)) < .001, end);
    assert.equal(d.foam.length, p.foam.length); d.foam.flat().forEach((q, i) => p.foam.flat()[i].forEach((v, j) => assert.ok(Math.abs(v - q[j]) < .002, `${end} ${tank} foam`)));
  }
});
test('the crank angle used in playback matches the saved paddle motion', () => {
  for (const [f, rpm] of [['12ft-720rpm.json', 720], ['30ft-400rpm.json', 400], ['12ft-850rpm.json', 850]]) {
    const d = read(f).wall; let worst = 0; for (let t = 0; t < 20; t += .1) worst = Math.max(worst, Math.abs(R.angle(d, d.g, t) - F.paddle(8.635 * F.inch, R.crank(rpm, t), F.RODS.old)));
    assert.ok(worst < .02, `${f}: off by ${worst} rad`);
  }
});
test('water levels are read back in metres', () => {
  const d = R.unpack(read('12ft-720rpm.json').present); let top = 0; for (let t = 5; t < 20; t += .1) top = Math.max(top, Math.abs(R.level(d, 2.2, t)));
  assert.ok(top > .03 && top < .13, `${top}`); assert.equal(Math.round(R.level(d, 2, 0) * 100), 0);
});
