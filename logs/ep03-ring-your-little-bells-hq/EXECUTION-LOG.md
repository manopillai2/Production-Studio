# Execution log: Ring Your Little Bells V4 Studio Quality (episode 3)

## 6 Dec 2026 - setup (Sonnet, main session)
- User asked: rebuild "Ring Your Little Bells" from scratch on the new PC using learnings, My World and the studio method; clarified: "design it from scratch" and "see how good this pc configuration is to build everything advanced".
- Live DB had only episodes 1-2. Restored `storage/media/world/108` (Little Leo, deleted in the working tree, tracked in git) with `git checkout`. Imported item 108 + version 115 from `backup-from-old-laptop/database/studio-snapshot.sqlite`.
- Created episode 3 through the API (cast Glow Girl 123, Little Leo 108, Glow Boy 122), uploaded the untouched song (asset 319, 139.68 s, same bytes as backup), approved it, set master, imported the approved 32-line lyrics (id 59) and timing from old ep 41, approved timing, copied the 3 character asset cards (196-198), look = old ep 41 look + `hq:true`.
- Project folder `projects/ep03-ring-your-little-bells-hq/` (BRIEF.md, music analysis json/py copied from ep34, state.json).
- Direction mode: COMPLETE NEW WORK (user: design from scratch). Opus creative director called once (handoff `handoffs/2026-12-06T06-16-03-creative_director.md`).
- Meshy: none approved yet; calls only after the user approves an exact budget.

## 6 Dec 2026 - creative plan (Opus x3 in parallel, claude-opus-5-5 per each hand-back)
- Pass A (concept, set, 45 shots; first run stopped by the 5-hour rate limit, resumed with SendMessage after the user upgraded the plan), pass B (performance, anchors, numeric gates), pass C (camera and light, render tier). Each hand-back states model claude-opus-5-5.
- Merged into `projects/ep03-ring-your-little-bells-hq/DIRECTION-PLAN.md` ("Bell Point at Sunrise"); B and C kept as `PLAN-B-PERFORMANCE.md`, `PLAN-C-CAMERA-LIGHT.md`. Nine A-over-C conflicts listed in the plan section H.
- Parallel passes were launched by hand (before CLAUDE.md rule 8 pointed to `tools/orchestration/passes.mjs`); handoffs had to be renamed because two shared a timestamp.
- Committed and pushed code to origin/ui-redesign (6023fc5), storage left out on purpose.
- Findings for learnings (to write before preview v1): word files cut held notes short ("go" to ~46.6, final "along" to ~137.05; words-vocals breaks down after ~52 s; words-mix has a phantom "ding" 17.6-20.7); two parallel handoffs with the same second-resolution timestamp overwrite each other.
- Meshy: 0 planned; conditional cabin shell case (<= 3 calls, ~36 credits) NOT approved.
- Next: build `setting.bells4` (Bells4*.js, bells4-data.json, direction.mjs), map.mjs, test clips T1-T12, check-bells4.js, draft previews, then ONE preview v1.
- Build started: copied `Bells3Performer.js` -> `Bells4Performer.js` and `Bells3Fir.js` -> `Bells4Fir.js` (header notes added). Read Bells3.js stage interface (create / pose / camera / world, glow-group wiring in SceneEngine.js lines 28, 432, 435, 808). Not yet written: Bells4.js, Bells4Set.js, Bells4Sky.js, Bells4Fx.js, bells4-data.json, direction.mjs, map.mjs, check-bells4.js. No render run yet.

## 6 Dec 2026: build and preview v1 delivered
- Built Bells4.js, Bells4Set.js, direction.mjs (45 shots), engine opt-in wiring (setting.bells4). Model that ran: Sonnet 5.5 builds; plan by Opus 5.5 (3 passes).
- Fixed: Little Leo had no rig rows in the DB (engine would not start). Added G-HEAD headGuard. Darkened early light after draft-1.
- Gates: check-hand-head 0 events; check-framing lists edge-cut neighbours on close shots (by design) and back views in shots 37/39 (silhouettes by design). Draft-1, draft-2 (not counted). Delivered: storage/media/previews/episode-3/preview-v1.mp4 (139.7 s, 640x360).
- Learnings: written to docs/learnings/scenes.md "Ring Your Little Bells V4" and INDEX.
- Not measured: singer identity by ear; 4K memory; no Meshy; no 4K.
