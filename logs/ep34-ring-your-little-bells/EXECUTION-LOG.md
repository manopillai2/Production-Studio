# Execution log: BM-H02 Ring Your Little Bells (episode 34), 30 Nov 2026
1. Song analysed (demucs, faster-whisper per phrase, pitch, stereo width, bell-note onsets, tempo). Findings in PLAN.md.
2. User approved up to about 150 Meshy credits; none needed (reused Glow Girl, Little Leo, Glow Boy).
3. Coordinated with the parallel session (BM-H04, episode 33): separate engine files, messages before builds and renders.
4. Built BellsPerformer.js (copy of the Little by Little V4 posing rules), BellsSet.js, Bells.js, small opt-in hook in SceneEngine.js.
5. Project 34 created with song, lyric timing, cast; 30 shots.
6. Three preview rounds: closer framing, calmer colours, upright bells, clearer high/low and left/right.
7. Measurements (check-bells.js, anatomy.js): wrists and forearms 0% over limit; bells clear heads by at least 3 cm; body contact at most 1 cm; feet drift under 1 cm; head turns at most 181°/s.
8. check-all 34: quality, clearance, motion: nothing to report.
9. Started the 1080p Stage 4 preview render.
10. 1080p render (job 164) stopped by Claude Code for low memory at 1590/4191 frames. Not restarted without the user's go-ahead. Resume: `node tools/render/export-segments.mjs 34 1080p 600 164 1200`. Also written: CUE-SHEET.md, thumbnail.js (not yet run).
Note: one shell command containing an unnecessary delete of /tmp_fix.js was blocked by Claude Code's safety check; nothing ran, nothing was deleted, step redone without it.
11. User replied "resume": 1080p preview finished (job 164, pieces of 400).
12. Preview reviewed from frames; one fault fixed: the end greeting covered faces (last shot reframed).
13. 4K rendered (0 retries, 1731 s). Verified 3840x2160, 30 fps, 139.68 s; soundtrack matches the master; check-all clean.
14. Thumbnail made and adjusted so the bell clears the faces. Files in storage/media/exports/episode-34/final/. QA-REPORT.md written. Meshy: 0 credits. Awaiting user review.

## Version 2 (episode 35), started 30 Nov
15. Brief condensed to projects/ep34-ring-your-little-bells/v2/BRIEF.md; context DIRECTOR-CONTEXT.md; V1 review sheets in v2/v1-review/.
16. Opus creative director ran (transcript: claude-opus-5-5). Plan "The Bells That Wake the Lights": v2/DIRECTION-PLAN.md. Meshy: 0.
17. Episode 34 duplicated as episode 35 "Ring Your Little Bells (version 2)" (cards 157-159); v2/state.json.
18. New engine files (opt-in setting.bells2): client/src/engine/Bells2Set.js (village, shop, stand, bridge, arch, tree, bells, scarf, beanie), Bells2.js (walks, pick-up, strikes, light events, singer map LEAD='girl', cameras with track). SceneEngine.js hook added. NOT YET BUILT OR TESTED.
STOPPED: usage limit. Next: v2/direction.mjs (38 shots, camera.bells2, setting.bells2, lighting per act, look with watermark), message peer, npx vite build, preview frames, fix, checks, 4K, add-intro.mjs (intro + end card), QA report.
19. 4K render of episode 35 stopped by Claude Code for low memory (see render-v2-4k.log for the last frame and the job id above). Not restarted without the user's go-ahead. Resume: node tools/render/export-segments.mjs 35 4k 400 <jobId> <last completed multiple of 400>.
20. User resumed; render finished (job 168); intro + end card added (149.68 s). Checks, screenshots, comparison and QA-REPORT-V2.md done. Awaiting user review.

