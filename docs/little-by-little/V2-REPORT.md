# Little by Little, Watch It Glow! — Version 2 correction report (29 Nov 2026)
Status: awaiting user review (not approved, not published). Version 1 is unchanged and recoverable (`episode-25/final`, engine frozen in `client/src/engine/glow1/`).
Meshy: **0 calls for Version 2** (all assets retained; the approved Christmas Kitten reused). Project total stays 15 calls, about 190 credits (Version 1).

"Verified" means measured over the whole film on the posed models (`check-*.js`) and/or seen in frames. The 4K file was checked after rendering (format, loudness, no quiet gap, decode, all 61 shots); pictures in `v2-before-after/`. Motion feel and sound need the user's eyes and ears.

## Correction register
| # | Time | Defect | Root cause | Correction | Evidence | Status |
|---|---|---|---|---|---|---|
| R1 | whole film | Hands turned/broken | palms assumed to face forward at rest (160–177° wrong on three characters, 39° on Mommy) | palm from thumb anatomy; wrist ±85° from neutral, bend ≤ 44°; exact palm placement | `check-hands.js` 0°; pose, clap and sequence sheets | Fixed; judge in motion |
| R2 | 0:37 | Shattered chin/face | separate normals per texture patch | smoothed normals by position | `check-chin.js`, `check-mouth.js` on all five | Fixed |
| R3 | 0:49 | Clothing stretching | upper-arm bones dragging chest/flank; arms lifted high | weight correction, collar-bone lift, lower gestures | before/after close-ups; 99th-percentile edge stretch still up to 8× at isolated armpit edges (Daddy at 2:13) | Much improved; not perfect |
| R4 | 0:52–58, 2:10–13 | Bodies in the tree | positions and leaning | body-volume push-out, branch-tip hanging | mesh check: no torso, head or leg inside the tree | Fixed (arms reach into branches by design) |
| R5 | choruses | Clap not clapping | palm/finger direction, solver | new clap, meets on the word | palm gap 2.2–3.9 cm at every clap word; three-angle sheet | Fixed |
| R6 | 0:21 etc. | Wrong singer | lyric tags trusted; no male voice in the song | girl sings 0:21 and the other former "Daddy" lines except two given to Mommy; Daddy mouths only in choruses | voice-similarity table (`voices2.json`) is weak evidence | Done; **please confirm by ear** |
| R7 | whole film | Oversized switch | teaching prop | removed; small hand remote | frames 1:21 | Fixed |
| R8 | whole film | Tree quality, early decorations | simple geometry; light string visible from the start | denser layered boughs, five greens, leader, skirted stand, metal bells, fabric bows; lights appear only when switched on; star only on top when placed | frames | Improved |
| R9 | 1:25 | Huge counting bulbs | emphasis by size | bulbs barely larger than the others, small numbers, gentle glow | frames | Fixed |
| R10 | whole film | Carpet too big, plain room | staging | smaller woven pink carpet with fringe; bookcase, frames, clock, trim, beam, candles, flames, quilted cradle | frames | Improved |
| R11 | 1:41 | Star lifting | hand placed through the star | reach under, palm up, star follows only once the hand is under it | sequence T10 | Fixed |
| R12 | 1:46–52 | Lifting the baby | hand direction, speed | kneel, hands under the seat and against the body, slower lift, baby looks and laughs | support hands within 1 mm; T11 | Fixed |
| R13 | 1:54 | Star transfer | Daddy could not hold both | Mommy guides it into the baby's hands; Daddy keeps both on the baby | T12 | Fixed |
| R14 | 2:08–14 | Baby placing the star | hands, face, tree | anatomical hands against the star, never in the face, baby outside the tree | baby palms 6–15 cm from the star centre (radius 12 cm); T13 | Fixed |
| R15 | 1:32–35 | Silence | my added bar fell to −65 dB | song's introduction used instead | no window below −32 dB | Fixed |
| R16 | 2:23–30 | Disconnected, thin sound | quiet insert; identical reactions | full introduction music; individual celebration timeline | T14 | Fixed |
| R17 | 2:34–55 | Sitting | wrists, poses | corrected hands, lap rest | T14 | Improved |
| R18 | 2:58 | No joy | static moods | five different looks, laughs, brows | frames | Improved |
| R19 | final chorus | Wrists | R1 | same gestures with correct palms | frames | Fixed |
| R20 | whole film | Emotion | mouth and lids only | moving eyebrows, surprise and laugh mouths, gaze plan per character | close-ups | Improved; **brows move subtly; no cheek deformation** |
| R21 | whole film | Materials | flat-patch shading, no reflections | smooth shading, reflected warm room, better metals and fabrics | close-ups | Partly: no new skin, hair or fabric textures |
| R22 | whole film | Lighting | simple | reflections, brighter tree lights, fire flicker, window and lamp light | frames | Partly: **no true bounced light or ambient occlusion in this engine** |
| R23 | listed times | Camera | framing | new framings for lights, switch, star lift, transfer, singer visibility, ending | contact sheets | Done |
| R24 | ending | Simple exterior | — | upper window, timber trim, shutters, roof snow, lantern path, fence, forest, hills | frames | Improved |
| R25 | 3:07–23 | Long branding | end card from last line | family and baby first; card only in the last 4.5 s | frames | Fixed |
| K1 | whole film | Family kitten | — | reused approved kitten: watches, walks, sits, rubs, hops once, curls up asleep; away at the star close-ups | no overlaps (except the intended rub); never cut by the frame bar one rub frame | Done |

## Permanent engine improvements
A joint validation (`check-hands.js`, wrist limits) · B character checks to run before use (`check-hands`, `check-mouth`, `check-v2`) · C gestures with palm and finger directions (`GlowStory.js`) · D face check and normal smoothing · E clothing weight correction and stretch measure · F tree push-out, hand-in-face, mesh tree check · G exact hand placement, reach lean, transfers, lifting · H voice map with embedding check · I mood, brows, gaze per character · J objects as functions of song time.
Limits: the engine is project-specific (the stage engine); items are not yet part of the app's character approval screen.

## Not fully achievable with the current assets and renderer
Cloth simulation, corrective cloth shapes; cheek and jaw deformation; true global illumination; new skin/hair textures; fur. These need modelled face and cloth shapes (for example in Blender, not installed) or regenerated characters (Meshy, needs approval).
