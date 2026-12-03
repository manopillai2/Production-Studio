# Where Is Santa? V5 (episode 42): feedback round, 3 Dec 2026 (Sonnet only, Meshy 0, no 4K)
Preview: `storage/media/previews/episode-42/preview-v3.mp4` (640x360, song included; v2 was an earlier build of this round and is superseded). User words used: "and complete where is santa" + brief items 43, 45-48 (`docs/REWORK-BRIEF-5.md`). Engine: `client/src/engine/Santa5.js` (opt-in `setting.santa5`, on top of Santa4; V1-V4 unchanged). Direction: `v5/direction.mjs`.

| Brief item | Status |
|---|---|
| 43 sleigh exit (0:13-0:18) | Checked by eye on 12 frames (seated, stands, steps out; boots connected, no disconnected legs, no hole in the sleigh). Not changed, not separately measured. |
| 44 camera | Camera obstruction check clean (1,729 frames, no blocked frame, no hidden head). Overhead tilt not changed. |
| 45 hiding logic | MEASURED and fixed with gaze, heading and crouch: `v5/check-hide.js`. Before: Santa fully visible to both children in 34.6-38.9, 76.8-83.9, 86.6-94.6 and 114.6-122 s. After: only a 1.7 s hat/shoulder/boot sliver at the mitten discovery (77-79 s, through the stable hatch) and the intended reveal from 119 s. 114-118 s: the children now search west ("He's behind you!") while the camera still sees his boots from the east. |
| 46 reindeer anatomy | NOT done: needs a Meshy model, which needs your approval (budget). Unchanged from V3 (card 168). |
| 47 mitten and pat | Pat reaches the forehead: mitten-to-forehead gap 11 cm -> 4.2 cm (mitten radius), measured with `v3/check-v3.js`. Blink/head reaction as in V3. The "discovery" curiosity is the children's gaze on the mitten for 2 s. |
| 48 outdoor tree | NOT changed (V3's bough-built tree stays; no new geometry). The tree is now visible in the boots shot only as foliage. |

Checks: `check-all 42`: quality 3 short shots (18, 30, 52: 0.85-1.16 s), clearance clean, motion 0 of 62.
Not measured: wrists/elbow angles in the pat; the "family portrait" and palm nuzzle from the V3 plan.
Learnings: `docs/learnings/scenes.md` "Where Is Santa? V5" and the INDEX line "HIDING IS MEASURED".
