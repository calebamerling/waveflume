# Roadmap: Waveflume

## Overview

First put a working live tank on the web so the team can use it right away. Then add the 3D tank and the saved full simulations. Shared rooms come last, because they need a live service and everything else does not.

## Phases

- [ ] **Phase 1: Live Tank Online** - A public page with the live side view, all controls and shareable links
- [ ] **Phase 2: 3D Tank and Full Simulations** - The CAD flume, saved runs, labels and absorber comparison
- [ ] **Phase 3: Shared Rooms** - Everyone in a room sees and controls the same tank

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
**Plans**: TBD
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
**Plans**: TBD
**UI hint**: yes

### Phase 3: Shared Rooms
**Goal**: The team can open one tank together and try settings as a group
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: ROOM-01, ROOM-02, ROOM-03, ROOM-04, ROOM-05
**Success Criteria** (what must be TRUE):
  1. Two devices in the same room show the same settings, and a change on one reaches the other within about a second
  2. A late joiner sees the room's current settings
  3. The number of people in the room is shown
  4. With the room service unreachable, the app still works alone
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:** 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Live Tank Online | 0/TBD | Not started | - |
| 2. 3D Tank and Full Simulations | 0/TBD | Not started | - |
| 3. Shared Rooms | 0/TBD | Not started | - |
