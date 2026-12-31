# Roadmap: Waveflume

## Overview

First put a working live tank on the web so the team can use it right away. Then add the 3D tank and the saved full simulations. Everyone uses the app on their own, with links to pass setups around.

## Phases

- [x] **Phase 1: Live Tank Online** - A public page with the live side view, all controls and shareable links
- [x] **Phase 2: 3D Tank and Full Simulations** - The CAD flume, saved runs, labels and absorber comparison

## Phase Details

### Phase 1: Live Tank Online
**Goal**: A teammate can open a public link, change the motor speed and absorber, and watch the waves change live
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: SIM-01, SIM-02, SIM-03, SIM-04, CTRL-01, CTRL-02, CTRL-03, CTRL-04, CTRL-05, SHARE-01, SHARE-02
**Success Criteria** (what must be TRUE):
  1. Opening the public address on a phone or laptop shows moving water with no login
  2. Changing speed, absorber, crank radius or tank length visibly changes the waves and the numbers
  3. Automated tests show the ported model gives the same numbers as the original `model.js`
  4. A copied link opens the same settings on another device
  5. Settings that would break waves or overload the motor show a plain warning
**Plans**: 1 plan

Plans:
- [x] 01-01: Live tank, absorber menu and links
**UI hint**: yes

### Phase 2: 3D Tank and Full Simulations
**Goal**: The team can watch the flume in 3D and play the full water simulations, always knowing which kind of result they are seeing
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: VIEW-01, VIEW-02, VIEW-03, VIEW-04, VIEW-05, VIEW-06, VIEW-07
**Success Criteria** (what must be TRUE):
  1. The 3D flume turns and zooms, with the chosen absorber in place and the water moving
  2. At a saved speed and crank radius, the full simulation plays with the absorber moving
  3. Every screen says live model, full simulation or estimate, and playback is never offered for settings that were not run
  4. Two absorbers can be compared at the same speed
  5. Only the selected run downloads, not the whole set
**Plans**: 2 plans

Plans:
- [x] 02-01: 3D tank, full simulations, labels and comparison
- [x] 02-02: Simpler screen
**UI hint**: yes

## Progress

**Execution Order:** 1 → 2

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Live Tank Online | 1/1 | Complete | 2026-12-31 |
| 2. 3D Tank and Full Simulations | 2/2 | Complete | 2026-12-31 |
