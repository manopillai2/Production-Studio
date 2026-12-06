# Handoff 2026-12-01T19-15-45-artistic_reviewer

| Field | Value |
|---|---|
| Project | projects/ep34-ring-your-little-bells |
| Version | v3 (episode 41) |
| Task id | 2026-12-01T19-15-45-artistic_reviewer |
| Assigned role | Independent Artistic Reviewer (selective) (agent `bunny-meadow-artistic-reviewer`, model opus) |
| Objective | Independent artistic review of the Ring Your Little Bells Version 3 PREVIEW (episode 41, 640x360, 139.7 s, song included; you cannot hear it). Look at projects/ep34-ring-your-little-bells/v3/review/preview-sheet.jpg (a frame every 3.5 s, shot numbers on the frames), closeups-faces-grips.jpg and closeups-teaching.jpg. Judge against v3/FEEDBACK.md (the user's 16 points), the V2 plan, My World and our best earlier films. Report: top 8 defects ranked, which are clearly fixable in the preview round, and what is already strong. Be concrete (shot number or time, what to change). Keep it under 500 words. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (copied from docs/learnings/INDEX.md "Always true"; they override anything below)
- LEARNINGS ARE UPDATED EVERY TIME (user, 1 Dec 2026; permanent): every new production, rework and round of feedback ends by writing each new lesson into the right file here (and the index), or by saying "no new learnings" in the report. Read these first; Opus helpers must too and say which ones they applied.
- PREVIEW FIRST (user, 1 Dec 2026; permanent, overrides any line below about when to render): every round ends with a low-quality preview (`tools/render/preview.mjs`); 4K, channel package and publishing files only after the user explicitly approves and asks. See export.md "Preview first".
- CHANNEL PACKAGE for every new video AND every rework (user, 29 Nov): intro v2, brand lettering for rhyme name and greeting, bright watermark bottom-right + faint middle-left, end card B, captions shifted. See export.md "Channel package". Delivered videos change only when asked.
- Hands: never roll a hand from an assumed neutral; keep the bind pose and run `tools/checks/anatomy.js` against an earlier episode.
- Render 4K with `tools/render/export-segments.mjs` (fresh browser per piece), then `finish.mjs`; check late frames before delivery.
- Rework = new duplicated version + review table; see story.md "Reworking a delivered video".
- Kids first: few props, one action per shot, timed to the lyric word; named object fully in frame; nothing goes through anything.
- Use the user's song untouched unless they ask; move shots to the song, never the song to the shots.
- Delivered videos must not change: engine changes are opt-in per shot; freeze the old engine before a rework.
- "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) plus close-ups from the rendered file.
- Hiding, foreground and anatomy measurements are re-run last, on the final direction; look at the finished file every 2 s (export.md, Santa V3 delivery lessons).
- Run `node tools/checks/check-all.mjs <episodeId>` before every export; check hands and gestures for every new character.
- Review the finished MP4 the way a viewer would. Fix every instance of a problem in one round.
- Keep a numbered feedback register and end with a status for every item, including partly done ones.
- A character never mouths a solo line the song does not support; keep the heard singer in the picture.
- Pets: calm diagonal-pair walk, arrive before they matter, out of frame at the emotional climax.
- Every rhyme is planned as a small film: story progression, singer map, per-character performance, varied choruses; Opus creative director for the plan; release gate must pass (story.md "Where Is Santa? Version 2").
- Creative plans (new and rework) come from the Opus creative director first; teaching actions, musical props, chorus purposes, scenery jobs and character arcs are measured gates before any render (story.md "Ring Your Little Bells, Version 2").
- Two sessions: message before every preview run as well as builds and renders (the preview tools collide).
- Singing characters face the camera on their lines; check the singing lines on the frame sheet (scenes.md, Where Is Santa V2).
- Before animating: asset quality gate (code-built assets next to our best character, close-up); emotional moments show faces; story sightlines are measured (scenes.md, Where Is Santa V2 review).
- Render detached with other heavy apps closed; verify with the jobs table and ffprobe, not the log's error text.

## Studio standards (docs/standards/STUDIO-STANDARDS.md; open the sections you need)
## Preview first, 4K only on explicit approval (added 1 December 2026 on the user's instruction; permanent)
## Learnings are updated every time (added 1 December 2026 on the user's instruction; permanent)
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
## Channel package (29 November 2026; final production only, never in previews)

## Files for this role
- docs/learnings/INDEX.md#Always true
- docs/standards/STUDIO-STANDARDS.md
- docs/standards/MODEL-ORCHESTRATION.md
- docs/learnings/scenes.md
- docs/learnings/story.md
- docs/standards/STUDIO-STANDARDS.md#Professional studio quality


## Project files
- check-bells.js
- CUE-SHEET.md
- direction.mjs
- PLAN.md
- prepare.mjs
- QA-REPORT.md
- state.json
- thumbnail.js
- music\beats.json
- music\bells.json
- music\phrases.json
- music\singers.json
- music\strike-sources.json
- music\voicenote1.json
- music\voicenote2.json
- music\voicenote3.json
- music\voicenote4.json
- music\voicenote5.json
- music\voicenote6.json
- music\words-mix.json
- music\words-segments.json
- music\words-vocals.json
- v2\BRIEF.md
- v2\check-v2.js
- v2\CUE-SHEET-V2.md
- v2\DIRECTION-PLAN.md
- v2\direction.mjs
- v2\DIRECTOR-CONTEXT.md
- v2\probe.js
- v2\QA-REPORT-V2.md
- v2\state.json
- v3\audio-check.mjs
- v3\check-v3.js
- v3\direction.mjs
- v3\FEEDBACK.md
- v3\probe-head.js
- v3\state.json
- v3\views.js

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
A ranked, concrete defect list the build session can act on; strengths; nothing vague.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
