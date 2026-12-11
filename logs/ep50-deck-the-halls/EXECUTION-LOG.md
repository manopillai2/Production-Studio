# Ep 50 Deck the Halls: execution log

- 9 Dec 2026: new rhyme (episode id 50, number 38). Song 174.08 s, 107.67 bpm, voice 17.4-140.1 s. Timing mapped to 21 lines; the song has NINE fa-la refrains (the brief said seven).
- Creative Director (Opus): three parallel passes (A concept, B performance, C camera/light) via passes.mjs; A won conflicts, so B's cast was discarded and A's cast built (Auntie Lu, Teddy, Pia, Bo, Noor, Biscuit, Mitten).
- Walking-time check changed A's layout: chest and hooks mirrored to the west side.
- Build: Hall50Set.js (set agent), Hall50.js (stage, Toy5 pattern), v1/direction.mjs (55 shots, shot-list agent). Opt-in `setting.hall`.
- Still checks found and fixed: Auntie turning during R1, missing 'box' gaze target, fence-blocked and head-blocked cameras (shots 34, 39, 42), oversized star burst. Teddy's baked red hat means the chest hat is not shown.
- Singer identity (lead voice = Auntie Lu) is an assumption for the user to confirm by ear.
- 9 Dec 2026: preview-v1 delivered (storage/media/previews/episode-50/preview-v1.mp4). check-all: 0 shots to look at. Learnings: see docs/learnings/scenes.md (Ep 50). Models: Opus ran the three director passes; Sonnet 5.5 the main session; general-purpose subagents the set and shot list. Not checked: foot-slip, speed and lip-correlation gates were not run as scripts, only the studio checks and still sweeps.

## v2 (9 Dec 2026), from the user's feedback on preview v1
Stage `setting.hall = 2` (`Hall50v2.js`; v1 untouched). Collision map/planner/`placed()`, hand guard, per-character roles (Opus roles plan), village (`Hall50Village.js`), rebuilt people (`episode-50-cast-v2`, agent) and pets (agent). Measured: nav check 0 bodies in solids / 0 in each other (v1 47 events); hands check OK (v1 41 windows). Self-review: stills sweep and draft-2 contact sheets (`projects/ep50-deck-the-halls/v2/rev1`). Delivered `storage/media/previews/episode-50/preview-v2.mp4` (174.08 s, 55 shots). Models: Sonnet 5.5 main; Opus roles-and-village plan; general-purpose subagents for village, pets, people. Not done: my own foot-slip and lip-sync gate scripts; the shot list was only re-checked by stills (a few cameras still sit near props). New learnings: scenes.md "Ep 50 v2".

## v3 (9 Dec 2026), from the user's feedback on preview v2
Stage `setting.hall = 3` (`Hall50v3.js`, `Hall50Routes3.js`, `Hall50Nav3.js`; v1/v2 untouched). Done: seated pose on the low bench (hips 0.27 m, feet on the ground, hand keys follow), star and harp gripped in both hands, camera audit + solver (`tools/checks/hall50-cam.mjs`, `hall50-cam-solve.mjs`, `v3/cam-solve.json`, hand-set shots 3, 17, 39, 51), detail-3 set (campfire, hollies, cottage garden, oak/birches, grounded props) by a subagent, five different body shapes + head measurements (`episode-50-cast-v3`) by a subagent, pets with fur clumps and detailed birds (`Hall50Birds.js`) by a subagent. Measured: nav check 0 bodies in solids / in each other; hands check OK. Reviewed draft-3 and draft-4 contact sheets and stills. Delivered `storage/media/previews/episode-50/preview-v3.mp4` (174.08 s, 55 shots). Models: Sonnet 5.5 main and three Sonnet subagents. Not done: foot-slip and lip-sync gate scripts; the camera audit still flags 38 shots where a body faces away (mostly circle/ribbon moments); pet fur still looks speckled in the engine. New learnings: scenes.md "Ep 50 v3".


## 10 Dec 2026: version 4 (user feedback on v3)
Stage `Hall50v4.js` (`setting.hall = 4`), routes/nav `Hall50Routes4.js`/`Hall50Nav4.js`, direction `projects/ep50-deck-the-halls/v4/direction.mjs`. People and pets rebuilt with the local MPFB builder (sonnet helpers x2: people, pets) into `storage/media/episode-50-cast-v4`. Fixes: own-hand guard + `hall50-body.mjs`, foot-stepping turns, carried props (crown, antlers), pets meet nose to nose (101.6 s), Auntie kneels outside the stone ring and sits away from the blue chest, last shot everyone faces the lens, solver rotation on shot 11 removed. Checks: nav 0 bodies in solids/each other (speed peaks remain), hands OK, own-body 4 short windows (hat/crown dress-up). Learnings written (scenes.md, local-ai.md).

