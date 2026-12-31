# Requirements: Waveflume

**Defined:** 2026-12-31
**Core Value:** A teammate opens a link, changes the motor speed or absorber, and immediately sees the waves that setup makes, with an honest label saying how that result was calculated.

## v1 Requirements

### Live Simulation

- [x] **SIM-01**: User sees the water, paddle and crank move in real time in a side view
- [x] **SIM-02**: Results match the original live simulator for the same settings and reflection value
- [x] **SIM-03**: User sees wave height, share sent back against the 20% goal and share of breaking height at a glance, with frequency, wavelength and crank torque in smaller text
- [x] **SIM-04**: User is warned when waves would break, torque is too high, or the crank radius can't be set on the real plate

### Controls

- [x] **CTRL-01**: User can set any motor speed from 300 to 1751 rpm with a slider or by typing
- [x] **CTRL-02**: User can choose the absorber from a menu, and the reflection used depends on both absorber and speed
- [x] **CTRL-03**: User can set the crank radius and switch between the 12 ft and 30 ft tanks
- [x] **CTRL-04**: User can start, stop, slow down and restart from still water
- [x] **CTRL-05**: User can do all of this on a phone

### Sharing

- [ ] **SHARE-01**: Anyone can open the app at a public web address without logging in
- [x] **SHARE-02**: User can copy a link that opens the same settings for someone else

### 3D Tank and Saved Runs

- [x] **VIEW-01**: User can turn and zoom a 3D model of the flume, built from the CAD, with the water moving in it
- [x] **VIEW-02**: User sees the chosen absorber in the 3D tank
- [x] **VIEW-03**: User can play the full simulation when the settings match a saved run, including the absorber's own movement
- [x] **VIEW-04**: User can jump to the nearest saved run when the current settings don't match one
- [x] **VIEW-05**: Every result is labeled as live model, full simulation or estimate
- [x] **VIEW-06**: User can compare two absorbers at the same speed
- [x] **VIEW-07**: User can play the saved crank bar runs for each hole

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
| Shared rooms | Dropped by the team lead: everyone tries it on their own, and links are enough |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SIM-01 | Phase 1 | Complete |
| SIM-02 | Phase 1 | Complete |
| SIM-03 | Phase 1 | Complete |
| SIM-04 | Phase 1 | Complete |
| CTRL-01 | Phase 1 | Complete |
| CTRL-02 | Phase 1 | Complete |
| CTRL-03 | Phase 1 | Complete |
| CTRL-04 | Phase 1 | Complete |
| CTRL-05 | Phase 1 | Complete |
| SHARE-01 | Phase 1 | Waiting for GitHub Pages |
| SHARE-02 | Phase 1 | Complete |
| VIEW-01 | Phase 2 | Complete |
| VIEW-02 | Phase 2 | Complete |
| VIEW-03 | Phase 2 | Complete |
| VIEW-04 | Phase 2 | Complete |
| VIEW-05 | Phase 2 | Complete |
| VIEW-06 | Phase 2 | Complete |
| VIEW-07 | Phase 2 | Complete |

**Coverage:**
- v1 requirements: 18 total
- Mapped to phases: 18
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-31*
*Last updated: 2026-12-31 after Phase 2 and the simpler screen*
