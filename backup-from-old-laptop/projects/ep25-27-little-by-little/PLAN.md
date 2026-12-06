# Little by Little, Watch It Glow! — analysis and plan (29 Nov 2026)
Status: **waiting at the one approval checkpoint (Meshy calls)**. Nothing paid has been called.
Bunny Meadow Rhymes, English, ages 2–5, 3840×2160, 30 fps. Direction: Cinematic (family storytelling).

## Song (measured)
`songs/Twinkle (1).mp3`: 147.6 s (brief expected ~205 s), 95.7 bpm (bar 2.51 s), -16.4 LUFS. All 43 lyric lines present and matched. Original times: `music/timing-original.json`.

## Who sings (measured on the separated vocal; `music/singers.json`, `timbre.json`)
| Lines | Measured | Animate |
|---|---|---|
| Solo toddler lines 9, 10, 13, 14 | one distinct child-like timbre; the song does not separate toddler 1 from toddler 2 | alternate toddlers as written |
| Baby 24 "Ooh Ahh" (73.9 s), 33 "Yay" (102.7 s) | clearly distinct, ~450 Hz | baby |
| All "Daddy" lines | same range as Mommy's (median 248–349 Hz, no low voice anywhere, no distinct timbre) | **discrepancy**: user checks `music/daddy-lines-check.mp3` by ear; default below |
| Mommy lines | adult range | Mommy |
| Toddlers lines 3, 22, 23, 28, 34, 37 | no clear separate timbre | both toddlers |
| Chorus 5–8, 17–20; final 38–43 | group | parents and toddlers; whole family at the end |

Default for Daddy lines (if the user says nothing): lines 1, 12, 16, 31, 36 (median ≤300 Hz) Daddy sings; 21, 29, 30 (309–349 Hz, up to 413) Daddy acts them with his mouth closed to a warm smile and Mommy, in frame, sings. Limit: measurement cannot reliably tell a high-singing man from a woman.

## Music extension (user, 29 Nov: lengthen the music only, only where the direction needs it, for warmth)
New file; original untouched; vocals unchanged. Whole bars, backing taken from this song (instrumental regions or the vocal-free stem). Each join is checked; a join that can't be made seamless moves to the next gap.
| At (original s) | Bars | Warm moment it holds |
|---|---|---|
| intro, before 12.2 | 3 | snowy house; Daddy brings the tree in; the baby notices |
| after 53.6 | 1 | family admires the decorations |
| 63.7–65.9 | 2 | Daddy goes to the switch; everyone holds their breath |
| after 77.7 | 1 | baby's wonder in the glow |
| after 88.0 | 3 | Daddy kneels at the cradle, arms reach up, gentle lift, hug |
| before 97.7 | 2 | rising to the top of the tree, the baby reaching |
| 109.2–112.2 | 3 | joy: baby sees the star, claps; hugs |
| 135.7–137.6 | 2 | quiet together on the sofa |
| after 147.6 (ending) | 5 | slow pull back through the window to the snowy house; music box |
22 bars ≈ 55 s → about **3:23**. Exact cut times are set on downbeats when built; captions and actions use the new times.

## Direction
Intention: everyone has a part, even the smallest. The room's glow grows **little by little**: soft afternoon light → golden dusk with each ornament → lights on → warmest around the star.
- Motif: the baby's point of view from the cradle returns after each ornament (the baby's excitement builds in steps: look → smile → reach → kick and clap → giggle → pride).
- Chorus gesture (same every time, new angle): hands rise from low to high like a growing tree, three claps, twinkling fingers.
- One action per shot, clean cuts, still camera when characters move a lot, eye-level, faces front-lit.
- Climax (never shortened, one clear step per shot or held shot): lift → star handed into the baby's hands → baby holds it → raised, Daddy's two hands under arms and seat → baby reaches → baby's hands set the star, Daddy steadies → star stays → baby looks, understands, "Yay" → family reacts.

## Places (engine-built, new for this video)
1. Living room: tree on a stand (centre-right, topper height reachable from Daddy's raised arms), cradle left-front facing the tree, sofa on the back wall seating five, fireplace, large window with snow, curtains, **pink carpet** (user, 29 Nov), two lamps, a few gifts, decoration box. Open floor in the middle.
2. Exterior: snowy garden and warm house windows (opening and ending), also seen through the window.

## Cast (all studio-built in `Toon.js`, one art family)
| Character | Base | Work |
|---|---|---|
| Toddler 1 (girl, curious, bouncy, points) | approved "Holly" design | new Christmas outfit id |
| Toddler 2 (boy, gentle, careful, tiptoes) | approved "Sunny" design | new Christmas outfit id |
| Mommy | skeleton of approved Christmas Mommy / Mommy | **new** adult face, hair, clothes (smooth, replaces the felt look) |
| Daddy | adult skeleton, broader and taller | **new** |
| Baby (~1 year) | Little Leo skeleton (full finger bones), infant proportions | **new**: big head, short limbs, soft cheeks, romper |
Preview stills of all five are checked against these learnings before animation.

## Props (all engine-built)
Tree with stand and progressive decoration states, golden bells, silver bells, red balls, blue bows, candy canes, snowflakes, red/yellow/green/blue lights, light switch, golden star topper, cradle, decoration box.

## Inventory and Meshy (the approval)
| | Total | Reused | New |
|---|---|---|---|
| Characters | 5 | 2 designs + approved skeletons | 3 (code-built) |
| Places | 2 | 0 | 2 (code-built) |
| Educational props and key furniture | about 12 types | 0 | about 12 (code-built) |

**Recommended (A): 0 Meshy calls, 0 credits.** Reasons: code-built smooth faces with brows and lids scored higher in the user's review than generated dolls; generated characters have no brows or face bones (a baby needs them); progressive decoration, grips and the star placement need parts the studio controls.
**Alternative (B):** Meshy models for Daddy and Baby: 6 calls (2 previews, 2 image-to-3D, 2 rigs), about 76 credits; maximum with one retry of everything 12 calls, about 152 credits. Credit balance not checked (that is itself a call). Credit figures are from past runs.

## Engine work (all opt-in, delivered videos render the same)
Infant and male toon designs; carry/lift with two-hand support; hand-held ornaments (place the object, then bring hands to it); hand the star over; place on the tree and keep it; decoration state from song time; sofa seating and a baby on a lap; per-line singer routing.

## Delivery checks (from LEARNINGS)
`quality.mjs`, `clearance.mjs`, `motion.mjs`, `shots.mjs`; face crops at 15+ singing moments; frame sequences for walks and the lift; side views of every seat, hold and the star placement; captions .srt not empty; review the MP4; five-view review and issue table. Never approve or publish. Licence evidence for the song is still needed.
