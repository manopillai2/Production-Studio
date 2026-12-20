---
name: visual-review
description: OFF (user rules 2 and 19 Dec 2026). Frame-by-frame AI review, only when the user explicitly asks for a review.
disable-model-invocation: true
---
Run only when the user asked for a review in their own message: one pass, for that delivery (CLAUDE.md rule 0c).

Tools (`<episodeId> <outDir>`): `tools/preview/shots.mjs` (frame per shot), `peek.mjs` (close-ups, `{face: 0}`), `evalpreview.mjs` (measurement scripts). Write outputs to the scratchpad.

Tile frames into one sheet at the smallest size that shows the problem. Check changed shots first, then one full pass.

Checklist:
- Nothing goes through anything, floats or slides.
- Hands: measure against anatomy and view close up (`projects/ep25-27-little-by-little/check-hands.js`, `check-gestures.js`) for every new character.
- Faces and singing mouth in close-up and medium shots; blinks.
- The action matches the lyric word; the named object is in frame; nothing important happens off screen.
- Every decoration, pet moment and pick-up the brief asks for is visible in a named shot.
- Only the heard singer mouths solo lines.

Fix every instance of a problem in one round. "Fixed" needs a measurement plus a close-up. Say what you did not check (for example full motion).
