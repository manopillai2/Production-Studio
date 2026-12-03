# Handoff 2026-12-01T23-55-54-creative_director

| Field | Value |
|---|---|
| Project | projects/ep24-orange-peel-prayer |
| Version | v2 (episode 40) |
| Task id | 2026-12-01T23-55-54-creative_director |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | Plan Version 2 of 'Bunny and Robin's Christmas' (episode 40, a rework of episode 29, itself a rework of 'Orange Peel Prayer', episode 24) as a targeted rework. The user (away) wants the newest studio standards and the new model structure applied: premium environment and asset quality (the bough-built fir in client/src/engine/Bells3Fir.js is our newest tree standard; compare code-built assets against our best), distinctive per-character performance and faces (jaw/lip/cheek shapes exist in Bells3Performer.js), natural free-hand gestures, believable grips and contact, educational clarity, varied choruses, emotional peaks that show faces, a distinct visual identity. Fix the open items in REWORK-REVIEW.md and the learnings (orange-peel-prayer sections in scenes.md/story.md). If you recommend a new or replaced character or asset, give exact Meshy calls and credits: the user pre-approved up to 100 credits (10 calls) for this project and no more; prefer code-built unless the asset gate fails. Keep the plan short and decisive (same format as projects/ep25-27-little-by-little/v5/DIRECTION-PLAN.md and projects/ep21-23-christmas-tree/v5/DIRECTION-PLAN.md): story and shots to change, assets, engine work, measurable gates, what stays unchanged; say which learnings you applied. Preview only, no 4K. |
| Cost boundary | Meshy budget approved by the user for episode 40: 10 calls / 100 credits (User approved 100 credits for this version upgrade (chat, 1 Dec 2026). Unattended run.). Work inside it without asking; ask only if more is needed. Claude: one focused pass; do not loop or re-plan settled decisions. |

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
- docs/learnings/story.md
- docs/learnings/scenes.md
- docs/learnings/movement.md
- docs/learnings/faces.md
- docs/guides/PRODUCTION-CAPABILITIES.md
- server/src/standards/libraries.js
- MY WORLD (studio /api/world, guide)


## Project files
- direction-v2.mjs
- direction.mjs
- patch-engine.mjs
- patch-heads.mjs
- patch-pro.mjs
- PLAN.md
- prepare.mjs
- QA-REPORT.md
- REWORK-REVIEW.md
- setup.mjs
- state-v2.json
- version2.mjs
- music\align.mjs
- music\beats.json
- music\timing.json
- music\words.json
- v2\state.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
A concise plan the build session can implement without asking questions; assets with exact Meshy calls and credits within 100; measurable gates; no 4K.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
