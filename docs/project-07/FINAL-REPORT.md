# Project 07 — "My Little Home" — Final report (28 Nov 2026)

Status: **Awaiting User Review.** Not approved, not published.

## Videos
| File (in `storage/media/exports/episode-18/final/`) | Size | Length |
|---|---|---|
| `My-Little-Home-4K.mp4` (3840×2160, 30 fps) | 149 MB | 2:44.6 |
| `My-Little-Home-1080p.mp4` (downscaled from the 4K) | 50 MB | 2:44.6 |
| `captions.srt` | | |

Checked: both files have 4,939 frames, loudness −16.3 LUFS (the song measured −16.3 on the earlier 1080p comparison). Frames from the 4K file were reviewed every 4 s plus selected full frames.

## Delivered
- Project 7 (database id 18), approved lyrics (25 lines), the user's song "What Is This?" with word-level timing and an 89.1 bpm beat grid.
- Characters: Mommy and Little Leo (new, rigged, walking and running clips).
- Three rooms (engine-built), six learning objects: sofa and bed (Meshy), TV, fan, fridge and cup (engine-built, with working screen, blades, door and hand-held cup).
- Supporting and decoration: TV stand, bedside table and lamp, fridge food, counter, rugs, windows and curtains, wall art, shelf, teddy bear, potted plant, fruit bowl.
- Storyboard: `STORYBOARD.md` (32 shots). Direction: `direction.mjs`.

## Meshy: approved vs used
| | Approved | Used |
|---|---:|---:|
| Paid calls | 25 | 18 |
| Credits | 324 | 247 |
Balance after: 1,928. Detail in `EXECUTION-LOG.md`.

## Quality checks
- Automated overlap check on all 32 shots: 28 clear; the 4 flagged were three sofa shots and the bed shot. Seated feet through the floor were fixed and re-measured on the first sofa shot. The remaining flags there are people resting 5 cm into the soft cushion / pillow.
- After later fixes, the shiver, sip and hooray shots were re-checked (clear). The two outro sofa shots were checked by eye only after the sofa fix.
- Contact sheets after each round, close-ups of singing, blinking, sleeping and sipping, review of the rendered files.

## Defects found and fixed
Clothing lost from character prompts · yellow/olive patch around singing mouths · backs to camera at TV, fan, fridge · gestures never playing over held postures · seated legs through the floor · cup stopping at the chest, then hand covering the mouth · eyes open while asleep · camera seeing over walls and past the floor · footboard hiding the child · TV and fan out of frame · hands in the child's hair when cheering · Mommy cut off during the walk · 4K renders mislabelled 1080p.

## Learnings applied (Projects 5 and 6)
Kids-first rules (one action, one object per shot) · calm tempo and clean cuts, still camera on spins · engine-built moving objects · gestures in medium/full shots · named object in frame · soft elbows and knees · mouth layer and blinking · word-timed actions · clearance checks · detached renders.

## New reusable studio capability
Room builder; TV, fan, fridge, cup, nightstand, blanket, seat points; held props with reach-to-mouth; 13 home moves with kneel/sit/lie postures; `camera.include`; sleeping eyes; 4K export; fixed Meshy prompt fitting.

## Known limitations
- In the sleeping shot, the white fold of the bedding stands up in front of Leo's chin.
- A faint skin-tone patch around the mouths shows in extreme close-ups (not noticeable at normal shot size).
- Faces blink, sing and sleep; no other expressions. Lip shapes come from spelling, not recorded phonemes.
- Singer roles follow the lyric labels; the voices were not separated by ear.
- Mommy has only thumb and middle finger bones.
- Judged from frames: motion and rhythm have not been watched in real time. Please watch the video once.
