# Ep 45: Up on the Housetop, execution log

## 7-8 Dec 2026: new production, preview v1
User asked: new episode, very creative and unique, male voice, Opus director, local character creation, preview.

- Song `storage/media/songs/Up on the Housetop.mp3` (170 s, untouched). One male voice 8.18-62.46 s; the rest (about 108 s) has no voice, checked on the spectrogram. Beat 73.8 bpm.
- Director: three passes on Opus (story/set, performance, camera/light). Plan: "The Music-Box Rooftop", 42 shots.
- Characters: Santa, Pip and two reindeer built locally with our own Blender builder (`projects/ep45-up-on-the-housetop/characters/`). Hunyuan3D not used (licence). Meshy credits: 0. Surroundings made in code.
- Engine (opt-in, `setting.roof`): `Roof45.js`, `Roof45Set.js`, `Roof45Rig.js`; three small edits in `SceneEngine.js`.
- Tests on a private build and server (port 5191); `client/dist` not touched.
- Gates (`checks/gates.js`, 20 samples/s): hands in heads/bodies none, singer in frame and facing the lens, only Santa's mouth moves and only 8-63 s.
  Left as they are: a few quick head turns (250-640 deg/s, at 64.9, 75.7, 90.7, 110.6, 119.1, 121.1, 127.3 s); fast travel at 33 and 37.5 s and 132.5 s are the planned hops; at 148 s Santa's head covers a reindeer in the distant flight.
- Faults found in stills and fixed before v1: moon and goodbye star placement, snow blobs in front of the lens, wind-up star facing sideways, hug hiding faces, gaze snapping through the head, chimney framing.

### Delivery, 8 Dec 2026 00:07
- Working draft-1, then ONE delivered preview: `storage/media/previews/episode-45/preview-v1.mp4` (960x540, 170 s, decodes cleanly). Sent to the user.
- Between draft and v1: light made more neutral, sleigh lift-off reframed.
- Colour: lit surfaces red/blue median 0.93 (0.74-1.12). Whole frame median 0.87, 47% of frames below 0.85 because of the blue night sky (nothing orange, max 1.28).
- Not run: check-all (quality/clearance/motion) is built for other stages; own gates used instead. Artistic review off (user rule). Lip movement checked for who and when, not correlated to loudness.
- New learnings written: music.md, movement.md, local-ai.md. Not published, not committed, no 4K.

## 8 Dec 2026: version 2 "The House in the Hill" (from the user's feedback)
User feedback saved verbatim in `projects/ep45-up-on-the-housetop/v2/USER-FEEDBACK.txt`. Version 1 kept (`preview-v1.mp4`, `v1-keep/`, `direction.mjs`).
- Director: Opus, three passes (story/set, performance, camera/light), files PLAN-*.md in v2. Build: main session (Sonnet 5.5). Meshy credits 0.
- New cast from the local builder (CC0 MakeHuman base): Santa, Mormor Ingrid, Aksel, Mia (`v2/chars/`, `storage/media/episode-45-cast-v2/`).
- New engine stage, opt-in `setting.hill`: Hill45.js, Hill45Set.js, Hill45Rig.js, Hill45Deer.js; SceneEngine.js gained the import and the branch. 40 shots (`v2/direction.mjs`). Learnings applied: unique cast, continuity across cuts, gaze blending, snow kept off the lens, white light.
- Before delivery (stills, `checks/gates2.js`, drafts): skating feet, lunging stride, chimney "jump", blocked cameras, fence hiding Mia, reindeer not reaching the carrot, tongue sticking out, blue snow, grey water.
- Final gate numbers: stance-foot slip median 0.000 m/s for all four (p95 0.027 or less); reindeer muzzle about 9 cm from the carrot tip; only Santa's mouth moves.
- Left as they are: short head turns of 230-470 deg/s (about 15 places); Santa turned or small on some sung lines in wide flight shots (14.5, 21-24, 28, 35 s); two brief head overlaps (75.8, 153.1 s); two moves hidden inside walls or off camera (22.0, 73.2 s).
- Not done: pass B reach and clearance gates, lip-to-loudness correlation (mouth follows word timing), standard check-all (built for other stages), artistic review (off by user rule).
- Not published, not committed, no 4K.

## 8 Dec 2026: version 3 "Storybook Hill" (from the user's feedback)
Feedback verbatim in `projects/ep45-up-on-the-housetop/v3/USER-FEEDBACK.txt`: a sweet spot between v2 and our toddler films. v1 and v2 kept.
- Director: Opus, three parallel passes (PLAN.md, PLAN-B-performance.md, PLAN-C-camera-light.md). Build: main session (Sonnet 5.5). Meshy credits 0.
- New files: Toy45.js, Toy45Set.js, Toy45Deer.js (opt-in `setting.toy`), SceneEngine.js import and branch, `v3/direction.mjs` (40 shots), `v3/chars/`, `storage/media/episode-45-cast-v3/`.
- Delivered ONE preview: `storage/media/previews/episode-45/preview-v3.mp4` (960x540, 170 s), also in Downloads. Working drafts before it: draft-3, draft-4.
- Measured on draft-4: stance-foot slip median 0.000 m/s; lit surfaces red/blue median 0.92; reindeer mouth to carrot tip 5 cm at the bite. Last change after draft-4: chimney camera raised.
- Left as they are: faces still well short of the toddler films; short head turns of 230-415 deg/s (about 18 places); several shots show small figures (house exterior, goodbye, gate), so the framing target in the plan is not met; Santa turned from the lens 35.3-36.2 s; pass B gesture and reach gates, camera-obstruction check and lip-to-loudness check not run; check-all not run (built for other stages); artistic review off.
- Not taken from the plan: felt tree item (decorated code tree used instead), shorter reshaped beard, some of pass B's gestures.
- Git: the session bunny-meadow-83 reported that the user asked it to commit and push; commit 86118dc holds a mid-build snapshot of these files. Later changes are uncommitted. This session ran no git writes. No 4K, not published.