## 10 Dec 2026: version 5 (user: v4 movement worst ever, revert to previous and improve)
Stage `Hall50v5.js` (`setting.hall = 5`) = v3 cast and locomotion + carried props, v4 pets, hand guard, kneel/pet-meet stations, shot 11 camera fix, holly band lowered. v4 left untouched. motion.mjs: 55 shots, 0 flagged. Learnings written.

## 10 Dec 2026: version 6 (user feedback on v5)
Stage `Hall50v6.js` (`setting.hall = 6`), `Hall50Routes6/Nav6`, `v6/direction.mjs`. Fixes: barn base board no longer crosses the door, fire solid 1.34 m + Auntie kneels farther out, star-rise and star-lands cameras hand-set to show the pole top, refrain 7 row (Teddy+Pia). Not done: per-shot re-spacing of all group scenes and circles; one 20 cm pop at 56.75 s (Bo).

## 10 Dec 2026: version 7 (user feedback on v6)
Stage `Hall50v7.js` (`setting.hall = 7`). Fixes: shot 6 camera out of the shed wall, shot 13 camera away from the pole ribbons, shop signs cleared (`cleanSigns`), joyful log pushing, treasure box and harp on the bench seat, star grows as it rises, goodbye row for the thumbnail, shot 20/42 cameras. Learnings written.

## 10 Dec 2026: version 8 (user feedback on v7, mid-quality render)
Stage `Hall50v8.js` (`hall: 8`). Teddy rolls the barn door with both hands; star carried to the pole in Auntie's hands; Bo/Noor haul the rope hand over hand; Bo and Noor wave both hands; goodbye row re-ordered; some departures earlier for slower walks. Rendered at 1280x720 with --review-size.

## 10 Dec 2026: version 9 (user feedback on v8)
Stage `Hall50v9.js` (`hall: 9`). Barn dressed, village palette/snowman/trees, 30% whiter light, staggered exits, log pushers on the log's back end, Pia seated, hand-hold row via MIDH, hug on shoulders, star on the pole's south face with a collar, richer faces, calmer ribbon-circle gait. Rendered 1280x720 with --review-size.

## 10 Dec 2026: version 10 (user: rework v9, times are m:ss)
Stage `Hall50v10.js` (`hall: 10`). Adult seat hip raised, harp leaves the lap at 79.6 s, star carry lowered, Teddy walk fixes at 25 s and 1:42. Rendered 1280x720 --review-size.

## 10 Dec 2026: version 11 (user feedback on v10)
Stage `Hall50v11.js` (`hall: 11`). Found the dir() unit-vector bug behind the missing hands and the flying star; walk-pace normaliser; staggered entrance; bench stations; lantern set down; camera fixes (shots 3, 11, 13, 17, 19, 22, 23, 25, 29-32, 35-38); bigger dance circle. Rendered 1280x720 --review-size.

## 10 Dec 2026: version 12 (user: compare v10/v11 frame by frame)
Stage `Hall50v12.js` (`hall: 12`). Side-by-side comparison of 26 timestamps. Fixed in v12: cat/Noor in the window, Auntie at the hearth (camera east), Teddy at 1:15 (faces us, air-harp at chest), shots 31/32/35 cameras, Pia's entrance. Rendered 1280x720 --review-size.

## 10 Dec 2026, 13:08-13:45: 4K final of v12
- 13:07 clock check, approval recorded (`approve.mjs`, user's words), check-all clean; export job 193 (5,223 frames, 9 pieces, 912 s); intro + end card added (184.08 s, 576 MB); release gate all PASS (self-review file written first); thumbnails A/B/C; PUBLISHING.txt (title, description with chapters and lyrics, 23 tags = 497/500).
- Learnings written: export.md ("Scheduled 4K start", "Ep 50 final package notes", "Ep 50 publishing text and thumbnails"), INDEX.md (two lines). Nothing committed or published.
- 10 Dec 2026: register row 12 marked Completed on the user's command; learnings added (export.md 'Status register after a final').
