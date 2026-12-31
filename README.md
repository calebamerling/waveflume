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

The plan and the notes for each phase are in `.planning/`. Each phase is one merge into `main`, tagged `phase-1`, `phase-2` and so on.
