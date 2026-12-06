# Episode 40 "The House in the Old Oak": preview v5 (3 Dec 2026)
Preview: `storage/media/previews/episode-40/preview-v5.mp4` (640x360, 119.2 s, song included). No 4K. Meshy 0. Not committed.
Source: user feedback on v4 (`docs/feedback/2026-12-03-ep40-v4.txt`). Plan: Opus creative director, `DIRECTION-PLAN.md`. Direction: `direction.mjs`; engine `Oak6Rich.js`, `Oak6World7.js`.

## Feedback register
| # | User said | Done |
|---|---|---|
| 1 | Bunny shivers more somewhere, reduce it | Shiver only in 5 planned short bursts (0.5 deg, eased); ear twitch and camera float off in shots 1-12; none after 25 s. Not measured on screen (see open). |
| 2 | Tree top green in some shots, only wood in others | One canopy spec in all 43 shots. Contact sheet (every 5 s) shows leaves in every wide shot. Bare-wood percentage not measured. |
| 3 | Outside looks artificial | Terrain relief and haze, curved lane with lamps, village with lit windows and smoke, clumped forest, props, 1600 stars. Seen on the contact sheet; not scored. |
| 4 | Inside shots still cut on the left | Room widened (R 2.9), closed ceiling, door shut, no smartCut, lenses inside the room. Contact sheet shows walls filling the frame; frame-edge ray check not run separately. |
| 5 | Review with Opus director and restructure | Done (plan above). |

## Checks (check-all ep 40)
No failures. To look at, all unchanged from v4: shot 11 Leo's head at the frame edge in 1 of 3 samples; shot 30 short (1.12 s); 5-6 cm start-of-shot overlaps (shots 7, 10, 11, 12, 15, 41-43); shot 7 side-step foot slide ~1 m; shot 9 bunny head turn 1100 deg/s (gaze snap); head turns in shots 16, 19, 21, 26.

## Open / not measured
Plan checks E1-E12 were not all run as separate scripts: only the three standard checks plus one contact sheet were. Shiver amplitude on screen, bare-wood ratio and frame-edge rays are unmeasured. The last shot (crane into the canopy) ends on mostly leaves. Full motion was not watched.

## Learnings
Written to `docs/learnings/scenes.md` ("Treehouse (ep 40) V5") and INDEX.md.
