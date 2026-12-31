/* What each absorber sends back: reflected wave height / incoming height.
   Values come from the full water simulations, at eight motor speeds with the 8.635 in crank.
   k12 and k30 are the 12 ft and 30 ft tanks. null means it was never simulated. */
(function (root) {
  const RPM = [300, 400, 500, 590, 650, 720, 785, 850];
  const CAP = .95;   // the simulations read 0.93 to 1.06 for a bare wall; nothing can send back more than arrives
  const LIST = {
    present: { name: 'Foam beach, as it is now', group: 'In the lab now', draw: 'foam',
      k12: [.77, .57, .33, .16, .14, .12, .11, .09], k30: [.68, .49, .33, .17, .14, .12, .10, .07],
      note: 'The team’s ruler test at 720 rpm also gave 0.12.' },
    built: { name: 'Spring and damper paddle, as built', group: 'In the lab now', draw: 'paddle', at: 22.3,
      k12: [.37, .14, .40, .54, .60, .65, .72, .77], k30: [.32, .11, .39, .54, .64, .69, .76, .76],
      note: 'The team’s ruler test at 720 rpm gave 0.46. Two fixed rulers can only read low, so the simulated value is used.' },
    wall: { name: 'Bare end wall', group: 'In the lab now', draw: 'wall',
      k12: [1, 1.05, .98, .93, 1.01, 1, 1.02, 1.06], k30: [.94, .88, .99, 1.04, 1.01, 1.01, 1, .97],
      note: 'No absorber at all. Capped at 0.95.' },
    lowered: { name: 'Foam beach, lowered 2 in', group: 'Ideas, not built', draw: 'foamLow',
      k12: [null, null, .31, .13, .09, .08, .07, .06], k30: null, note: 'The free change to try first.' },
    beach60: { name: '60 in foam beach', group: 'Ideas, not built', draw: 'beach',
      k12: [.55, .33, .14, .03, .02, .03, .03, .03], k30: [.51, .32, .14, .03, .04, .04, .03, .02],
      note: 'In a real tank, plan on up to about 0.13 from 590 to 850 rpm.' },
    lite: { name: 'New light paddle', group: 'Ideas, not built', draw: 'paddle', at: 13.25,
      k12: [.70, .55, .32, .18, .08, .02, .15, .22], k30: null, note: 'Plan on up to about 0.30 near 850 rpm.' },
    own: { name: 'Your paddle, moved to 15 in from the wall', group: 'Ideas, not built', draw: 'paddle', at: 15,
      k12: [.60, .29, .18, .09, .11, .05, .11, .15], k30: null, note: 'Assumes its springs are reset for each speed.' },
    soft: { name: 'Your paddle, softer spring and light damper', group: 'Ideas, not built', draw: 'paddle', at: 22.3,
      k12: [.38, .08, .28, .30, .30, .27, .44, .68], k30: null, note: 'One 2.5 lb/in spring held at both ends.' },
    springs: { name: 'Two-spring paddle', group: 'Ideas, not built', draw: 'paddle', at: 22.3,
      k12: [.34, .35, .54, .52, .48, .40, .73, .80], k30: [.31, .27, .48, .55, .53, .43, .75, .71],
      note: 'It hits its travel stops near 650 to 785 rpm, so those values are rough.' },
    combo: { name: 'Two-spring paddle plus foam', group: 'Ideas, not built', draw: 'combo', at: 22.3,
      k12: [.23, .44, .61, .52, .47, .37, .24, .30], k30: [.23, .40, .52, .52, .47, .37, .21, .28], note: 'Foam fills the space behind the paddle.' },
    none: { name: 'Perfect absorber', group: 'For comparison', draw: 'none', ideal: true,
      note: 'Nothing comes back. Shows the generator’s waves alone.' }
  };
  /* -> { k, kind }, or null if this absorber was never simulated in this tank.
     kind: 'run' = a simulated speed, 'between' = read between two of them, 'estimate' = outside them, 'ideal' */
  function reflect(id, tank, rpm) {
    const a = LIST[id]; if (!a) return null;
    if (a.ideal) return { k: 0, kind: 'ideal' };
    const t = a[tank == 'long' ? 'k30' : 'k12']; if (!t) return null;
    const p = RPM.map((x, i) => [x, t[i]]).filter(q => q[1] != null), end = p[p.length - 1], out = (k, kind) => ({ k: Math.min(CAP, k), kind });
    const hit = p.find(q => q[0] == rpm); if (hit) return out(hit[1], 'run');
    if (rpm < p[0][0]) return out(p[0][1], 'estimate');
    if (rpm > end[0]) return out(end[1], 'estimate');
    const i = p.findIndex(q => q[0] > rpm), [x0, y0] = p[i - 1], [x1, y1] = p[i];
    return out(y0 + (y1 - y0) * (rpm - x0) / (x1 - x0), 'between');
  }
  const api = { RPM, CAP, LIST, reflect };
  if (typeof module !== 'undefined') module.exports = api; else root.Absorbers = api;
})(this);
