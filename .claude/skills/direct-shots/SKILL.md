---
name: direct-shots
description: Build or change the shot direction of a rhyme so actions match the lyric words.
---
1. Learnings (enforced): run `node tools/learnings/brief.mjs build --ep <ep>` and follow every rule it prints (cameras, staging, walks, hands, faces). Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole).
2. New direction or creative re-direction: get the creative plan from the `bunny-meadow-creative-director` agent (Opus, one call) if `PLAN.md` doesn't already have one. Sonnet builds it.
3. Copy the closest `projects/*/direction.mjs` into this project as a starting point (shots and staging only). Character movement comes from the motion package per the plan's Movement table (`docs/animation/MOTION-WORKFLOW.md`), never from that project's motion code.
4. Time each action to its lyric word. Gestures in medium or full shots. Named object fully in frame. Characters face what they play with.
4. Move shots to the song, never the song to the shots. One person's tasks must not overlap; toddlers reach below chin height.
5. Apply the direction (run the script with the server on port 5175), then run the local checks.
6. Before any preview or render, write these into the plan as plan requirements (checked by local tools where one exists, rule 0c):
   - environment choice: one place or several zones, time of day, why; foreground, middle and background in every wide shot;
   - singer map: who sings each line (mouths move only for them), what every listener does;
   - per character: want, emotion arc, gaze target, action per section; nobody holds one spot over 12 s without a reason;
   - each repeated chorus has its own purpose (same copyable gesture, new place, angle or discovery);
   - every interaction (touch, pat, hold, sit, ride, pull) measured for contact and penetration, never hidden by the camera;
   - rig capability tested before use (walk, sit, kneel, reach, wave, mouth); write down what the rig cannot do.
7. If the engine cannot do something, use `engine-change`. Next: `preview-video` (local checks only).
When the direction work taught something new, record it in `docs/learnings/` before reporting (story in the topic file; a permanent rule as one line in `INDEX.md`, format at the top of that file).
