# Handoff 2026-12-02T04-56-27-artistic_reviewer

| Field | Value |
|---|---|
| Project | projects/ep21-23-christmas-tree |
| Version | v5 (episode 39) |
| Task id | 2026-12-02T04-56-27-artistic_reviewer |
| Assigned role | Independent Artistic Reviewer (selective) (agent `bunny-meadow-artistic-reviewer`, model opus) |
| Objective | Independent artistic review of the Christmas Tree V5 'The Lantern Tree' PREVIEW (episode 39, 640x360, 117.6 s with the song; you cannot hear it) against its plan v5/DIRECTION-PLAN.md (a complete new direction) and the user's standards. Look at projects/ep21-23-christmas-tree/v5/review/preview-sheet.jpg (the whole film, shot numbers on the frames) and any other images in v5/review/; for comparison with the OLD film look at projects/ep21-23-christmas-tree/previews-1.png and v3/compare/v2-vs-v3-stills.jpg. Judge: (1) is it visibly a DIFFERENT film from the old one (the user rejected a polish that looked almost the same); (2) beauty, light, palette and materials against our best films; (3) faces at the emotional peaks and singers facing the camera; (4) readability of the teaching actions and the kitten clues; (5) the dome den: cramped, empty or clipping; (6) what clearly must be fixed in this preview round. The builder reports measured failures: dome smaller than planned (underside 1.48 m at r 2.0, 0 m at r 2.5), heads cut by the frame in many close two-shots, camera inside needles at 21.8-25.5, 74.0-75.8, 102.0-103.7 s, Mira's face out of frame on four sung stretches, head speed 220-256 deg/s. Report: top 8 defects ranked with shot numbers and the concrete change (camera, pose or asset), what is already strong, and a verdict on distinctiveness. Under 500 words. |
| Cost boundary | Meshy budget approved by the user for episode 39: 10 calls / 100 credits (User approved 100 credits for this version upgrade (chat, 1 Dec 2026). Unattended run.). Work inside it without asking; ask only if more is needed. Claude: one focused pass; do not loop or re-plan settled decisions. |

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
- DIRECTION MODE FOR REWORKS (user, 2 Dec 2026): a rework of a production the Opus creative director already directed needs only the corrections; a rework of one it never directed is a COMPLETE NEW WORK for the director (new concept, world, camera, performance; only the song and approved identities stay), because a polish of an undirected version looks almost the same. `tools/orchestration/context.mjs` states the mode in every creative-director handoff (a production counts as directed when it has a DIRECTION-PLAN*.md, not superseded, whose header names Opus). The director must be given the old frames only to move away from them.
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
- direction-v2.mjs
- direction-v3.mjs
- direction-v4.mjs
- direction.mjs
- PLAN.md
- RESUME.md
- REWORK-REVIEW.md
- setup.mjs
- state-v4.json
- version4.mjs
- music\align.mjs
- music\apply.mjs
- music\beats.json
- music\timing.json
- music\words.json
- v3\AUDIT.md
- v3\overrides.js
- v3\QA-REPORT.md
- v3\RESUME.md
- v5\check-den.js
- v5\check-events.js
- v5\check-v5.js
- v5\direction-lantern.mjs
- v5\DIRECTION-PLAN-polish-SUPERSEDED.md
- v5\DIRECTION-PLAN.md
- v5\direction.mjs
- v5\sheet.js
- v5\state.json
- v5\V5-REPORT.md

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
A ranked, concrete defect list the build session can act on in one round; strengths; distinctiveness verdict.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
