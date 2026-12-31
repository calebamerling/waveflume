# Phase 2, plan 1: what was built

**Requirements done:** VIEW-01 to VIEW-07.

| File | Job |
|---|---|
| `docs/tank3d.js` | The 3D tank, for live and saved water |
| `docs/runs.js` | Which full simulations exist, and reading them |
| `docs/data/waves/` | 24 files, one per tank and speed. Only the one in use downloads |
| `docs/crank-bar.html` | The seven-hole crank bar runs, on their own page because they used a different tank |

**Decisions**
- If 3D can't load, the page falls back to the 2D close-up. If a run can't load, it falls back to the live model and says so.
- Wave height in a full simulation is the height measured in the 30 ft runs, and the page says so in the 12 ft tank.

**Checked:** tests confirm every offered run is in its file, absorbers stand where they are drawn, and the crank angle matches the saved paddle motion within 0.02 rad. In a browser, every absorber was played in both tanks, live and full, with no page errors.
