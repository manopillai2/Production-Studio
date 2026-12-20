# How every new project and rework gets its movement (user, 19 Dec 2026)

Automatic. The user never has to ask for the motion package or the Motion Lab.

## 1. Creative director: ask for movement in this form
Read `MOTION-CATALOGUE.md`. The plan carries a **Movement table**, one row per character action:

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|

- Prefer an action that exists. Ask for a NEW one only when the story needs it; give its difficulty (easy: sit or stand with an object; medium: new prop and hand work; hard: whole-body movement with no captured clip) and a fallback shot for a hard one.

## 2. Builder (main session, Sonnet)
1. Check each row against the catalogue and the limits in `MOTION-SYSTEM.md`.
2. Reuse through the package (`loadMotion`, `MotionCast`, age profiles, the skills; the scene file is the usage example). Copy no motion code into an episode file.
3. Version: the stable one (`motion/stable.json`). Only if an action exists only in a candidate, put `motionVersion: '<v>'` on every shot's setting and pass it to `loadMotion`. Every shot carries `motionKey`, so the version locks.
4. NEW action: add a skill (`motion/<version>/skills/`) and a Lab scene (`motion/lab/scenes/`, contract in `motion/lab/README.md`), run `node tools/motion/scene-check.mjs <area>`, render its clip (`node tools/motion/lab-render.mjs <id>`), then `node tools/motion/catalogue.mjs`. Do not change a version that a delivered or approved episode is locked to: make a new version. Parallel agents only for independent areas, each writing its own files.
5. Escalate to the technical architect only after two failed attempts or for an architecture question.

## 3. Delivery
- Build through to preview v1 without stopping for approval. With the preview, list: actions **reused**, actions **new** (with their Lab clip files), any **candidate version** used, what could not be done and the fallback used, and what was not checked.
- Numbers are not a visual verdict: never call movement natural or improved until the user says so (rules 0c, 13). No AI picture review.
- The user's approval of the preview covers the movement in it. 4K still needs their approval and request.

## Reworks
A rework is a new version of the film. Movement that the feedback changes, and any new movement, uses the package; untouched movement stays as delivered. A delivered film's own files are never migrated or edited. If a film's old stage cannot host the package for one action, say so in the report.

## Known pitfalls (read before building)
- An action that exists only in v2 needs `motionVersion: 'v2'` on every shot's setting and in `loadMotion`.
- Run, jump, hop and dance clips get their own foot lock automatically in `MotionCast` (`v2/fullBody.js`); do not call `lockFeet` yourself.
- **Open defect: v2 walking can push a toe under the floor (about 6 cm on the child test) and the toe slides more than in v1.** If a project needs no v2-only action, stay on v1. Otherwise check shots where walking feet are visible and say so in the delivery note. Levelling the toe afterwards breaks the ankle limits, so do not patch it per episode.
- The package has not yet been wired into a real episode stage: check feet and contacts early.
