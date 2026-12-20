# Ep 65 build notes (for the merge and build)

- Motion package (note from the motion engine session, 19 Dec 2026): do NOT call `lockFeet` yourself; `MotionCast` applies it to run/jump/hop/dance acts. Open defect: v2 walking can put a toe under the floor (~6 cm on a child test) and slides more than v1. Stay on v1 if the plan needs no v2-only action; otherwise set `motionVersion: 'v2'` on every shot, check shots with visible walking feet and say so in the delivery note. See `docs/animation/MOTION-WORKFLOW.md` "Known pitfalls".
- Shared with ep 66 (Silent Night session): register numbers 23 (this film) / 24; `client/dist-holy65`, preview port 5217, engine files suffixed 65; `SceneEngine.js`, `coverage.json`, `WORK-IN-PROGRESS.md`: own lines only, exact-match edits. Message before builds and renders.
- Singer (user): a woman.
