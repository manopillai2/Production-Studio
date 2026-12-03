# Orange Peel Prayer: execution log (newest last)
Project: app project 13 = episode id 24, lyrics 37 (not approved). Plan: `PLAN.md`. Script: `setup.mjs`.

## 29 Nov 2026
1. Read notes, standards and My World; song measured at 119.2 s.
2. Gave the Meshy estimate: bunny only, 3 calls / 38 credits, maximum 7 / 79. Balance not re-checked.
3. User approved: up to 79 credits, version 3 children upgraded, new bunny.
4. Wrote `PLAN.md` (learnings as delivery checks).
5. Created the project and lyrics; card 101 "Snowy Bunny" (biped). `meshy-plan` (free) prompt checked: 768 characters, plain background and upright stance kept.
6. Requested the bunny preview (Meshy call 1 of max 7, about 3 credits). Waiting for the result.
7. Bunny preview succeeded: `bunny-preview.png` (card 101). Clean: plain background, arms and legs clear, smooth fur, closed mouth. Paws look like mittens (few fingers likely). Meshy so far: 1 call, about 3 credits. **Waiting for the user's approval of the preview before 3D + rig (35 credits).**
8. Song timed (free, local): `music/words.json`, `timing.json`, `beats.json`. 32 of 32 lines aligned (two lines matched 4 of 5 words); 89.1 bpm. Vocals about 10.3-108.8 s; intro 0-10 s, break about 45-48.5 s, outro from 109 s. Timing not yet saved to the project; song not yet uploaded.
9. User approved the preview; 3D + rig requested (card 101, height 0.75 m, smooth texture prompt). Expected 35 credits.
10. User: "complete it to 100%, no more questions" (not final approval or publishing).
11. `prepare.mjs`: version 3 children copied into the project as cards 102 "Holly" (girl) and 103 "Little Leo"; song uploaded (asset 252, set as master); lyrics 37 and line timing approved to drive the video (workflow gates only, NOT final approval).
12. Next: engine `client/src/engine/Winter.js` (garden, room, tree, ribbon, robin), new winter outfits in `Toon.js` (new ids only, so old videos are unchanged), direction, checks, 4K.
13. Bunny 3D + two-legged rig done (job 135); card 101 approved as a design and saved to My World (item 118). Meshy total: 2 jobs, about 38 of 79 credits.
14. Found: committed `Toon.js` did not compile (comment swallowed a bracket after the v3 render). Fixed; noted in LEARNINGS.
15. Built `Winter.js`; new toon ids `holly`, `holly_snow`, `sunny`, `sunny_snow` (`patch-engine.mjs`); `direction.mjs` written and applied; client built. Next: preview contact sheets and fixes.
16. First full preview checked; fixed hidden bunny at the gate, bow blocked by ears, cropped child, ribbon grip, captions over feet, pink bow.
17. User added the permanent professional studio standard: written into STUDIO-STANDARDS, PRODUCTION-CAPABILITIES (new), LEARNINGS, direction-library core prompt (server restart needed for the prompt).
18. Applied to this video: face asymmetry, eye shapes, iris fibres, small eye movements, half blinks; varied firs; less glow; per-character sway timing; new motion.mjs check (20 shots flagged, then 0). Quality, clearance, motion checks passed; no head cut.
19. Detached 4K export started (log in the session scratchpad, export/export.log). Meshy total for the project: about 38 of 79 credits.
20. Export done (job 136, 1,962 s). Verified: 4K, 30 fps, 119.2 s, decodes cleanly, -16.6 LUFS as the song, 32 captions. Final: storage/media/exports/episode-24/final/. Report: QA-REPORT.md. Status: awaiting user review (not approved, not published). Code not committed.
## 30 November: rework as "Bunny and Robin's Christmas" (episode 29)
version2.mjs; two render stalls (memory), one rejected render (black textures), delivered with export-segments.mjs in 1,449 s. See projects/ep24-orange-peel-prayer/REWORK-REVIEW.md.
## 2 Dec 2026: Bunny and Robin V2 (episode 40), "The House in the Old Oak" (Sonnet build session)
1. Voice measurement (demucs + singers.py, v2/voice/singers.json): one lead voice, f0 about 220-390 Hz on all 32 lines, no second or low voice. Decision: Holly sings every line, Leo listens (jaw <= 0.1), bunny and robin do not mouth words.
2. T11 height probe (v2/tools/probe-heights.js): Holly mouth 0.729 m, shoulder 0.587, wrist max 0.864; Leo mouth 0.675, shoulder 0.498; bunny head bone 0.51, shoulder 0.40, ears top 1.04 (mesh y 0.57-0.75). Children are about 0.9 m tall, so: window D 1.1 m with sill 0.6, railing 0.45, fir 0.84 m.
3. New files written: Oak6Base.js, Oak6Set.js, Oak6Fir.js, Oak6House.js (not yet built). Still to do: Oak6Robin.js, Oak6Perform.js, oak6-data.json, SceneEngine/Cine/Toon hooks, direction.mjs, gates, preview.
4. Engine hooks done (SceneEngine, Cine path6/free, Toon holly6/sunny6), Oak6* files built, direction.mjs written and applied (43 shots), first contact sheet viewed; fixing framing; next check-all 40, gates, preview.
5. Gates run (check-frame): Holly visible 51% of sung time (fail, rotations then adjusted but not re-measured), no camera nearer than 0.55 m to a head, bunny head cut in 5 ranges. Delivering preview v1 now.
6. Preview v1 delivered (404 s). Report v2/V2-REPORT.md, learnings, review table written. STOP.
