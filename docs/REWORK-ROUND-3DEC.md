# Feedback round 3 Dec 2026 (user messages: ep 38 V5 notes, ep 39 V5 notes, "complete Where Is Santa", ep 41 hat/scarf, ep 40 interior)
Exact words: `docs/feedback/2026-12-02-*.txt`. Sonnet only, Meshy 0, no 4K, nothing committed. Previews are 640x360 with the song.

| Ep | Preview | Status |
|---|---|---|
| 38 Little by Little | `storage/media/previews/episode-38/preview-v6.mp4` (direction `projects/ep25-27-little-by-little/v6/direction.mjs`) | Shots 3,4 (Daddy one steadying hand), 5 (Mommy's hands un-crossed), 6 and 17 (heads in frame), 9 (baby in frame), 11-12 (further back), 13 (centred), 22-23 (floor switch replaces the remote hand-over), 25 (girl no longer in front of the tree), 31 (star held by its stem), 32 (both hands around the baby, girl faces the tree), 40-41 (gentle baby smile). Open: screen-space X check still flags standing-arm overlaps on side views (confirmed by eye only); Daddy's grip on the baby measured 11 cm palm-to-bone-point, not 0-contact. |
| 39 Christmas Tree | `episode-39/preview-v6.mp4` (`projects/ep21-23-christmas-tree/v6/direction.mjs`) | Shots 1-8, 25, 30-33 zoomed out; kitten basket moved beside the tree outside the boughs from the first clue (shot 13/26) and the kids run to it (28); Mira no longer behind the armchair (33); Leo awake in 36-37. Open: climb-in to the train and stroking not re-measured; no sofa-hiding check beyond shot 33. |
| 41 Ring Your Little Bells | `episode-41/preview-v6.mp4` | Hat and scarf placed after the final head pose (error 0.83 head radii / 59 deg -> 0 / 0, `v3/check-dress.js`). Not re-watched in motion. |
| 40 Treehouse | `episode-40/preview-v3.mp4` (`projects/ep24-orange-peel-prayer/v3/direction.mjs`) | Interior shots: smart cutaway + inside shell, no sky/snow in frames 13-23, 32-42. Window/door still show the night by design. Open: collision test, rope contact, small children in the lift shots. |
| 42 Where Is Santa? (v5 build, 3 Dec) | `episode-42/preview-v3.mp4` (`projects/ep33-where-is-santa/v5/`, report `V5-REPORT.md`) | Brief 45 hiding measured and fixed, 47 pat gap 4.2 cm; 43 checked by eye, 44 clean. NOT done: 46 reindeer anatomy (needs Meshy approval), 48 tree. |

## Re-measurement after the restart (3 Dec, camera obstruction `tools/preview/check-camera-obstruction.js`)
- Ep 41 preview-v6: 1,676 frames, no blocked frame, no hidden head (clean).
- Ep 39 preview-v6: 1,410 frames, no blocked frame, no sofa-hiding; one hidden head: Little Leo 52.79-53.21 s (0.4 s). Not fixed (no new user feedback on 39; ep 39 was not approved for 4K).
- Ep 38 and 40: 4K finals delivered (see WORK-IN-PROGRESS.md). Ep 42: preview-v3 (V5-REPORT.md).
