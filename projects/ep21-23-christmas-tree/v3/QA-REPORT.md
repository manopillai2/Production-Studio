# Version 3 quality report (29 November 2026)

Video: project 12 (episode 23). Direction: `../direction-v3.mjs` (from `make.py` + `overrides.js`). Status: Awaiting User Review.
Method: automatic checks plus sampled frames (every shot at several moments, close-ups, short frame sequences). Sound and real-time motion were not heard or watched.

## Issues found and corrected
| Time in video | Issue | Correction | Verified |
|---|---|---|---|
| all | Grainy, painted faces; no eyebrows or lids | Studio-built characters (`Toon.js`) on the same skeletons | close-ups |
| all | Same expression on both characters | Timed expressions per character per shot | frames |
| all | Girl's fingers stretched (stray finger bones) | Hands follow the forearm where finger bones are unusable | frames |
| all | Curls poked through hats | Curls under the hat removed | frames |
| about 1:00–1:08 | Steam puffs covered Leo's face in head-on ride shots | Puffs off in those shots | frame |
| about 0:11 | Girl facing away on "Hear that jingle?" | Turned toward the viewer | frame |
| 3 shots | Upper body vanished: a look-at target was a name | Numbers used; engine now ignores invalid targets | all 34 shots |
| several | Eyebrows tilted the wrong way (cross look) | Tilt direction corrected | motion frames |
| about 1:25 | Sleepy and affectionate faces read as annoyed | Expressions softened | frames |
| about 0:20 | Head cut off (version 2) | Both heads included in camera framing; new head-in-frame check: none cut | automatic |
| about 1:09 | Shoe under the train (version 2) | Closed side boards on the car | final video |

## Known weaknesses (not fixed)
- Characters look like smooth vinyl toys: clothing has no real folds, hands are simple, hair is repeated curls.
- Body movement uses the same move library as version 2: no new anticipation, follow-through or walk work; foot sliding was not measured.
- The hand and prop contact check (`clearance.mjs`) was not re-run for the new, larger shapes.
- The kitten is still a still model: breathing, blinking, ear and tail movement are shape changes; no paws or whiskers move.
- The Christmas tree is the version 2 model with added ornaments; branches do not move; curtains do not move.
- No true global illumination, area lights, film-quality skin scattering or fur: not available in this renderer on this laptop.
- Some shots show a character from behind or in profile while looking at an object.
- Shot list and camera work are largely version 2's.
- Several two-person shots are wider than in version 2 (both heads are kept in frame), so faces are smaller, for example the bell reveal near 0:20.
- Leo's eye looks odd from a steep side angle (about 1:26, stroking the kitten).
- Older projects were not re-rendered to confirm they are unchanged; every new feature is switched on per shot.

## Target scores
The brief asks for 9/10 or more. No score is assigned here; the weaknesses above suggest several categories will not reach 9. The user judges from the video and `compare/`.

## Final file checks
- `storage/media/exports/episode-23/final/Whats-Beneath-the-Christmas-Tree-v3-4K.mp4` + captions.srt (copied from episode 21: same song and lines).
- 3840×2160, 30 fps, 117.57 s, 3,527 frames, 275 MB, −16.0 LUFS (peak −2.7 dBFS), full decode without errors; render 2,112 s; no page errors reported.
- Checked in the final file: 34-frame contact sheet; 0:20 head whole; 1:09 no shoe under the train.
- Comparison: `compare/v2-vs-v3.mp4` (version 3 sound) and `compare/v2-vs-v3-stills.jpg`.
