# Requirements: Waveflume

**Defined:** 2026-12-31
**Core Value:** A teammate opens a link, changes the motor speed or absorber, and immediately sees the waves that setup makes, with an honest label saying how that result was calculated.

## v1 Requirements

### Live Simulation

- [ ] **SIM-01**: User sees the water, paddle and crank move in real time in a side view
- [ ] **SIM-02**: Results match the original live simulator for the same settings and reflection value
- [ ] **SIM-03**: User sees wave height, frequency, wavelength, share of breaking height and crank torque for the current settings
- [ ] **SIM-04**: User is warned when waves would break, torque is too high, or the crank radius can't be set on the real plate

### Controls

- [ ] **CTRL-01**: User can set any motor speed from 400 to 1751 rpm with a slider or by typing
- [ ] **CTRL-02**: User can choose the absorber from a menu, and the reflection used depends on both absorber and speed
- [ ] **CTRL-03**: User can set the crank radius and switch between the 12 ft and 30 ft tanks
- [ ] **CTRL-04**: User can start, stop, slow down and restart from still water
- [ ] **CTRL-05**: User can do all of this on a phone

### Sharing

- [ ] **SHARE-01**: Anyone can open the app at a public web address without logging in
- [ ] **SHARE-02**: User can copy a link that opens the same settings for someone else

### 3D Tank and Saved Runs

- [ ] **VIEW-01**: User can turn and zoom a 3D model of the flume, built from the CAD, with the water moving in it
- [ ] **VIEW-02**: User sees the chosen absorber in the 3D tank
- [ ] **VIEW-03**: User can play the full simulation when the settings match a saved run, including the absorber's own movement
- [ ] **VIEW-04**: User can jump to the nearest saved run when the current settings don't match one
- [ ] **VIEW-05**: Every result is labeled as live model, full simulation or estimate
- [ ] **VIEW-06**: User can compare two absorbers at the same speed
- [ ] **VIEW-07**: User can play the saved crank bar runs for each hole

### Shared Rooms

- [ ] **ROOM-01**: User can start a room and invite others with a link
- [ ] **ROOM-02**: When one person changes a setting, every screen in the room changes within about a second
- [ ] **ROOM-03**: User sees how many people are in the room
- [ ] **ROOM-04**: Someone who joins late or reconnects gets the room's current settings
- [ ] **ROOM-05**: If the room service is down, the app still works alone

## v2 Requirements

- **CALC-01**: User enters a wanted wave and gets the crank settings that make it
- **DATA-01**: User can overlay real flume measurements on the simulated waves
- **DATA-02**: User can save and name favorite setups

## Out of Scope

| Feature | Reason |
|---------|--------|
| Controlling the real motor | Safety risk from a public page |
| Logins and accounts | The team chose anyone-with-the-link |
| New full water simulations in the browser | Too slow to be live |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SIM-01 | Phase 1 | Pending |
| SIM-02 | Phase 1 | Pending |
| SIM-03 | Phase 1 | Pending |
| SIM-04 | Phase 1 | Pending |
| CTRL-01 | Phase 1 | Pending |
| CTRL-02 | Phase 1 | Pending |
| CTRL-03 | Phase 1 | Pending |
| CTRL-04 | Phase 1 | Pending |
| CTRL-05 | Phase 1 | Pending |
| SHARE-01 | Phase 1 | Pending |
| SHARE-02 | Phase 1 | Pending |
| VIEW-01 | Phase 2 | Pending |
| VIEW-02 | Phase 2 | Pending |
| VIEW-03 | Phase 2 | Pending |
| VIEW-04 | Phase 2 | Pending |
| VIEW-05 | Phase 2 | Pending |
| VIEW-06 | Phase 2 | Pending |
| VIEW-07 | Phase 2 | Pending |
| ROOM-01 | Phase 3 | Pending |
| ROOM-02 | Phase 3 | Pending |
| ROOM-03 | Phase 3 | Pending |
| ROOM-04 | Phase 3 | Pending |
| ROOM-05 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-31*
*Last updated: 2026-12-31 after initial definition*
