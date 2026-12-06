# QA report: Ring Your Little Bells, Version 2 (episode 35), 1 Dec 2026
Status: **Awaiting your review.** Not approved, locked or published. Version 1 (episode 34) is unchanged.
**My assessment: a large step up in story and setting, but not yet at the premium standard you asked for. I recommend one fix round (list below) before approval.**

## Files (`storage/media/exports/episode-35/final/`)
- `Ring-Your-Little-Bells-V2-4K.mp4`: 3840×2160, 30 fps, 149.68 s (intro 5 s + song 139.68 s + end card 5 s)
- `Ring-Your-Little-Bells-V2-4K.srt`, `screenshots/` (10), `V1-vs-V2-comparison.jpg`
- Cue sheet: `v2/CUE-SHEET-V2.md`; plan: `v2/DIRECTION-PLAN.md`; brief: `v2/BRIEF.md`

## Chosen direction
"The Bells That Wake the Lights": the friends follow a bell sound to a stand outside the shop, take their own bells, cross a footbridge, pass a star arch and reach the great tree; ringing wakes the lamps, arch stars, tree colours and top star. Afternoon, sunset, then dusk.
Considered: bell shop then tree (A); six-zone village walk (B, too far to walk in the time); home to village (C, two sets); three musicians on one bandstand (D, a stage again); tree comes to life (E, one place); echo across a pond (the director's own, no destination). Chosen as A + story zones + character roles + a light touch of E.

## What changed
- **Setting:** snowy street with shop, stand, lamps, fences, snowman, frozen stream, footbridge, arch, large tree, falling snow, changing sky.
- **Characters:** walking, picking up bells, own roles and reaction delays, scarves and a hat for Glow Boy.
- **Bells:** new shape with lip, inner wall and clapper, colour per child, strikes on heard tones or sung words, settling.
- **Teaching:** high/low, stillness, soft ringing, a staged left/right seen from behind.
- **Faces and singing:** Glow Girl sings the lead lines; all three sing the layered "ding" lines; others listen.
- **Branding:** official intro and end card B.

## Checks performed
| Check | Result |
|---|---|
| Format and length | Pass |
| Soundtrack against your file (5 points, after the intro) | Match 0.9997 or better, no delay |
| Black or frozen frames | Only the 0.1 s opening fade; no freezes |
| Whole video, one frame every 2 s | Reviewed; faults listed below |
| High / low (video 45.7 / 47.0 s) | Reads clearly. Bell 5–9 cm above the shoulder; drop to low about 0.4 m (target at low "15 cm below hip" not met: about 3–4 cm below) |
| Hand to bell | Handle within 2 cm of the palm throughout |
| Walking speed, bells against heads | No failures |

**Measured failures that remain** (song time):
- Head turns of 440–465°/s at 17.9, 50.5 and 85.1 s (target 200).
- Bell almost touching the torso at 59.1 and 120.2 s (under 1 cm).
- Girl and Boy 21 cm apart (centres) at 6.7 s while walking: they may brush.

**Not run after the last build:** `check-all.mjs` (quality, clearance, motion) and the wrist anatomy check. An Opus artistic review was not run. **Nobody has watched or listened to the video continuously.**

## Faults I can see (video time)
| # | Time | Fault | Suggested fix |
|---|---|---|---|
| 1 | 72–75 s | **Left/right reads poorly.** "Left" is mostly hidden behind the bodies (bell moves only ~6 cm past centre; right moves ~28 cm) | Teach it facing the viewer, mirrored, or switch the bell hand for "left" |
| 2 | 90–94, 112–141 s | **The great tree looks like flat paper leaves up close**, with spiky blades at the base | Rebuild branches with finer needle clusters; fill the base |
| 3 | 13–19 s and later | Glow Boy's hat cuts into the hair (white flecks) | Raise and resize the hat, or drop it |
| 4 | 12–20 s | The bells at the stand look as if standing near the ground; the pick-up is not clearly shown | Taller stand with a closer grip shot |
| 5 | 98–101 s | Overhead circle shows only the tops of heads | Lower the camera |
| 6 | 94 s | Faces low in frame under the caption | Reframe |
| 7 | 116 s | Closed eyes look blank on Glow Boy | Shorter, softer eye-close |
| 8 | 63–70 s | Bridge crossing is small and distant | One closer shot |

## Limits and uncertainties
- The lead voice may sound adult; if so, say so and Glow Girl will stop mouthing the solo lines (one-line change).
- The mouth is painted and syllable-based: no jaw or cheek movement.
- Whether the layered "ding" voices are children, and the bell instrument's timbre, are unconfirmed.
- Glow Girl, Little Leo and Glow Boy are generated rigs: no cloth movement, limited arm reach.

## Models, Meshy, studio changes
- **Opus:** creative director run (transcript confirms claude-opus-5-5). Part of the build was also done while the main session was set to Opus; later work on Sonnet.
- **Meshy:** 0 calls, 0 credits.
- **Why Version 1 repeated old mistakes:** newest lessons sat in another project's folder; a single-stage template with no walking was reused; checks measured only physics.
- **Updates:** lessons in `docs/learnings/story.md`, `scenes.md`, `INDEX.md`; new measurements `v2/check-v2.js`. Shared creative-planning and model-routing changes were made by the other session.
