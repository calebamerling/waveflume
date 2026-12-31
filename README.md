# waveflume

A live simulator of the team's wave flume. Pick a motor speed and an absorber and watch the waves.

The site is in `docs/`. It is plain HTML and JavaScript, so there is nothing to build.

Run it on your computer:

```bash
python3 -m http.server -d docs 8000
```

Then open http://localhost:8000. Run the tests:

```bash
node --test test/*.test.js
```

**Putting it online:** in the repo's Settings, open Pages and set Source to GitHub Actions. Then open Actions, choose "Test and publish", and run it on `main`. After that every change to `main` publishes itself.

The plan and the notes for each phase are in `.planning/`. Each phase is one merge into `main` named "Phase 1", "Phase 2" and so on, so `git log --first-parent main` lists them and any one can be changed later.

| To change | Look in |
|---|---|
| Layout and colors | `docs/index.html`, `docs/style.css` |
| Absorber names, shapes and how much they send back | `docs/absorbers.js` |
| Controls, numbers, chart and side views | `docs/app.js` |
| 3D tank | `docs/tank3d.js`, `docs/data/cad.json` |
| Full simulations | `docs/runs.js`, `docs/data/waves/` |
| Physics of the live model | `docs/model.js` (a test keeps it identical to the original) |
