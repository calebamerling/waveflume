/* Settings <-> the part of a link after the #. Bad or missing values are dropped, never trusted. */
(function (root) {
  const NUM = { rpm: [300, 1751], r: [1, 12], probe: [12, 330], back: [30, 65] };
  const WORD = { rod: ['new', 'old'], tank: ['short', 'long'], mode: ['live', 'full'] };
  function write(s) {
    const q = new URLSearchParams();
    for (const k of ['rpm', 'r', 'tank', 'end', 'rod', 'probe', 'back', 'mode', 'vs']) if (s[k] != null) q.set(k, k == 'r' ? +(+s.r).toFixed(2) : s[k]);
    return '#' + q;
  }
  function read(hash, absorbers) {
    const q = new URLSearchParams(String(hash).replace(/^#/, '')), s = {};
    for (const k in NUM) { const t = q.get(k), v = Number(t); if (t && Number.isFinite(v)) s[k] = Math.min(NUM[k][1], Math.max(NUM[k][0], v)); }
    for (const k in WORD) if (WORD[k].includes(q.get(k))) s[k] = q.get(k);
    for (const k of ['end', 'vs']) if (Object.prototype.hasOwnProperty.call(absorbers, q.get(k))) s[k] = q.get(k);
    return Object.keys(s).length ? s : null;
  }
  const api = { write, read };
  if (typeof module !== 'undefined') module.exports = api; else root.Share = api;
})(this);