## Version 3 (episode 41), 1 Dec 2026
1. Copy of episode 35 (episode 41); engine copies Bells3.js, Bells3Set.js, Bells3Performer.js, Bells3Fir.js (opt-in setting.bells3); v1 and v2 untouched. FEEDBACK saved in v3/FEEDBACK.md.
2. Face shapes (jaw, lip rounding, cheek, brow) built from the character mesh; bough-built firs and the great tree; brighter bells of three sizes; left/right taught mirrored facing the viewer; free-hand poses; smoothed turns; camera changes (39 shots).
3. Measurements: v3/check-v3.js, check-frame.js, audio-check.mjs. Audio: 10/10 instrumental strikes on onsets, 74/111 sung strikes with a bell onset, 44/44 vocals present.
4. Previews v1-v4 (preview.mjs 41; unchanged shots reused). Opus artistic review (stills): blockers (camera in characters, rails across faces, backs to camera, cut heads, weak high/low) fixed in one round; chorus 2 camera moved three times (snowman, fence).
5. Meshy: 0. Learnings: faces.md, movement.md, scenes.md, music.md and INDEX. Report: v3/V3-REPORT.md. Status: preview awaiting review (no 4K by rule).

## 7 Dec 2026: episode 43 preview v2 (user feedback on v1)
Bells6 engine copies; direction-v2.mjs; draft-1 then preview-v2. Sonnet 5.5, no helpers, Meshy 0. Learnings: scenes.md, movement.md, INDEX. Report v4/REPORT-V2.md. Open: hand-head events in shots 5-6.

## 7 Dec 2026: episode 43 final 4K
Fixes (hand guard bug, lid path, 4 cameras), preview v3, approval recorded, 4K job 183, intro and end card, thumbnails, release gate. Sonnet 5.5, no helpers, Meshy 0. Learnings: movement.md, export.md, INDEX.

## 7 Dec 2026: ep 43 final v2 (user feedback on the 4K: shopkeeper robotic)
- New client/src/engine/Bells6Toy2.js (opt-in camera.bells6.toy2), small hooks in Bells6.js; direction-v3.mjs; cameras of shots 4-6 changed.
- Built to a private dist (CLIENT_DIST, port 5178) because ep 42 was exporting from client/dist.
- preview-v4, approval recorded from the user's message, 4K (480 s), intro + end card -> final-v2/. Release gate 9/9. v1 untouched. Not published, not committed.
- Learnings: movement.md "Ep 43 final v2", INDEX "Always true". Model: Claude Sonnet 5.5.

## 7 Dec 2026: ep 43 white light (user feedback after final v2) - preview v5
- User: "make the entire video white light, now its dull or bit orangish" (reference: ep 5 4K v2).
- New client/src/engine/Bells6White.js (opt-in camera.bells6.white); small hooks in Bells6.js, Bells6Set.js, floor name in Bells6Shop.js; v4/direction-v4.mjs. Episode 43 in storage-ep41 now holds the v4 direction (v3 = final v2).
- Private build and server (port 5178). preview-v5 (139.71 s, audio mean -17.9 dB, peak -2.5, no black frames). No 4K: waiting for the user.
- Learnings: scenes.md "White light", INDEX "Always true", story.md, export.md. Claude Sonnet 5.5, no helpers, Meshy 0.

## 7 Dec 2026: ep 43 final 4K v3 (white light), on the user's "yes good, proceed with 4k v3"
- Approval recorded (99f84fcbd289d183abe1). check-all: clearance and motion clean; quality note shot 44 framing (intentional). 4K 4191 frames, intro + end card -> storage/media/exports/episode-43/final-v3/ (149.68 s). Release gate 9/9.
- Thumbnail from the 2:05 shot the user named (song 125.25 s) + alternative (song 120 s); PUBLISHING.txt (title, description, tags). final/ and final-v2/ untouched. Not published, not committed.
- Learnings: export.md. Claude Sonnet 5.5, no helpers, Meshy 0.
- Tags filled to YouTube limit on user request; learnings updated (export.md, INDEX).
