# Where Is Santa? Version 3 (episode 37): report

Status: **awaiting your review.** Not approved, not version-locked, not published. Versions 1 and 2 are unchanged.

## Deliverables
In `storage/media/exports/episode-37/final/`:
- `Where-Is-Santa-V3-4K.mp4`: 3840x2160, 30 fps, 2:34.17 (5 s intro + 2:24.17 song + 5 s end card)
- `Where-Is-Santa-V3-4K.srt`: captions, shifted for the intro
- `screenshots/`, `V2-vs-V3-comparison.jpg`

## Feedback register
| # | Item | Status | What changed / what remains |
|---|---|---|---|
| 1 | Premium reindeer | Done, with limits | New Meshy model with a four-leg rig, fitted harness, collar and bells, jaw, ears, blinking lids, hay. No eye-direction movement and no fur simulation. |
| 2 | Trees and foliage | Done | All firs and the great tree rebuilt from boughs with snow pillows; new baubles and star. Very close up, needle sprigs still look like flat strokes. |
| 3 | Faces at 1:12, 1:26, 2:10-2:18 | Done | Reverse shots toward the faces; finale restaged to face the viewer. A few shots still show Mommy large in the foreground; at about 2:05-2:06 Mommy's face is cut off at the top. |
| 4 | Santa's hiding | Done, measured | Santa waits further back, hay rack moved, feed hatch in the wall. Eye-line raycast on the final direction (song time): neither child sees any of 9 body points from 48.8 to 76.7 s (video 0:54-1:22). From 76.7 to 84 s (video 1:22-1:29), after he steps to the hatch, his left shoulder shows, and his head for under 1 s. |
| 5 | Pat | Improved | Mitten reaches through the hatch, shot from Santa's side. Mitten-to-reindeer surface gap measured 4-24 mm (plan target 5 mm: met only in part of the goodbye pat). Wrist and elbow angles not separately measured. |
| 6 | Faces and lip-sync | Partly done | Mouths now follow each measured word, closed in gaps, children 20% wider. Sync correlation on the rendered file was NOT measured. The eye-iris trial was not built. |
| 7 | Branding | Unchanged | The faint middle-left watermark is part of the channel package (intended). |
| 8 | Model routing | Done | No new Opus planning; the existing Opus plan (`DIRECTION-PLAN.md`) was built on Sonnet. |
| 9 | Internal QA | Partly done | See below. |
| 10 | Learnings | Done | `docs/learnings/movement.md`, `scenes.md`. |
| 11 | Deliverables | Done | This report. |

Not built from the plan: the palm nuzzle at the goodbye, the "family portrait" with Mommy kneeling exactly as drawn, the 0.5 m/s walk limit (peaks of 0.5-0.7 m/s average per walk remain).

## Singer map
Unchanged from Version 2 (`../v2/SINGER-MAP.md`): Mommy sings all 32 lines; the boy joins lines 9, 15, 19, 21, 25, 27, 29-32; the girl joins lines 15, 19, 21, 25, 27, 29-32. The others listen and react. Several of Mommy's solo lines play over picture inserts where she is not on screen, as the plan describes.

## Creative self-review
Method: a muted viewing of still frames (every shot, plus extra frames in the changed sections, and a sheet from the finished file). **No continuous full-motion viewing and no listening with sound was done.**
- Story: the clue trail still reads without sound; the finale "he is behind you" gag is visible.
- Strongest: the reindeer, the tree, the face-forward goodbye.
- Weakest: the finale "Black boots!" shot (about 1:59-2:00) does not show the boots clearly: Santa is at the right edge and branches cover part of the picture; "Santa peeks" (0:39 in the video) is mostly wall; the toy shop and house models stay simple.
- Fixed after the first 4K render: the sleigh filled the screen at about 1:44 (video); the shot was moved and the film re-rendered. The re-render stopped once for low memory and was resumed from frame 2,800. The finished file was checked with one frame every 2 s, closer around 1:40-2:08.

## Checks
- `check-all`: clearance and motion clean; quality notes three short shots (0.85, 1.08, 1.16 s).
- `v3/check-v3.js`: no hands in faces. Head turns faster than 140 degrees per second occur in short moments (many during walks and hidden moves); not reviewed one by one.
- `v3/check-v3.js` also: fastest head turn 406 degrees per second (Santa, about video 1:29; not checked in motion). Santa's three large foot "slides" (48.8, 112.4, 114.6 s) are scripted jumps to a new position.
- `v3/check-front.js`: 30 flagged samples, in "A glow at the window", "Footprints in the snow", "Santa peeks" and "The toy shop window" (close framing by design; the sleigh fault no longer appears).
- `anatomy.js`: wrists 0% over the limit; forearm twist at most 74 degrees (limit 100), no worse than Version 2.
- Finished file: 3840x2160, 30 fps, 4,625 frames, decodes cleanly, -16.2 LUFS. Release gate: 9 of 9 passed.

## Usage
- Meshy: 3 paid calls (preview, image-to-3D, rig), about 38 of the 150 approved credits (the studio's estimate counter shows 63).
- Models: Opus creative director for the plan (claude-opus-5-5); build and checks on Claude Sonnet 5.5.

## Dependency to keep
The film loads the reindeer from character card 168 (`storage/media/cards/168/`). It is not saved to the asset library yet; do not delete or regenerate that card.
