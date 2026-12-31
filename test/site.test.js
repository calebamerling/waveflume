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
  for (const id in A.LIST) for (const t of ['short', 'long']) for (let r = 400; r <= 1751; r++) { const e = A.reflect(id, t, r); if (e) assert.ok(e.k >= 0 && e.k <= .95); }
});
test('a link brings back the same settings', () => {
  const s = { rpm: 653, r: 7.5, tank: 'long', end: 'beach60', rod: 'new', probe: 90, back: 53 };
  assert.deepEqual(S.read(S.write(s), A.LIST), s);
});
test('a broken link is cleaned up', () => {
  assert.equal(S.read('', A.LIST), null);
  assert.equal(S.read('#rpm=abc&end=constructor&tank=huge', A.LIST), null);
  assert.deepEqual(S.read('#rpm=99999&end=<b>', A.LIST), { rpm: 1751 });
});
