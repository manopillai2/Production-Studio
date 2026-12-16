# Ep 56 Joy to the World: execution log
- 12 Dec 2026: user supplied song (Suno, 289.6 s) and lyrics. Song copied from the old OneDrive/Projects copy into the live OneDrive/Desktop/Projects copy (original untouched). Stages briefed: plan, assets.
- Episode 56 created (audio asset 411, lyrics 75, 48 timed lines). Register row not added (user-owned); proposed to the user at delivery.
- Creative pass A started (general-purpose agent with model opus running the creative-director definition: project agents are not registered in this session). B and C queued on free memory.
- Creative passes A, B, C (general-purpose agents, model requested: opus). Build and orchestration: claude-sonnet-5-5. Paid generation: none (0 Meshy calls).
- Built: cast (7 people + pup, Blender), set, stage, 89 shots. Working drafts 1-4 on a private server :5196 and client/dist-joy.
- Gates at delivery: check-all clean; stage gate: walk <= 0.62 m/s, turn <= 100 deg/s, no body/head overlap, 0 hidden heads; lip corr median 0.70; learnings gate PASS.
- preview-v1: the first render reused cached draft shots from before the hand rebuild (stale mitten hands). It was deleted before being shown, the cache refreshed with draft-4 --force, and preview-v1 rendered again. Lesson in docs/learnings/export.md.
- Queued behind other sessions' renders for about 50 minutes (memory coordination).
- 12 Dec 2026, rework on the user's feedback (realism "grade 5" in surroundings, characters, living beings): new cast (Blender + MPFB, storage/media/episode-56-cast-v2), CC0 Poly Haven textures and sky (storage/media/episode-56-env, SOURCES.json), Joy2*.js (setting.joy2), v2/direction2.mjs. v1 code, cast and preview untouched. No creative-director call (direction unchanged). Orchestration and build: claude-sonnet-5-5. Paid generation: none.
- Drafts 5-6 on private server :5196, client/dist-joy. Gates: check-all clean; stage check: 0 hidden heads, no body/head overlap, walk and turn within limits; hand speed peak 2.05 m/s and hips 0.91 m/s above the stage guide (v1: 1.74 and 1.00); lips median 0.70; learnings gate PASS (22 rules).
- preview-v2 delivered (--feedback, the user's exact words): 289.6 s, 640x360. Not published, not committed. Lesson CAST-06.
- 12 Dec 2026, rework on the user's feedback ("Correct all the movements of characters.. walking, turning, dancing, every movements..."): new client/src/engine/Joy3.js (setting.joy3) and v3/direction3.mjs; v2 code, cast and preview untouched. Cause: walker and hand paths still tuned for the old short-legged cast. No helpers or creative call. Orchestration and build: claude-sonnet-5-5. Paid generation: none.
- Gates: check-all clean; stage check 0 hidden heads, no overlap, walk and turn within limits; planted-foot speed median 0.000, 95th 0.003 m/s; hand speed peak 1.81 m/s (guide 1.6); lips median 0.70; learnings gate PASS (24 rules).
- preview-v3 delivered 16:59 (289.6 s, 640x360), inside the GPU window of the other session. Not published, not committed. Lesson MOVE-11.

- 12 Dec 2026, rework on the user's feedback ("It looks improved, but need more improvement on movements, it still feels like robotic.. and also suttle down the maturity in everyone face and improve the expression as these are for kids"): new v4 cast (younger face shapes, softer brows, larger eyes; storage/media/episode-56-cast-v4), client/src/engine/Joy4.js (setting.joy4), v4/direction4.mjs; v1-v3 untouched. No helpers or creative call. Orchestration and build: claude-sonnet-5-5. Paid generation: none.
- Private server :5196 was killed twice for low system memory; restarted after the user said yes, then waited for the other session's GPU jobs. Working draft-9.
- Gates: check-all clean; stage check 0 hidden heads; hand speed peak 1.96 m/s (guide 1.6), hips vertical 0.97; lips median 0.70; learnings gate PASS (26 rules).
- Known weak point: raised hands still read claw-like. preview-v4 delivered (289.6 s, 640x360), decodes clean. Not published, not committed.

- 13 Dec 2026, v5 (user: make ep 56 like ep 55's latest preview, docs/feedback/2026-12-13-ep56-v5.txt): drawn cast on the ep 55 v8 face builder (episode-56-cast-v5), Joy5.js (v4 movement), Joy5Set.js (colourful drawn valley), v5/direction5.mjs; v1-v4 untouched. No helpers, no paid calls (claude-sonnet-5-5).
- Incident: starting the private server :5196 marked the running ep 55 4K (job 195) as failed at 89% of frames; the other session restarted it and reported success. Lesson PROC-12.
- Gates: 0 hidden heads; walk/turn in limits; lips median 0.70; learnings gate PASS (26 rules). Over guide: hand speed up to 2.67 m/s (Ren, 284.6 s), hips up to 0.97 m/s.
- preview-v5 delivered (289.6 s, 640x360), decodes clean. Not published, not committed.

- 13 Dec 2026, v6 (docs/feedback/2026-12-13-ep56-v6.txt): cast v6 hands, Joy6Hands.js, Joy6Set.js (tent, cradle, trees, groves, butterflies), tree-side cameras lowered. Drafts 12, 13. No helpers, no paid calls (claude-sonnet-5-5).
- Gates: hands in clothes worst 3.2 cm (Mira kneeling, 109 s); lips median 0.70; one distant figure partly behind set (64 s); hand speed up to 2.46 m/s (Ren), hips 0.97 m/s; learnings gate PASS (27 rules).
- preview-v6 delivered (289.6 s, 640x360), decodes clean. Not published, not committed. client/dist not rebuilt (app on 5175 cannot play joy6).

## 4K final (13 Dec 2026)
- Approval: "proceed with 4k, update the learnings.. also ensure the learnings of your referred epdisode is also updated.." (preview v6). Job 197, 8688 frames, 2 browsers, 1002 s, private server :5196. Peers asked to hold GPU work (user: this render first), then released.
- Final: storage/media/exports/episode-56/final/Joy-to-the-World-4K.mp4 (3840x2160, 30 fps, 299.6 s). Release gate all PASS. Not published, not committed. No helpers, no paid calls (claude-sonnet-5-5).
