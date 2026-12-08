# Ep 5 Orange Peel Prayer: 4K v2 (7 Dec 2026)

User's words: "...completely work on this and deliver me a 4K. Retain the existing version and made the 4K v2."

**File:** storage/media/exports/episode-5/final/Orange-Peel-Prayer-4K-v2.mp4 (3840x2160, 30 fps, 129.2 s with intro and end card, -16.6 LUFS, decodes clean) + .srt
**Version 1 kept:** Orange-Peel-Prayer-4K.mp4, thumb-a.jpg, thumb-b.jpg (shot data: shots-v6-backup.json). New thumbnails: thumb-v2-a.jpg (window), thumb-v2-b.jpg (by the tree).

## Feedback register
1. Girl's eyes mostly closed: FIXED. Open throughout except one short moment on "warm inside" (shot 41). Natural blinks remain. Same rule for Leo.
2. Mouth and jawline broken while singing: FIXED. Cause: the jaw drop moved chin skin over the lower lip. New faces holly9 / sunny9 without it. Checked on head close-ups.
3. Ribbon on the tree invisible / magical: REDONE. Bunny brings a large ready-tied bow, Leo takes it and places it on the front of the tree by hand; it stays visible in later shots.
4. Robin mixed into the wall before coming in: FIXED. Its perch was inside the side table; it now sits on top.
5. Floor "shattering" as the children walk out: FIXED (two floors at the same height). A faint seam where indoor and outdoor boards meet is still visible, without flicker.
6. Picture all orange / dull: CHANGED. Near-white lights, neutral grade, light-oak walls and floor; purple dusk sky kept.

## Build
build-v7.mjs on top of shots-v6-backup.json; engine opt-ins: Toon.js holly9/sunny9, actor.eyes9/close9; Oak6House floor9/pale9; Oak6Fir bow v9; Oak9 carry9/place9.

## Check results (final data unless noted)
- Hands in own body: 0 of 1878 samples. Hands inside other characters: none.
- Hands through objects, shots 20-23: one-sample brushes with the bow as hands close on it (shots 21, 22); Bunny's paws 2 cm in the bow (20); Leo's right arm up to 7 cm into the fir needles while placing (22). Elsewhere: background villagers and Leo's cord pull (shots 15, 38), as before (full run made before the last shot 22 position edits).
- Clearance: shot 22 clear on final data; full run (before the last shot 22 edits): bunny shin 2 cm (10), Leo/bunny touch (28), father/boy brush (39).
- Walking: background boy/mother feet slide up to 15 cm; Holly 9 cm (7) and 10 cm (24); head turns 220-350 deg/s (13, 14, 16, 20). Run before the last shot 22 edits.
- Camera: 1430 frames, none blocked. Framing: 9 small notes (frame-edge heads incl. Bunny in 22, repeated framing, one 1.1 s shot).
- Lip movement: median match 0.76; low lines are the bunny (does not sing) and line 16 for Holly (0.48). Run before the last shot 22 edits.
- Release gate 9/9 PASS.
- Seen in the final: robin's shadow greys the top of Bunny's head for a moment (about 1:19) and the robin crosses in front of Leo's face as it flies in.
- Not done: no real-time viewing with sound (frames and measurements only).

## Notes
Sonnet main session, no helper (the router suggested the Creative Director; the corrections were specific, so none was used). Learnings: faces.md, scenes.md, INDEX.md. Not published, not committed.
