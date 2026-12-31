# Waveflume

## What This Is

A public website where the wave flume team runs the flume simulations live. Anyone with the link picks a motor speed, an absorber, a crank radius and a tank length, then watches the water respond in a 3D model of the tank and in a side view. Everyone experiments on their own, and can send a link that opens their exact settings.

## Core Value

A teammate opens a link, changes the motor speed or absorber, and immediately sees the waves that setup makes, with an honest label saying how that result was calculated.

## Requirements

### Validated

Built, waiting for the team to try them:

- Live water simulation at any motor speed in the live model's range
- Absorber menu covering the absorbers already simulated
- 3D tank built from the team's CAD, plus a side view
- Playback of the saved full water simulations at the speeds that have them
- A clear label on every result: live model or full simulation
- Links that open exact settings

### Active

(None. See v2 in REQUIREMENTS.md)

### Out of Scope

- Controlling the real motor — this is a simulator; driving hardware from a public page is a safety risk
- Logins and accounts — the team chose "anyone with the link"
- Running new full water simulations in the browser — too slow to be live; the app plays back finished runs
- Shared rooms — the team lead chose to have everyone try it on their own
- New absorber designs — v1 shows the ones already simulated

## Context

**Existing work to reuse.** These are the owner's private Claude artifacts. Find them by title. Copy their code and data into this repo; do not rewrite the physics.

| Source (artifact title) | What to reuse |
|--------|---------------|
| Live wave simulator | `model.js` (linear wave theory, crank linkage, torque, echoes, time-stepped `Tank` class), the side view, controls and warnings |
| Flume absorber comparison | `cad.json`, the `Tank3D` renderer (three.js r128), reflection tables, and 24 wave files in `waves/` |
| Simulated flume waves | `waves.json`: saved runs for the seven-hole crank bar, at 785 rpm and other speeds |
| Wave generator settings | Reverse calculator: wanted wave in, crank settings out (v2) |

**What each model covers.**

- **Live model:** 400 to 1751 rpm, crank radius 1 to 12 in, 12 ft and 30 ft tanks. The absorber is one number, the share of wave height sent back. Its paddle or foam does not move. It cannot show a real breaking wave, so it caps crests at the breaking height.
- **Full simulation, absorber runs:** 300, 400, 500, 590, 650, 720, 785 and 850 rpm only, with the 8.635 in crank only. Playback must be offered only when the settings match a saved run.
- **Tank limits:** the 30 ft runs cover six absorbers: bare wall, paddle as built, two-spring paddle, present foam, 60 in foam beach, and two-spring paddle plus foam. The softer-spring, moved-paddle and new light paddle runs exist only for 12 ft.
- **Full simulation, crank bar runs:** a separate 24 ft simulated tank with a soft beach. Do not mix these with the absorber runs.

**Known disagreements to handle, not hide.**

- The live simulator uses one measured reflection per absorber at every speed (foam 0.123, spring paddle 0.457). The full simulation gives values by speed, and 0.65 for the as-built paddle at 720 rpm. The live model here should use the by-speed table, interpolated between saved speeds.
- No reflection values were simulated above 850 rpm with this crank. Results there need an "estimate" label.
- Nothing about the 30 ft tank, the 60 in beach or the new light paddle has been built or tested.

## Constraints

- **Public**: the repo and site are open to anyone, including the CAD shapes — no names, contact details, reports or private links in the repo
- **Cost**: free hosting — it is a student project
- **Devices**: must work on phones as well as laptops — teammates will open links on either
- **Data size**: about 18 MB of saved waves — load one run at a time, never all at startup
- **Physics**: ported results must match the original `model.js` — the team already relies on those numbers

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Own controls only | Shared rooms were planned, then dropped by the team lead. Links are enough | — Pending |
| Any speed live, saved runs labeled | Flexible, without passing off the simpler model as the full one | — Pending |
| Public, anyone with the link | Easiest for teammates, sponsor and professors. CAD shapes confirmed OK to publish for now | — Pending |
| Show only what the team decides with | The first screen was cluttered. It now leads with the tank, two main controls and three numbers: wave height, share sent back, share of breaking height | — Pending |
| 3D tank plus side view | 3D shows the hardware, the side view reads the waves | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-31 after initialization*
