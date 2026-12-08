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
