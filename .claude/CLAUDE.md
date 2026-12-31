<!-- GSD:project-start source:PROJECT.md -->

## Project

**Waveflume**

A public website where the wave flume team runs the flume simulations live. Anyone with the link picks a motor speed, an absorber, a crank radius and a tank length, then watches the water respond in a 3D model of the tank and in a side view. People can experiment alone, send a link that opens their exact settings, or join a shared room where every screen follows the same tank.

**Core Value:** A teammate opens a link, changes the motor speed or absorber, and immediately sees the waves that setup makes, with an honest label saying how that result was calculated.

### Constraints

- **Public**: the repo and site are open to anyone, including the CAD shapes — no names, contact details, reports or private links in the repo
- **Cost**: free hosting — it is a student project
- **Devices**: must work on phones as well as laptops — teammates will open links on either
- **Data size**: about 18 MB of saved waves — load one run at a time, never all at startup
- **Physics**: ported results must match the original `model.js` — the team already relies on those numbers

<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->

## Technology Stack

Technology stack not yet documented.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.

The text between the `GSD:` start and end marker comments in this file is generated and gets replaced, so project text goes outside them.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
