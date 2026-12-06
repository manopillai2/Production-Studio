# Episode 2 "Little by Little V7 - Studio Quality": execution log (6 Dec 2026)
- Opus directors: main plan (PLAN.md), pass B performance and pass C camera/light (PLAN-B-C-NOTES.md). Three passes ran in parallel at the user's request (override of the one-call-at-a-time default; opus_calls_per_day 6 respected, 3 used).
- Built: opt-in render tier look.hq (EngineHq.js, maxPx cap), Glow7 stage (copy of Glow6 mechanics, glow5-data singer corrections), Nordic farmhouse set (Glow7Set.js farmhouse()), 42 shots (direction.mjs + fix-shots.mjs), G-HEAD check (tools/checks/check-hand-head.js, 14 events -> 0 via headGuard).
- Scope decision: the plan's NEW story chain (baby takes her own star off a hook, fire/stove choreography, 47 shots, new gestures) was NOT built; the V6 choreography was kept on the new set. Reported to the user.
- Checks: check-all.mjs 2 clean (3 checks); G-HEAD 0; ep 1 frames at 20/70/100 s byte-identical after the Glow7 hook; contact sheet of all 42 shots reviewed, 6 cameras fixed.
- Delivered: storage/media/previews/episode-2/preview-v1.mp4 (640x360, 24 fps, 147.6 s, 42 shots, audio). No 4K, no Meshy, nothing committed. One delivered preview (v1); no v2 without the user's own feedback.
- Not run: check-vis.js, check-x.js, check-pet.js, camera obstruction, actors-in-frame (the plan's full gate list), head-overlap on screen, kitten out of frame 85-112 not verified.

## 6 Dec 2026 round 2 (feedback on v1)
Fixes: farmhouse warmed (red panelling, warm lights/grade), christmasDecor (fairy lights, garlands, stars, stockings, candles, tomtes, cards, advent), window world (hills, village, bigger moon), door opening 1.4 m + tree waypoint through doorway, girl's cord walk starts 62.3 s (hand 2-3 cm from bead at pull), mouthShapeV7, cameras by tools/preview/auto-frame.mjs. New checks: check-framing.js, check-switch.js, check-lipsync.js, sample-actors.js. Open: bystander backs in ~15 shots. Learnings written in docs/learnings/scenes.md and INDEX.md.
