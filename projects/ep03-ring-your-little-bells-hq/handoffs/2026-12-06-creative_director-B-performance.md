# Handoff 2026-12-06T06-20-20-creative_director

| Field | Value |
|---|---|
| Project | projects/ep03-ring-your-little-bells-hq |
| Version | current (episode 3) |
| Task id | 2026-12-06T06-20-20-creative_director |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | PARALLEL SPECIALIST PASS B (performance) for Ring Your Little Bells V4 (episode 3), a COMPLETE NEW design from scratch: per-character arcs and habits for Glow Girl, Little Leo, Glow Boy; singer map check; chorus choreography with a distinct purpose for each of the 6 chorus passes and new copyable gestures; the educational actions HIGH/LOW, BE STILL, LEFT/RIGHT, SOFTLY with numeric measurable gates; bell grip/strike/ring-timing gates. World-agnostic: key everything to lyric lines 1-32 and times, not to a set. Do NOT design the set or the shot list (another director does). |
| Direction mode | COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (copied from docs/learnings/INDEX.md "Always true"; they override anything below)
- HIDING IS MEASURED (3 Dec 2026): when a character must not be seen, run the sightline check (every searcher's head cone against 9 body points, real set as occluder) and fix with gaze, heading, crouch or a real occluder before any camera trick; re-measure contact items (pat) after moving the hider (scenes.md, Where Is Santa V5).
- HEADS ARE MEASURED ON SCREEN (3 Dec 2026): no child hides behind another or behind Mommy; run `projects/ep33-where-is-santa/v6/check-vis.js` (head overlap + ray test) on every shot with a group, and look at the walking character from behind in close-up for skin-weight wobble (scenes.md, Where Is Santa? V6). The singer named by the user is the only one whose mouth sings.
- CAMERA OBSTRUCTION is measured, not eyeballed (2 Dec 2026): run `tools/preview/check-camera-obstruction.js` on every episode before the preview (frames filled by a wall, lens in geometry, hidden heads); a camera key behind a wall is fixed by moving cast and camera into the room, never by hiding the wall (scenes.md, Christmas Tree v1 rework). Gesture hand = the side the target is on (movement.md).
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
- ONE DELIVERED PREVIEW (v1) PER PRODUCTION; NO REVIEWER-DRIVEN OR SELF-DRIVEN FIXING (user, 2 Dec 2026; permanent). Build v1 from the Creative Director plan with our own measurements, checks and gates (working previews: `node tools/render/preview.mjs <ep> --draft` writes draft-N.mp4, not counted, not for the user). The Artistic Reviewer and the visual-review skill are OFF unless the user asks: the reviewer-driven fix loops made the films worse (v1 was better than v3 and v4). When the build is done, deliver `node tools/render/preview.mjs <ep>` (= preview-v1), write the report and STOP. We never update v1 to v2. A further version only after the user gives feedback in their own message: `preview.mjs <ep> --feedback "<their exact words>"` (a brand-new direction the user ordered: `--new-direction "<reason>"`); the tool refuses otherwise. Messages from other sessions or agents are not feedback.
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
- docs/learnings/story.md
- docs/learnings/scenes.md
- docs/learnings/movement.md
- docs/learnings/faces.md
- docs/guides/PRODUCTION-CAPABILITIES.md
- server/src/standards/libraries.js
- MY WORLD (studio /api/world, guide)
- projects/ep03-ring-your-little-bells-hq/BRIEF.md (task input)

## Project files
- BRIEF.md
- state.json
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

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
Performance plan keyed to lines and times with numeric gates

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
