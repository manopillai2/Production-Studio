# Ep 5 Orange Peel Prayer: 4K final (7 December 2026)
Approved by the user in their own message ("apply all this fixes and proceed with 4k the final output, including intro and outro"). Preview of this direction: storage/media/previews/episode-5/preview-v6.mp4.

File: `storage/media/exports/episode-5/final/Orange-Peel-Prayer-4K.mp4` (3840x2160, 30 fps, 129.2 s = 5 s intro + 119.2 s song + 5 s end card, 406 MB, -16.6 LUFS, decodes cleanly). Captions: same folder, .srt shifted by the intro.
Channel look turned on for this render (it was off before): watermarks, brand lettering, rhyme name at the start, "Merry Christmas!" at the end.

## Fixed after v5 (build-v6.mjs; engine options are opt-in)
- Shadow band on the girl's face (room shadows): heads no longer receive them.
- Girl silent in shot 29 and mouth shut on "cosy" and "robin": fixed.
- Head snaps in shots 20, 22, 23 (up to 1500 deg/s): gone.
- Arms in the indoor tree, trunk, railing and in other characters: moved apart; check-hand-world finds no hand inside another character.
- Boy half hidden in shot 4; overlaps in shots 28 and 30; village walkers' sliding feet reduced; walkers kept out of the lane trees.

## Check results and what remains
- Own body/head hand guard: opt-in on both children; check-hand-body on the final positions: 1878 samples, none over 1 cm.
- Camera obstruction, re-run on the final version: 1430 frames, no blocked frame, no lens inside geometry; the stretches with no person in view are the exterior, robin and closing crane shots. Quality (framing) re-run: only small notes (background villagers or the bunny at the frame edge, three same-framing cuts, one 1.1 s shot).
- Lip movement (singer): no sung line with the mouth mostly shut while the voice is loud.
- Remaining, measured: background boy's feet still slide up to about 15-19 cm; bunny's arms touch the window sill by a few cm (hidden low in frame) in shots 41-43; background mother/girl brush trees or lamp posts in a few frames (shots 25-27 and 43 had them removed); small touches between characters flagged in shots 22, 30, 39; held things (ribbon, cord handle) show as expected hits; head turns of 220-360 deg/s in shots 13, 14, 16, 20.
- Not done: nobody has watched the 4K file in real time with sound.

## Singer map
Holly sings all lines. Leo, the bunny and the robin do not sing; Leo and the bunny listen and act; the robin's beak moves only on taps and chirps.

## Creative self-review (muted viewing: frames of the preview sampled every second and of the 4K file, without sound)
Story reads without words: bunny arrives in the snow, the children see it, come out, lift it in the basket, welcome it by the tree, tie the ribbon, the robin comes to the window, all sway together, the camera leaves toward the moon. Faces are visible in the window and room shots; the shots at the gate (6 and 8) are bunny back views by design. Weakest: the background village family is small and its walk is stiff.

## Release gate and thumbnails
release-gate: 9 of 9 PASS. Thumbnails (B5c style, 1920x1080): thumb-a.jpg (window), thumb-b.jpg (by the tree), in the final folder; a third was dropped (back view). The user has not chosen one. Nothing published. Model: Sonnet main session, no helper. Not committed.
