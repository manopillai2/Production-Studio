# Ring Your Little Bells, Version 3 (episode 41): preview awaiting your review (1 Dec 2026)
Status: **Preview awaiting review.** Not approved, locked or published. No 4K, intro, outro, branding or thumbnails (preview-first rule). Versions 1 (episode 34) and 2 (episode 35) are unchanged.
Preview: `storage/media/previews/episode-41/preview-v4.mp4` (640x360, 24 fps, 139.7 s, song included). Plan: `v2/DIRECTION-PLAN.md` ("The Bells That Wake the Lights", kept as you asked, no new plan). Feedback: `v3/FEEDBACK.md`. Cameras and light: `v3/direction.mjs` (39 shots). Engine: `client/src/engine/Bells3*.js` (opt-in `setting.bells3`).
**Not watched or heard by a person or by me in motion with sound.** I reviewed contact sheets, close-up sheets and measurements; an Opus artistic reviewer saw stills only.

## Your 16 points: status
| # | Point | Status |
|---|---|---|
| 1 | Keep the concept | Kept (discovery, three bells, awakening lights, bridge, arch, dusk, star) |
| 2 | Art before zero Meshy | Asset tests: trees were the weak asset (V2: paper-like cones); rebuilt from a bough-built fir (code). Houses, bridge, arch, bells, scarves judged acceptable next to My World in sheets. **Meshy: 0 calls, 0 credits** (no budget was given for this project). Open: houses, snow and the bell shop are still code-built and simpler than a hand-modelled asset |
| 3 | Own identity | The bell stand, bells, village lane, footbridge and arch lead; the tree appears only from about 77 s (about 45% of the film at the end, as in the approved plan) |
| 4 | Facial animation limits | **Partly improved.** Real jaw, lip-rounding and cheek shapes now move the skin under the drawn lips (built from each character's mesh). Subtle. Still no tongue, no true lip closure, no per-angle correction. Documented in `docs/learnings/faces.md` |
| 5 | Validate the audio | `v3/audio-check.mjs`: 10/10 instrumental bell strikes sit on real onsets; 74/111 strikes on sung "ding/dong" have a bell onset within 60 ms (the rest ring with the voice); 44/44 lines have a present vocal. **Singer identity (Glow Girl as lead) is not proven by measurement**; stays an assumption you can judge by ear |
| 6 | Real grips | Handle no longer forced upright; close-ups per character checked; handle held across the fist. Measured earlier: handle within 2 cm of the palm. Not tested: every camera angle in motion |
| 7 | Free hands | Bent elbows, small beat sway, named poses (hand to heart, cupped ear, balance, open hand, pointing at the first lamp) |
| 8 | Educational accuracy | High: bell now 9-14 cm above the shoulder (was 5-9). Low: 3-4 cm below the hip line (a real 15 cm would need a squat, not done). Left/right: taught facing you, mirrored, with a hip turn (feet planted); the "right" swing is still small (about -0.1 m). Bell sizes now differ (red small, blue medium, green large). Final-chorus callbacks changed to high/low so left/right never flips |
| 9 | Planning inconsistencies | Shots 17 and 18 merged into one continuous shot with a hold. Boy sets off earlier (21 cm gap in V2 became clear). Acceleration/turns smoothed. Lights change gradually |
| 10 | Slow, immersive | 39 shots (38 plus a pick-up insert); several cameras moved so no rail, snowman or fence crosses a face |
| 11 | Materials and environment | Trees, brighter polished brass. Open: flat snow, bokeh behind the opening bell, simple house details |
| 12 | Internal tests | Done by measurement and stills: grips, high/low, left/right, head turns, camera distance, cut-off heads, singers facing camera, audio. Not done as separate motion clips: soft ringing, clapper, walk-while-ringing, hat and scarf clearance in motion |
| 13 | Model governance | See below |
| 14 | Permanent learnings | Written into faces, movement, scenes and music learnings and the INDEX (also the rule: check the camera, not the characters) |
| 15 | Stage 4 preview before any final render | This preview. I could not listen, so audio sync is by measurement only |
| 16 | Final implementation | Not done by design: **no 4K, intro or outro** until you approve and ask |

## Measured results (preview build)
- Bell against head and body: no overlaps (V2 had two under 1 cm).
- Head turn speed: worst about 320-330 deg/s at the walk start (50.5 s) and 240 deg/s at the left/right turn; V2 had 440-465. Target 200 not met everywhere.
- Camera closer than 0.55 m to a head: none. Heads cut by the frame: one close-up (girl, 21.7-24.3 s, hair buns only).
- Singers facing away on sung lines: remaining at 30-37 s (friends look at each other on purpose), 78-85 s (the tree reveal) and 93-98 s (the circle). Deliberate.
- Standing foot slide: about 0.13-0.15 m/s at turns (threshold 0.15).

## Faults still visible or unverified
1. Opening shot (0 s): flat orange wall behind the bell; the planned window bokeh is missing.
2. Shot 3b (8.5 s) shows the pick-up from behind Leo: the face is behind the stand.
3. Snow is smooth and flat in wide shots.
4. The "right" swing in verse 3 is smaller than "left".
5. Soft ringing, the clapper and the lamp/bauble timing were not checked in motion.
6. Whether the lead voice is a child, and who sings the layered lines, is unconfirmed.

## Models and tools
- Opus: one artistic review of the preview (agent record: claude-opus-5-5; stills only). The Opus creative plan from Version 2 was reused (no new plan).
- Sonnet: all building, checks and fixes. Meshy: 0.
- Checks added: `v3/check-v3.js` (movement), `v3/check-frame.js` (camera, framing, singers), `v3/audio-check.mjs`, `v3/views.js` (close-up sheets), `v3/probe-head.js`.

## Next
Your feedback on this preview. If you approve and ask for 4K, the final production (intro, outro, thumbnails, release gate) starts then.
