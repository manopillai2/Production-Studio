# Ep 44 "Jingle Bells": execution log

## 7 Dec 2026: preview v1 DELIVERED
- Deliverable: `storage/media/previews/episode-44/preview-v1.mp4` (640x360, 24 fps, 147.6 s, 41 shots). Awaiting user review. No 4K, not published, not committed.
- Models that ran (ledger): main build Sonnet 5.5; Creative Director passes Opus (concept, performance, camera/light, shot list S1, S2); QA runner Haiku.
- Song: user's file untouched; words by faster-whisper (local venv); line 25 re-timed from vocal loudness.
- Cast: five local-builder characters in `storage/media/localai/jingle/` (not in My World). No Meshy, no credits, no Hunyuan.
- Engine: new `Jingle*.js` + `jingle-data.json`; one opt-in branch in SceneEngine.js (`setting.jingle`).
- Drafts: draft-1, draft-2 (internal).
- Measured before delivery (projects/ep44-jingle-bells/checks/): no hand/head overlaps between characters; no non-finite poses; lip-sync lead median 0.77, worst lead line 0.54, no mouth moving outside own words; red/blue 0.99-1.24, 0% clipped (measured before the last camera and cone edits); contacts cube-muzzle, ribbon, cracker, rein handover; obstruction only for people still indoors, one mug-handle case re-aimed.
- Shared check-all.mjs: nothing reported, but it measures little on a one-stage film (clearance: unverified).
- Known limits left in v1: lip flags for Bo (line 12) and Pip (line 24), who join those lines late; fast run frames show pony head 2.8 m/s; some singers in side view in shot 110; night stays bright because of the white-light rule; kneel/pat-the-snow action of shot 113 not built; the 106.4 dissolve in plan S2 is a plain cut; title and end cards appear only in a final export.
- Learnings applied: continuity (walks, no pop-in), white light, faces up close, all gates before delivery, lip-sync measured, nobody appears from nowhere, B5c thumbnail not yet due.
- New learnings: faces.md, scenes.md, local-ai.md, process.md, INDEX.

## 8 Dec 2026: version 2 "Moonrise Hill" DELIVERED (episode 46)
- Deliverable: `storage/media/previews/episode-46/preview-v1.mp4` (640x360, 24 fps, 147.6 s, 46 shots) = the user's "different version". Version 1 (episode 44, preview-v1.mp4) retained unchanged. No 4K, not published, not committed, characters not in My World.
- User feedback is recorded verbatim in `storage/media/previews/episode-46/feedback.jsonl`.
- Direction: Opus Creative Director passes (concept, performance, camera/light) merged in `v2/PLAN.md`; build Sonnet 5.5. No Meshy, no credits, no Hunyuan, no downloads.
- Cast: Santa, Fanny (9), Arlo (5), Tilly (2) from `v2/chars/build_cast.py` (MPFB, CC0) and Bramble the horse (`build_horse.py`), in `storage/media/localai/jingle2/`.
- Engine: new `Jingle2.js`, `Jingle2Set.js`, `Jingle2Ride.js`; one opt-in branch in SceneEngine.js (`setting.jingle2`). Version 1's engine files not edited; version 1 not re-rendered.
- Fixed before delivery: beard face shapes exported switched on; body shape showing through children's coats; horse jumps at the bank edge and lift-off; backs to camera in chorus three, "take the girls" and "crack".
- Measured: no hand/head overlaps; no non-finite poses; lip-sync Santa median 0.77, worst line 0.50; Arlo 0.72, Fanny 0.73; no mouth moving outside own words; 0% clipped; red/blue of bright neutrals 0.83-0.95 (whole night frames 0.60-0.77, moonlight blue). Final camera re-frame after the draft checked by frames, lips, light and motion; the obstruction and framing checks were run before the last camera edits.
- Known limits: Tilly lip correlation low (0.14-0.27) on four chorus lines where Tilly sings only some words; Arlo's feet slide up to 0.45 m/s on one walk; Santa often small or off screen on verse lines during horse and scenery shots; smooth plain look to horse, trees, haystacks and ridges; fur reads tinsel-like close up; Santa's mouth is small inside the beard; the toddler's face looks doll-like.
- Learnings applied: unique silhouettes, white light by day, faces up close, continuity by walks, lip-sync measured. New: local-ai.md (natural people), movement.md (horse on snow), INDEX.

## 8 Dec 2026: version 3 DELIVERED (episode 47)
- Deliverable: `storage/media/previews/episode-47/preview-v1.mp4` (640x360, 24 fps, 147.6 s, 46 shots). Versions 1 (episode 44) and 2 (episode 46) retained; their engine files and assets not edited. No 4K, not published, not committed, characters not in My World.
- User feedback recorded verbatim in `storage/media/previews/episode-47/feedback.jsonl`.
- Direction: Opus Creative Director, 3 parallel correction passes (v3/PLAN.md, PLAN-B, PLAN-C); build Sonnet 5.5. No paid generation, no Hunyuan.
- Changes from v2: bigger heads and eyes, catchlights, blush, bright costumes; Santa without glasses, shorter beard; red bay horse with bigger eyes, red harness, gold bells; green and red sleigh with garland; Christmas dressing along the road; goal spruce lights at 133 s; closer eye-height cameras; held smiles, bigger gestures, soft face light, brighter grade; Santa winks at the end.
- Engine: new `Jingle3.js`, `Jingle3Set.js`, `Jingle3Ride.js`; one opt-in branch in SceneEngine.js (`setting.jingle3`; another session's `setting.toy` branch kept). Assets `storage/media/localai/jingle3/`.
- Measured: no hand/head overlaps; no non-finite poses; lip-sync Santa median 0.77, worst 0.50; Arlo 0.72, Fanny 0.73; bright neutrals red/blue 0.83-0.94 (night whole frames 0.59-0.73, close shots against red cushions up to 1.38), 0% clipped. Light, obstruction and framing checks ran before the last camera and gaze edits.
- Known limits: Tilly's lips weak on four chorus lines; Santa off screen on verse lines in horse and Fanny shots; some singers side or back on in the snow, pushing and flight-wide shots; Arlo feet slide on one walk; horse, trees, haystacks and mountains smooth and simple; fur tinsel-like; the wink at 146 s is too far away to see.
- Learnings applied: unique cast, white light, faces up close, children's clothes, continuity. New: local-ai.md, scenes.md, INDEX.
