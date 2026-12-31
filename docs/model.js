/* UNF wave flume: the same model as wave-flume-crank/crank_model.py, in JavaScript.
   SI units inside. Works in the page (window.Flume) and in Node (require). */
(function (root) {
  const inch = 0.0254, rho = 1000, g = 9.81;
  const h = 18.5 * inch;      // water depth, measured
  const z0 = 1.5 * inch;      // hinge above the floor, measured
  const b = 20 * inch;        // paddle width, measured
  const Lp = 50 * inch;       // hinge to rod pin, measured
  const dx = 37 * inch;       // crank axis to hinge, across, measured
  const dy = 51 * inch;       // crank axis to hinge, up, measured
  const N = 13.08;            // gear ratio
  const RODS = { new: Math.hypot(dx, dy - Lp), old: 41 * inch };
  const Jp = 13.895, mr = 5.756, JG0 = 0.603;   // paddle inertia, present arm mass and inertia
  const Kgrav = g * (4.35 * 0.5715 + 3.25 * 0.5715 + 9.425 / 1.2 + 0.70 * 1.27);
  const Tmax = 746 / (1751 * 2 * Math.PI / 60) * N * 0.95;   // 1 hp motor at the crank, 5% gearbox loss

  function root1(fn, a, c) {              // bisection
    let fa = fn(a);
    for (let i = 0; i < 80; i++) { const m = (a + c) / 2, v = fn(m); if ((v > 0) === (fa > 0)) { a = m; fa = v; } else c = m; }
    return (a + c) / 2;
  }
  const wavenum = f => { const w2 = (2 * Math.PI * f) ** 2; return root1(k => w2 - g * k * Math.tanh(k * h), 1e-6, 1e3); };

  /* Waves made by a flap hinged at z0, linear theory. modes > 0 also gives the water carried with the paddle. */
  function hydro(f, modes = 0) {
    const w = 2 * Math.PI * f, k = wavenum(f), c = Math.cosh, s = Math.sinh;
    const I0 = (h - z0) * s(k * h) / k - (c(k * h) - c(k * z0)) / (k * k);
    const N0 = h / 2 + s(2 * k * h) / (4 * k);
    const HT = 2 * (w * w / g) * I0 * c(k * h) / (k * N0);   // wave height per radian of paddle swing
    const L = 2 * Math.PI / k;
    let Ia = 0;
    for (let n = 1; n <= modes; n++) {
      const q = root1(q => w * w + g * q * Math.tan(q * h), (n - .5) * Math.PI / h + 1e-7, n * Math.PI / h - 1e-9);
      const In = (h - z0) * Math.sin(q * h) / q + (Math.cos(q * h) - Math.cos(q * z0)) / (q * q);
      Ia += rho * In * In / (q * (h / 2 + Math.sin(2 * q * h) / (4 * q))) * b;
    }
    return { f, w, k, L, HT, HS: HT / (2 * (h - z0)), B: rho * w * I0 * I0 / (k * N0) * b, Ia, Hb: 0.142 * L * Math.tanh(k * h) };
  }

  /* Paddle angle for a crank angle, from the full linkage. + leans away from the crank. */
  function paddle(r, phi, L) {
    const ex = r * Math.cos(phi) - dx, ey = dy + r * Math.sin(phi), d = Math.hypot(ex, ey);
    return Math.atan2(ex, ey) + Math.acos((Lp * Lp + d * d - L * L) / (2 * Lp * d));
  }
  function swing(r, L, n = 180) {         // size of the main (once per turn) part of the swing, radians
    let a = 0, c = 0;
    for (let i = 0; i < n; i++) { const p = 2 * Math.PI * i / n, t = paddle(r, p, L); a += t * Math.cos(p); c += t * Math.sin(p); }
    return 2 * Math.hypot(a, c) / n;
  }

  const D1 = [4 / 5, -1 / 5, 4 / 105, -1 / 280], D2 = [8 / 5, -1 / 5, 8 / 315, -1 / 560];
  /* Crank torque and pin force over one turn at steady speed. H needs its modes. */
  function loads(r, L, H, n = 360) {
    const w = H.w, dp = 2 * Math.PI / n, a = w / dp, at = (x, i) => x[(i + n) % n];
    const d1 = (x, i) => D1.reduce((s, c, j) => s + c * (at(x, i + j + 1) - at(x, i - j - 1)), 0) * a;
    const d2 = (x, i) => (D2.reduce((s, c, j) => s + c * (at(x, i + j + 1) + at(x, i - j - 1)), 0) - 205 / 72 * x[i]) * a * a;
    const th = [], bet = [], Gx = [], Gy = [], P = [];
    for (let i = 0; i < n; i++) {
      const p = i * dp, t = paddle(r, p, L), Bx = r * Math.cos(p), By = dy + r * Math.sin(p), Cx = dx + Lp * Math.sin(t), Cy = Lp * Math.cos(t);
      th.push(t); bet.push(Math.atan2(Cy - By, Cx - Bx)); Gx.push((Bx + Cx) / 2); Gy.push((By + Cy) / 2); P.push([(Cx - Bx) / 2, (Cy - By) / 2]);
    }
    const JG = JG0 * (L / RODS.old) ** 2;
    let T = 0, T2 = 0, F = 0;
    for (let i = 0; i < n; i++) {
      const [p, q] = P[i], ax = mr * d2(Gx, i), ay = mr * (d2(Gy, i) + g), tdd = d2(th, i);
      const Mh = -2 * H.Ia * tdd - 2 * H.B * d1(th, i) + Kgrav * Math.sin(th[i]);      // water on both sides
      const a1 = -2 * q, b1 = 2 * p, c1 = JG * d2(bet, i) - q * ax + p * ay;
      const a2 = -Lp * Math.cos(th[i]), b2 = Lp * Math.sin(th[i]), c2 = Jp * tdd - Mh, det = a1 * b2 - a2 * b1;
      const Cx = (c1 * b2 - c2 * b1) / det, Cy = (a1 * c2 - a2 * c1) / det, Bx = ax - Cx, By = ay - Cy, ph = i * dp;
      const t = -(r * Math.sin(ph) * Bx - r * Math.cos(ph) * By);
      T = Math.max(T, Math.abs(t)); T2 += t * t; F = Math.max(F, Math.hypot(Bx, By));
    }
    return { T, Trms: Math.sqrt(T2 / n), F };
  }

  /* How fast wave energy, and so the front of a wave train or an echo, travels along the tank. */
  const speed = k => { const w = Math.sqrt(g * k * Math.tanh(k * h)); return w / k / 2 * (1 + 2 * k * h / Math.sinh(Math.min(500, 2 * k * h))); };
  /* Share of height lost per metre to friction on smooth walls and floor (Hunt 1952, laminar, clean water at 20 C). */
  const W = 22 * inch, visc = 1e-6;
  const loss = k => { const x = Math.min(500, 2 * k * h), s = Math.sinh(x); return 2 * k / W * Math.sqrt(visc / (2 * Math.sqrt(g * k * Math.tanh(k * h)))) * (k * W + s) / (x + s); };

  /* The two tanks. Water length 142 in is from last year's report, and each center section adds 72 in. */
  const TANKS = { short: 142 * inch, long: (142 + 3 * 72) * inch };
  const gallons = len => len * W * h / 0.003785411784;
  /* What the length changes for a wave of frequency f read x metres from the paddle, with D metres from paddle to end wall
     and an end that sends back the share kr of the height. */
  function echo(f, D, x, kr = 0) {
    const k = wavenum(f), c = speed(k), n = D * k / Math.PI;               // n: half waves that fit. Whole numbers are resonances.
    const p = 2 * k * (D - x), q = 2 * k * D, near = Math.max(1, Math.round(n));
    const settled = Math.hypot(1 + kr * Math.cos(p), kr * Math.sin(p)) / Math.hypot(1 - kr * Math.cos(q), kr * Math.sin(q));
    const kn = near * Math.PI / D, res = Math.sqrt(g * kn * Math.tanh(kn * h)) / (2 * Math.PI);
    return { c, arrive: x / c, back: (2 * D - x) / c, waves: Math.max(0, 2 * (D - x) / c * f), n, res, gap: c / (2 * D), loss: 1 - Math.exp(-loss(k) * D), settled };
  }

  /* The water itself: linear waves between the paddle and the far end, stepped in time, driven by the paddle's real motion.
     Cosine modes along the tank with exact dispersion. Each mode is a pair of waves, one running each way, so the tank is
     also a loop of length 2D that waves run round one way: out along the tank for 0..D, back for D..2D, then off the paddle again.
     A wave that turns at the end keeps the share `kr` of its height. In the sums the fading is spread over the whole way back,
     because a sudden cut would itself make waves, and `fac` puts the fading back at the end wall where it belongs.
     With no echo the loop is made longer than the tank, so nothing gets round. Friction takes a little from every mode. */
  class Tank {
    constructor(len = 9, kr = 0, f = 1) {
      const D = kr ? len : Math.max(len, 8), n = Math.max(24, Math.round(D * 90 / Math.PI)), m = 2 * Math.round(len / .034), v = Math.round(D / .034);
      Object.assign(this, { D, len, n, m, v, t: 0, ds: len / m, dv: D / v });
      const F64 = c => new Float64Array(c), F32 = c => new Float32Array(c);
      this.e = F64(n); this.q = F64(n);                         // level, and level a quarter turn later
      this.w = F64(n); this.k = F64(n); this.J = F64(n); this.rub = F64(n);
      this.C = F32(n * m); this.S = F32(n * m); this.vc = F32(n * v); this.vs = F32(n * v);
      this.U = F64(m); this.V = F64(m); this.fac = F64(m); this.level = F64(m); this.R = F64(v); this.I = F64(v);
      for (let i = 0; i < n; i++) {
        const k = this.k[i] = i * Math.PI / D;
        for (let j = 0; j < m; j++) { const x = k * (j + .5) * this.ds; this.C[i * m + j] = Math.cos(x); this.S[i * m + j] = Math.sin(x); }
        for (let j = 0; j < v; j++) { const x = k * (D + (j + .5) * this.dv); this.vc[i * v + j] = Math.cos(x); this.vs[i * v + j] = Math.sin(x); }
        if (!i) { this.J[0] = (h - z0) ** 2 / (2 * D); continue; }      // water the paddle pushes aside lifts the whole tank a little
        this.w[i] = Math.sqrt(g * k * Math.tanh(k * h)); this.rub[i] = loss(k) * speed(k);
        // integral of (z - z0) cosh(kz) / cosh(kh) from the hinge to the surface
        this.J[i] = 2 / D * ((h - z0) * Math.tanh(k * h) / k - (1 - Math.cosh(k * z0) / Math.cosh(k * h)) / (k * k));
      }
      this.end(kr, f);
    }
    end(kr, f) {                           // waves of frequency f keep the share kr at the end
      const { D, m, ds } = this, a = -Math.log(Math.max(.01, kr)); this.soak = 2 * a * speed(wavenum(f)) / D;
      for (let j = 0; j < m; j++) { const y = 1 - (j + .5) * ds / D; this.fac[j] = Math.exp(-a * (1 - y + Math.sin(2 * Math.PI * y) / (2 * Math.PI))); }
    }
    turn(dt) {
      const { n, e, q, w, rub } = this;
      for (let i = 1; i < n; i++) { const c = Math.cos(w[i] * dt), s = Math.sin(w[i] * dt), a = e[i], b = q[i], r = Math.exp(-rub[i] * dt); e[i] = (a * c + b * s) * r; q[i] = (b * c - a * s) * r; }
    }
    step(dt, dTheta) {
      this.turn(dt / 2);
      for (let i = 0; i < this.n; i++) this.e[i] += this.J[i] * dTheta;
      this.turn(dt / 2); this.fade(dt); this.sum(); this.t += dt;
    }
    fade(dt) {
      const { n, v, e, q, vc, vs, R, I, soak, D, dv } = this; R.fill(0); I.fill(0);
      for (let i = 0; i < n; i++) { const a = e[i] / 2, b = q[i] / 2, o = i * v; for (let j = 0; j < v; j++) { const c = vc[o + j], s = vs[o + j]; R[j] += a * c - b * s; I[j] += a * s + b * c; } }
      for (let j = 0; j < v; j++) { const s = 1 - Math.exp(-soak * Math.sin(Math.PI * (j + .5) / v) ** 2 * dt); R[j] *= s; I[j] *= s; }
      const u = dv / D;
      for (let i = 0; i < n; i++) { let a = 0, b = 0; const o = i * v; for (let j = 0; j < v; j++) { const c = vc[o + j], s = vs[o + j]; a += R[j] * c + I[j] * s; b += I[j] * c - R[j] * s; } e[i] -= u * a; q[i] -= u * b; }
      q[0] = 0;
    }
    sum() {
      const { n, m, C, S, e, q, U, V, fac, level } = this; U.fill(0); V.fill(0);
      for (let i = 0; i < n; i++) { const a = e[i], b = q[i], o = i * m; for (let j = 0; j < m; j++) { U[j] += a * C[o + j]; V[j] += b * S[o + j]; } }
      for (let j = 0; j < m; j++) level[j] = (U[j] - V[j] + fac[j] * (U[j] + V[j])) / 2;
    }
    scale(s) { for (let i = 1; i < this.n; i++) { this.e[i] *= s; this.q[i] *= s; } }
    peak(from = .5) { let a = 0; for (let j = Math.floor(from / this.ds); j < this.m; j++) a = Math.max(a, Math.abs(this.level[j])); return a; }
    splash(x, size = .05, wide = .07) {   // a drop hitting the water at x
      for (let i = 1; i < this.n; i++) { const k = this.k[i]; this.e[i] -= 2 / this.D * size * wide * Math.sqrt(2 * Math.PI) * Math.cos(k * x) * Math.exp(-((k * wide) ** 2) / 2) * (1 - Math.exp(-((k * wide) ** 2))) * 2; }
    }
    at(x) { const j = Math.max(0, Math.min(this.m - 1.001, x / this.ds - .5)), a = Math.floor(j); return this.level[a] + (this.level[a + 1] - this.level[a]) * (j - a); }
  }

  const api = { inch, g, h, z0, Lp, dx, dy, N, RODS, Tmax, TANKS, gallons, wavenum, speed, loss, echo, hydro, paddle, swing, loads, Tank, root1 };
  if (typeof module !== 'undefined') module.exports = api; else root.Flume = api;
})(this);