## Version 4 "Glow Room" (8 Dec 2026), from the user feedback in v4/USER-FEEDBACK.txt (plus the Jingle Bells feedback it refers to)
- Planning: Creative Director passes A, B, C ran on Opus (claude-opus-5-5); build by the main session (Sonnet 5.5). Meshy credits 0. Artistic Reviewer off.
- New: client/src/engine/Toy4.js, Toy4Set.js (opt-in setting.toy4; SceneEngine import and branch), v4/direction.mjs (41 shots, episode 45), v4/chars (cartoon builder copy with Christmas clothes, 7 specs), storage/media/episode-45-cast-v4.
- Delivered: storage/media/previews/episode-45/preview-v4.mp4 (960x540, 170 s); copy in Downloads. v1-v3 kept. Working draft: draft-5.
- Measured on the delivered cut: stance-foot slip median 0.000 m/s (p95 up to 0.012); bright surfaces red/blue median 0.91 (0.80-1.21); reindeer mouth to carrot 8 cm.
- Left as they are: quick head turns (230-775 deg/s) at about 25 places, mostly 26 s, 67-68 s, 114-115 s and 142-143 s; Santa off screen 23.3-25.4 s while singing (planned reaction shot); Santa's head slightly past the frame edge 50.3-50.7 s; children close to overlapping while walking outdoors (74-79 s, 142-146 s); family at the frame edge in shot 13-14; snow, sleigh steps and trees look simpler than the room.
- Not taken from the plans: Nils feeding Frost (he watches and claps), second carrot prop (he reaches for the gingerbread), kitten head-rub, ceiling cross strings (strings along walls instead).
- Not run: check-all, hand-body and hand-world checks, audio-visual lip check beyond stills.
- Git: nothing committed or pushed by this session for v4.

## Version 5 (8 Dec 2026), from the user feedback in v5/USER-FEEDBACK.txt
- Planning: Creative Director passes A, B, C ran on Opus (claude-opus-5-5); build by the main session (Sonnet 5.5). Meshy credits 0. Artistic Reviewer off.
- New: Toy5.js, Toy5Set.js, Toy5Deer.js (opt-in setting.toy5; SceneEngine import and branch), v5/direction.mjs (49 shots, episode 45), v5/chars, storage/media/episode-45-cast-v5.
- Changed: pitched roof; new Santa face; wider and more varied cameras; decorated reindeer with planted-hoof walk; solid tree; open sack and a present for Mia, Nils, Aksel and Mormor. Story change: the team flies down to the yard, where the feeding and gifts happen.
- "pen them" in the feedback was read as "paint them".
- Delivered ONE preview: storage/media/previews/episode-45/preview-v5.mp4 (960x540, 170 s, sound present), copy in Downloads. v1-v4 kept. Working draft: draft-6 (cameras changed after it, checked on stills).
- Measured on the delivered build: foot slip median 0.000 m/s; hoof slip median 0.01 m/s; carrot about 8 cm from the mouth point; bright surfaces red/blue median 0.89 (0.78-1.18); whole frame median 1.06, 35% of frames outside 0.85-1.3 (blue night sky, red house and clothes).
- Left as they are: some faces hidden or turned (worst: shot 5 landing, 30, 45, 46); small head cuts of children at frame edges (shots 8, 40, 46, 47); quick head turns (up to about 700 deg/s, Santa 68-70 s); brief body closeness (74.4-76.4, 145.6-149.5 s); Santa off screen 23.3-25.4 s (reaction shot).
- Not run: check-all, hand-body and hand-world checks, lip check beyond stills.
- Git: nothing committed or pushed by this session for v5.

## 4K final of version 5 (8 Dec 2026)
- User: "proceed with 4k, intro, outro, thumpnails". Approval recorded (approve.mjs, fingerprint 78e0e5df3a329067c88e).
- Checks before render: clearance and motion nothing to report; quality flags only the planned dissolve at "To the door". Title and greeting checked on overlay stills.
- Render: 5100 frames at 4K in 511 s, 2 browsers; no black frames. Intro and end card added (180 s). Release gate: all 9 lines PASS.
- Files: storage/media/exports/episode-45/final/ (up-on-the-housetop-v5-FINAL-4k.mp4 and .srt, thumbnails A/B/C, PUBLISHING.txt, check-sheet.jpg).
- Not published, no version lock, not committed. The saved YouTube title/description in the app are old defaults and were left unchanged; use PUBLISHING.txt.
