# What's Beneath the Christmas Tree? (episode 39), Project 2 rework, 2 Dec 2026

Baseline: the user's reviewed preview-v1 (guessing-game direction, engine Xmas5*/Tree5*). The DB had been switched to the later "Lantern Tree" direction; v1 was restored by running a copy of `v5/direction.mjs` -> `v5/direction-v1fix.mjs` (original untouched), then targeted edits only. Preview: `storage/media/previews/episode-39/preview-v5.mp4` (the tool numbers it v5; made with `--feedback`, 37 shots reused from the final draft). Meshy 0, no 4K, no Opus/reviewer, not committed. Models: Sonnet only.

## Fixed (measured or seen on frame sheets)
- 15 Camera clipping (shot 29, 79.9-80.96 s): root cause was a camera key at yaw 2.4 with the cast turned 2.9 rad, i.e. the lens behind the back wall. Cast and camera now on the room side. New reusable `tools/preview/check-camera-obstruction.js` (needs `window.__THREE`, set in ScenePlayer.jsx): whole timeline at 1/12 s, 0 frames blocked, 0 near-plane, 0 empty frames. Head hidden only 20.87-21.04 s and 52.79-53.21 s (bell and landing train pass in front, 0.2-0.4 s).
- 16 Opening: Leo looks blue box -> tree -> box, mood wonder/curious/delight, left-hand reach toward the box.
- 17 Boxes: red 0.23x0.18x0.20, blue 0.27x0.20x0.21 m, carried at belly height; the box that floated in front of Leo's face in "What's inside?" is now set down.
- 18 Bell: rises out of the box and is taken into Leo's grip before the cut (carry added), no separate "yay" over it.
- 19 Sway: lean gain 0.7, singers stand apart so the tree shows.
- 20 Train: lands on the rug at the same place the ride starts; Mira invites with the correct hand, waves (shot 21) and claps (shot 23).
- 21/22/24/25 Kitten: basket moved right 20 cm (more room for Leo), the lullaby now stays where the kitten was found (no jump to the rug); children's walk path no longer crosses (Mira starts in front of Leo).
- Hands across the body: `point`/`present` now choose the hand on the target's side (helper HF); 6 of 7 were wrong before.

## Open (honest)
- Leo is still seated in the train at the cut (no climb-in animation exists for this ride); the cut is matched in place.
- Stroking contact (23) not re-measured: the clearance run crashed (TypeError in the page); the earlier clearance (before fixes) showed Mira/Leo overlap 5 cm in the walk (path changed since) and Mira's hand in Leo 5 cm in the rock shot (spacing changed since); neither re-run.
- Head-on-shoulder lean is small (gain 1.0 = about 14 degrees). Armchair is a foreground blob in the lullaby shots. Kitten blinks/ears only as the old pet model allows; breathing not added.
- Lip-sync/singer map unchanged (Mira all lines, Leo on hooks); not re-verified. Never watched in motion with sound.
- Preview tool needed `JS_TIMEOUT_MS` (added, default unchanged): the scene build exceeds 180 s on a loaded machine.

## Learnings
Written to `docs/learnings/scenes.md`, `movement.md` and one line in `INDEX.md`.
