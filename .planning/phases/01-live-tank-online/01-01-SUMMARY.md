# Phase 1, plan 1: what was built

**Requirements done:** SIM-01 to SIM-04, CTRL-01 to CTRL-05, SHARE-02.
**Waiting:** SHARE-01. The site publishes itself once GitHub Pages is switched on.

| File | Job |
|---|---|
| `docs/model.js` | The physics. Byte for byte the original, and a test checks its fingerprint |
| `docs/absorbers.js` | Each absorber's name, drawing and reflection by speed |
| `docs/share.js` | Settings to link and back |
| `docs/app.js` | Controls, drawing and the time loop |

**Decisions**
- Reflection comes from the full simulation's table, read in a straight line between saved speeds. Outside them the nearest value is used and called an estimate.
- Reflection is capped at 0.95.
- Speeds start at 300 rpm, not 400, so every saved speed can be reached.
- Absorbers that were only simulated in the 12 ft tank can't be picked in the 30 ft one.
- The page opens on the flume as it stands today: 12 ft, present foam, 720 rpm, 8.63 in.

**Checked in a browser:** 1280 px and iPhone 13 sizes, every absorber, a shared link on a second device, no page errors, no sideways scrolling.
