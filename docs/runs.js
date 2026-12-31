/* The saved full water simulations: which settings have one, loading it, and reading the water out of it. */
(function (root) {
  const SPEEDS = [300, 400, 500, 590, 650, 720, 785, 850], CRANK = 8.635, BACK = 53, UNIT = .003;   // levels are saved in steps of 3 mm
  const NAME = { lowered: 'present2dn' }, MADE = new Set(['dip16', 'spr16', 'dip10', 'spr10', 'dmp', 'soft', 'own', 'lite']), FT12 = new Set([...MADE, 'lowered']);
  const HEIGHT = [36, 46, 52, 80, 98, 110, 120, 136];       // mm, waves the generator makes in the 30 ft runs
  const has = (id, tank, rpm) => id != 'none' && SPEEDS.includes(rpm) && !(tank == 'long' && FT12.has(id)) && !(id == 'lowered' && rpm < 500);
  /* A run is offered only for the settings it was made with. */
  const match = s => s.rod == 'old' && Math.abs(s.r - CRANK) <= .02 && s.back == BACK && has(s.end, s.tank, s.rpm);
  function nearest(s) {
    const end = s.end == 'none' ? 'present' : s.end, tank = FT12.has(end) ? 'short' : s.tank;
    const rpm = SPEEDS.filter(v => has(end, tank, v)).reduce((a, v) => Math.abs(v - s.rpm) < Math.abs(a - s.rpm) ? v : a);
    return { rpm, r: 8.63, rod: 'old', back: BACK, end, tank };
  }
  const file = (id, tank, rpm) => `${MADE.has(id) ? 'made-' : ''}${tank == 'long' ? '30ft' : '12ft'}-${rpm}rpm.json`;
  function unpack(d) { const b = atob(d.e), e = new Int8Array(b.length); for (let i = 0; i < b.length; i++) e[i] = b.charCodeAt(i); return { ...d, e }; }
  const kept = new Map();
  /* One file holds every absorber at one speed and tank, so only that file is fetched. The last four stay in memory. */
  async function load(id, tank, rpm, base = 'data/waves/') {
    const f = file(id, tank, rpm);
    if (!kept.has(f)) { kept.set(f, fetch(base + f).then(q => { if (!q.ok) throw new Error(f); return q.json(); })); kept.get(f).catch(() => kept.delete(f)); if (kept.size > 4) kept.delete(kept.keys().next().value); }
    const all = await kept.get(f), key = NAME[id] || id;
    if (!all[key]) throw new Error(`${key} is not in ${f}`);
    if (typeof all[key].e == 'string') all[key] = unpack(all[key]);
    return all[key];
  }
  const end = d => (d.n - 1) / d.fps;
  const mix = (d, t) => { const q = Math.max(0, Math.min(d.n - 1, t * d.fps)), i = Math.min(d.n - 2, Math.floor(q)); return [i, q - i]; };
  /* Water level above still, metres, x metres from the back wall */
  function level(d, x, t) {
    const [i, m] = mix(d, t), p = Math.max(0, Math.min(d.nx - 1, (x - d.x0) / d.dx)), j = Math.min(d.nx - 2, Math.floor(p)), f = p - j, e = d.e, a = i * d.nx + j, b = a + d.nx;
    return ((e[a] * (1 - f) + e[a + 1] * f) * (1 - m) + (e[b] * (1 - f) + e[b + 1] * f) * m) * UNIT;
  }
  const angle = (d, list, t) => { const [i, m] = mix(d, t); return list[i] * (1 - m) + list[i + 1] * m; };
  /* Crank angle: the motor takes 2 s to reach speed */
  const crank = (rpm, t) => { const w = 2 * Math.PI * rpm / 784.8; return t < 2 ? w * t * t / 4 : w * (t - 1); };
  const api = { SPEEDS, NAME, HEIGHT, UNIT, has, match, nearest, file, unpack, load, end, level, angle, crank };
  if (typeof module !== 'undefined') module.exports = api; else root.Runs = api;
})(this);
