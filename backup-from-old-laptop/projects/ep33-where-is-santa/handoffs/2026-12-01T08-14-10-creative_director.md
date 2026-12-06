# Handoff 2026-12-01T08-14-10-creative_director

| Field | Value |
|---|---|
| Project | projects/ep33-where-is-santa |
| Version | v2 (episode 36) |
| Task id | 2026-12-01T08-14-10-creative_director |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | Plan Version 3 of Where Is Santa? as a targeted rework of Version 2 (episode 36). Keep what works in V2 (story 'The Surprise We Share', village, flight, tree bands, pat, finale). Fix its weaknesses listed in v2/V2-REPORT.md sections 6-8 (final chorus faces not visible, small lip-sync, Santa plainly visible in the yard, dark ending, sleigh filling a tracking shot, toddler walk speed, code-built reindeer and simple houses) and anything else you find in v2/screenshots and v2/compare. The user approved up to 150 Meshy credits for this rework (no more): decide whether any paid asset (for example a sculpted reindeer, sleigh or hero house) is worth it, with exact calls and credits (preview 3, image-to-3D 30, rig about 5), and the code-built fallback. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (copied from docs/learnings/INDEX.md "Always true"; they override anything below)
- CHANNEL PACKAGE for every new video AND every rework (user, 29 Nov): intro v2, brand lettering for rhyme name and greeting, bright watermark bottom-right + faint middle-left, end card B, captions shifted. See export.md "Channel package". Delivered videos change only when asked.
- Hands: never roll a hand from an assumed neutral; keep the bind pose and run `tools/checks/anatomy.js` against an earlier episode.
- Render 4K with `tools/render/export-segments.mjs` (fresh browser per piece), then `finish.mjs`; check late frames before delivery.
- Rework = new duplicated version + review table; see story.md "Reworking a delivered video".
- Kids first: few props, one action per shot, timed to the lyric word; named object fully in frame; nothing goes through anything.
- Use the user's song untouched unless they ask; move shots to the song, never the song to the shots.
- Delivered videos must not change: engine changes are opt-in per shot; freeze the old engine before a rework.
- "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) plus close-ups from the rendered file.
- Run `node tools/checks/check-all.mjs <episodeId>` before every export; check hands and gestures for every new character.
- Review the finished MP4 the way a viewer would. Fix every instance of a problem in one round.
- Keep a numbered feedback register and end with a status for every item, including partly done ones.
- A character never mouths a solo line the song does not support; keep the heard singer in the picture.
- Pets: calm diagonal-pair walk, arrive before they matter, out of frame at the emotional climax.
- Every rhyme is planned as a small film: story progression, singer map, per-character performance, varied choruses; Opus creative director for the plan; release gate must pass (story.md "Where Is Santa? Version 2").
- Creative plans (new and rework) come from the Opus creative director first; teaching actions, musical props, chorus purposes, scenery jobs and character arcs are measured gates before any render (story.md "Ring Your Little Bells, Version 2").
- Two sessions: message before every preview run as well as builds and renders (the preview tools collide).
- Singing characters face the camera on their lines; check the singing lines on the frame sheet (scenes.md, Where Is Santa V2).
- Render detached with other heavy apps closed; verify with the jobs table and ffprobe, not the log's error text.

## Studio standards (docs/standards/STUDIO-STANDARDS.md; open the sections you need)
## Philosophy
## Before animating (project → Release & Archive → Plan)
## Lyrics
## Music
## Characters, animation, contact
## Pictures and camera
## Cinematic storytelling (added 28 November 2026 on the user's instruction; applies to every rhyme)
## Character quality (added 29 November 2026, version 3 of the Christmas rhyme)
## Professional studio quality and artistic authenticity (added 29 November 2026 on the user's instruction; permanent)
## Engagement, emotion, stories
## Originality, rights, publishing
## Approval, preservation, incidents
## Money and safety
## Reference material to re-check periodically
## Channel package (29 November 2026)

## Files for this role
- docs/learnings/INDEX.md#Always true
- docs/standards/STUDIO-STANDARDS.md
- docs/standards/MODEL-ORCHESTRATION.md
- docs/learnings/story.md
- docs/learnings/scenes.md
- docs/guides/PRODUCTION-CAPABILITIES.md
- server/src/standards/libraries.js
- MY WORLD (studio /api/world, guide)
- projects/ep33-where-is-santa/v2/V2-REPORT.md (task input)
- projects/ep33-where-is-santa/v2/DIRECTION-PLAN.md (task input)
- projects/ep33-where-is-santa/v2/SINGER-MAP.md (task input)
- projects/ep33-where-is-santa/v2/direction.mjs (task input)
- projects/ep33-where-is-santa/v2/compare/V1-vs-V2.jpg (task input)
- projects/ep33-where-is-santa/v2/screenshots (task input)

## Project files
- cast.mjs
- check-santa.js
- CUE-SHEET.md
- cuesheet.mjs
- direction.mjs
- measure.js
- QA-REPORT.md
- setup.mjs
- state.json
- thumbnail.js
- music\accents.json
- music\beats.json
- music\env60.json
- music\phrases.json
- music\timing.json
- music\words-mix.json
- music\words-vocals.json
- v2\BRIEF.md
- v2\check-v2.js
- v2\DIRECTION-PLAN-sonnet-draft.md
- v2\DIRECTION-PLAN.md
- v2\direction.mjs
- v2\DIRECTOR-CONTEXT.md
- v2\SINGER-MAP.md
- v2\state.json
- v2\thumbnail.js
- v2\V2-REPORT.md
- v2\v1-review\world.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
A change list ordered by impact (what changes, where, why), a revised shot list only for changed shots, a singer-visibility plan for every sung line, an exact Meshy plan within 150 credits or none, and the risks. No re-planning of what already works.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
