# Bunny and Robin: The House in the Old Oak (ep 40), rework of preview-v1 (user brief 2 Dec 2026, Project 3)
Previous: preview-v1 (reviewed by the user). New: preview-v2 `storage/media/previews/episode-40/preview-v2.mp4` (640x360, with the song). Sonnet only (no Opus, no Haiku work); Meshy 0; no 4K; nothing committed.
Direction before the rework is kept in `v2/direction.v1.mjs`.

## Fixed (seen in rendered frames; contact sheets of draft-1..5)
- Window (items 29): spill/inGlow haze sprites, full frost disc and cross bars removed or capped; glass opacity 0.04, frost as a rim ring. Faces are visible through it at 0:08, 1:15, 1:45.
- Window opening: the sash now turns about its hinge and opens OUTWARD (it spun in the middle and swung into the children); latch moved opposite the hinge; the sill is a deep window seat.
- Robin (35/36): profile on the sill instead of its back; flies through the open window to a perch on the window seat (it hovered in air for 9 s before); shot 32 camera flies through the hole, not the wall.
- Opening (28): eye-level, bunny's face to camera, gaze to the house; crane starts close.
- Obstructions (31): railing built in segments and hidden on the camera side in cutaway shots; closing shots 41-42 are clear cutaways of all four with the tree.
- Hands (user's general complaint): 7 gestures/touches had the hand on the wrong side (shots 5, 7, 16, 21, 22, 23, 37) and were swapped; ribbon hands release at the bow.
- Lift (32): one continuous eased curve (was a 0.3 m jump and a stop at each cut); bunny steps into the basket; door opens before the children walk through.
- Ear twitch added to the bunny.

## Measured
check-frame.js on the final shots: Holly visible 70% of sung time (v1: 51%, gate 60%); camera-to-head >= 0.55 m everywhere; head cut only bunny 5.6-6.6 (crane shot 2) and Leo one frame each at 80.8 and 82.1 (shot 32); the earlier bunny cuts at 18.9-21.6 and 81.1-82.1 are gone.

## Still open (honest)
- Lift shots 10-12: cameras are now high enough to clear the railing but the children are small and partly behind the pulley post; faces at the rope are not clear.
- Shots 27-29 through the window: interior is dim, Holly's face small.
- Not run: anatomy.js, clearance.mjs, quality.mjs, motion.mjs, check-all, hands/gestures checks; no collision test of rope/basket/robin feet; hum and ribbon framing not re-checked; Holly facing "away" in shots 24 and 26 (listening profile).
- Bunny face is still the painted texture; the robin has no human mouth but beak sync is by notes/chirps only.
- Cannot listen or watch continuously: all timing is by measurement.

## Shared engine
None changed (only Oak6House.js and Oak6Perform.js, opt-in by episode 40). Learnings: docs/learnings/scenes.md "Treehouse (ep 40) rework".
Model use: Sonnet main only. No final 4K.
