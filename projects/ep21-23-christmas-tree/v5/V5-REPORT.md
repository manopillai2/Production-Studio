# "The Lantern Tree" (episode 39, Version 5, a new work): build report, 2 Dec 2026

**Preview awaiting review.** File: `storage/media/previews/episode-39/preview-v4.mp4` (640x360, 24 fps, 117.58 s, song included; v4 = after the Opus-review fix round; v1 is the superseded polish film). Contact sheets: `v5/review/preview-sheet.jpg` (video frames), `v5/review/sheet-43-shots.jpg` (all 43 shots, mid-shot). No 4K, no channel package, not approved, not committed. Meshy credits used: 0.

## What was built (plan "The Lantern Tree", 43 shots to the song's word times)
- Place and look: moonlit glasshouse (iron frames, glass, terracotta floor, lanterns, snowy garden outside) with one 6.4 m fir whose lowest boughs sweep to the floor as a dome den; cream quilted floor; trunk with root flare and two back roots; knitted nest. No living room, wallpaper, fireplace, rug, window or hats.
- Outfits: `mira_den` (lilac knit) and `leo_den` (periwinkle sleepsuit), same faces and names, jaw and wide child mouth, word-timed mouths.
- Props: cobalt box, long persimmon box, silver bell, cream/blue lacquer train with headlamp spot, kitten nest; bulb groups with wake cues (25.64, 26.86, 28.32), bloom on "night" (35.74), dim from 88.4, star points 99.9-101.9, coda glow fading.
- Structure OUT-IN-OUT-IN-OUT-IN-OUT with four exterior "lantern tree" shots (1, 14, 27, 43) and two clue shots through the back gap (15, 28).
- Files: `client/src/engine/Den.js`, `Tree5Fir.js` (`dome`, `gap`), Toon ids in `Toon.js`, hooks in `SceneEngine.js`; `v5/direction-lantern.mjs`, `v5/check-den.js`. Reused: Xmas5 gift/bell/train, Tree5Pet kitten layer, Xmas5Perform word mouths.

## Measured (check-den.js, 10 fps frames, final direction)
- Dome: underside tips by radius: r 0.5 = 5.7 m, 1.0 = 4.8, 1.5 = 3.9, 2.0 = 1.48, 2.5 = 0.0 m. The plan's profile (0.97 m at r 2.0) was NOT reached; all shots keep cameras and children at r <= 2.3. PASS for "free interior", FAIL against the plan's numbers.
- Singer faces: in frame and <= 50 degrees: angle PASS (none over); in frame FAIL: Leo 36.6-37.0 s; Mira 40.4-42.4, 52.0-53.4, 66.7-70.1, 92.2-95.6 s. Smallest face 11% of frame height PASS (>= 8%).
- Listeners' jaw <= 0.1: PASS (none flagged).
- Heads cut by the frame: FAIL in many close two-shots (Leo and Mira around 9.4-11.3, 16.6-20.1, 25.6-29.1, 40.4-43.9, 47.7-53.4, 85-95.6, 100-107 s).
- Camera >= 0.55 m from heads: PASS. Camera >= 0.2 m from needles: FAIL at 21.8-25.5, 74.0-75.8, 102.0-103.7 s (camera inside foliage).
- Kitten sightline from Leo 0-79.4 s (proxy: trunk, root flare, roots): hidden throughout, PASS.
- Head speed: Leo 220 degrees/s (77.6 s), Mira 256 (8.4 s): FAIL (limit 200).
- Frozen-frame proof: three frames of episode 30 (10, 60, 100 s) were pixel-identical between the committed engine and the polish-build engine (hash compared, worktree and second server, removed afterwards). NOT repeated after Den.js was added, and episode 23 was not tested; the Den hooks only add an item builder that returns null for old types, new toon ids, and one extended condition.
- check-all 39 and anatomy.js were run only on the superseded polish film (quality: 5 notes, no failures); not re-run on this film (memory pressure killed the background run). Not measured: lean/clap/bell/shake/lid/stroke/back-hand/shoulder contact gates (check-events.js crashed and was not repaired), skin L*, palm facing, whisker trace, sleepy sign, hand on the root, mount of the train (hidden by the cut, as planned).

## Honest open faults (look at these first)
1. Many shots are very tight: two characters and cameras share a den only about 2.3 m wide; heads are cut at the frame edges in about a third of shots.
2. Three shots have a camera in the needles; several shots show a bough crossing the lens edge.
3. The train rides on straight keyed segments, not a constant-speed spline; headlamp is a SpotLight, unmeasured.
4. The curtain bough lift is a swinging bundle; Mira's hand to the grip was not measured. The long box opens its lid (no drop-front ramp: cut-line).
5. Trunk and roots read as large brown shapes in close-ups; hair without hats looked fine on stills.
6. Not heard: singer identity and every sound judgement are unverified (I cannot hear audio).

## Flags for the user
Mira is tagged "mommy" and treated as the big sister; Leo sings only the chorus hooks; singer identity unverified by ear; the kitten stays in its hollow (in frame in the lullaby shots). Opus review was not called by this session (the main session does it).

## Models
Build session: Sonnet (claude-sonnet-5-5). Opus plan by the creative director (earlier). No Haiku helpers. No Opus review call from this session.

## Fix round after the Opus stills review (preview-v4)
Done: needles nearer than a cut-away distance are not drawn (clipping plane per frame), so no camera is in foliage any more (check: boughs none, was 3 ranges); cameras unclamped to r 3.3; Leo now sits in the train in shots 23-26 (equipment index bug); act 3 restaged with the camera through the back gap, children facing the nest (faces and kitten visible in 33-35); peak 4 from the 3/4 back side, Leo no longer hunched; climax is a single of Mira at eye height; long box carried low (bow no longer on the face); bulbs 2.7x bigger, outside lantern halo, per-act grades (act 4 darker and cooler, nooks 0.45), warmer quilt with darker honey stitching; shot 4 tilted to show faces and ceiling. Sheet of all 43 shots looked at.
Still failing (measured on v4): heads cut or faces out of frame: Mira 15-20, 25.6-29.1, 40.4-43.9, 47.7-51.9, 66.7-70.1, 88.3-95.6, 100.9-101.9 s; Leo 36.1-37.0, 92.2-95.6, 100-101.9, 103.8-106.8 s (singer face out: Leo 36.4-37.0, Mira 40.4-42.4, 66.7-70.1, 92.2-95.6 s); head speed Leo 500 deg/s at 65.1 s (train shot 25), Mira 256 at 8.4 s. The trunk still splits the frame in several shots; exterior shots 14, 27, 43 glow only slightly; shot 2 looks cyan with floating needle tips; both children's sweaters still share the star band. Not run: contact gates (events script ids fixed, not re-run), check-all 39 and anatomy on this film, frozen-frame proof for episode 23 and for Den.js (memory and time).
