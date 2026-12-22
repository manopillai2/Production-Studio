---
name: direct-shots
description: Build or change the shot direction of a rhyme so actions match the lyric words.
---
1. Learnings (enforced): run `node tools/learnings/brief.mjs build --ep <ep>` and follow every rule it prints (cameras, staging, walks, hands, faces). Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole).
2. Build from THIS episode's `PLAN.md` (the one Fable call; `node tools/checks/plan-check.mjs <ep>` must pass). Opus (the main session) implements it; never call Fable or an Opus helper again for implementation, review or validation; disclose technically forced deviations in the delivery report. First `node tools/budget/budget.mjs mark <ep> implStart`. The first passing `plan-check` LOCKS PLAN.md (Fable's plan: cameras, placement, choreography, expressions, environments, learning interactions); never edit it. Solve technical problems yourself without consulting Fable again; write each unavoidable creative deviation into `projects/<ep>/DEVIATIONS.md` (shot | planned | built | technical reason) or "none" (a Fable-planned preview refuses without it).
3. Copy the closest `projects/*/direction.mjs` as TECHNICAL SCAFFOLD only (helpers, camera key format, setting keys). Do not inherit its choreography, camera sequence, staging or story; every shot comes from this plan's timestamped shot list. Put `// PLAN: PLAN.md` and `// SCAFFOLD: epNN technical only` on its first lines (plan-check notes it if missing). Character movement comes from the motion package per the plan's Movement table (`docs/animation/MOTION-WORKFLOW.md`), never from that project's motion code.
4a. Time each action to its lyric word. Gestures in medium or full shots. Named object fully in frame. Characters face what they play with.
4. Move shots to the song, never the song to the shots. One person's tasks must not overlap; toddlers reach below chin height.
5. Apply the direction (run the script with the server on port 5175), then run the local checks ONCE (`check-all.mjs` is the one automated review and is counted; a narrow check of a correction uses `--verify`). Targeted frames or a short diagnostic clip only through `preview.mjs --draft --shots N,M` (15 s combined before v1).
6. Before any preview or render, write these into the plan as plan requirements (checked by local tools where one exists, rule 0c):
   - environment choice: one place or several zones, time of day, why; foreground, middle and background in every wide shot;
   - singer map: who sings each line (mouths move only for them), what every listener does;
   - per character: want, emotion arc, gaze target, action per section; nobody holds one spot over 12 s without a reason;
   - each repeated chorus has its own purpose (same copyable gesture, new place, angle or discovery);
   - every interaction (touch, pat, hold, sit, ride, pull) measured for contact and penetration, never hidden by the camera;
   - rig capability tested before use (walk, sit, kneel, reach, wave, mouth); write down what the rig cannot do.
   - opening and pacing from `docs/standards/CREATIVE-PERFORMANCE.md` B-C: main subject and singing early, a visible development every 5-10 s, no idle waiting; the thumbnail concept chosen in the plan is fulfilled by the opening shot;
6b. Implementation lessons (ep 69, canonical in movement.md and export.md "Ep 69 permanent learnings"): lips and palm contact targets (L02), performance areas from max reach (L04), every object owned from grab to release (L08), furniture sized from the measured cast (L09), supported sleep (L10), integrity checks (L14). The build brief prints the rules that carry them (MOVE-01, MOVE-14, TEACH-01, CAM-01).
7. If the engine cannot do something, use `engine-change`. Next: `preview-video` (local checks only).
When the direction work taught something new, record it in `docs/learnings/` before reporting (story in the topic file; a permanent rule as one line in `INDEX.md`, format at the top of that file).
