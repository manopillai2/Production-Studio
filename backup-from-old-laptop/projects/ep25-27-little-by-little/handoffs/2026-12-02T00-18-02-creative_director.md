# Handoff 2026-12-02T00-18-02-creative_director

| Field | Value |
|---|---|
| Project | projects/ep25-27-little-by-little |
| Version | v5 (episode 38) |
| Task id | 2026-12-02T00-18-02-creative_director |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | COMPLETE NEW DIRECTION for 'Little by Little, Watch It Glow!' (episode 38). The user (away) ruled: this production was never directed by the Opus creative director before (the earlier versions were built without it), so this rework must be treated as a COMPLETE NEW WORK, a brand-new film direction, not a polish of version 28. A first plan in this project was a conservative targeted rework and the preview of it looked almost the same as the old video; the user rejected that approach. Do NOT use the old shot list, room, camera angles, colour scheme or staging as a template; look at the old frames only to know what to move away from (projects/ep25-27-little-by-little/v4-before-after/all.jpg and the V4 report V4-REPORT.md). KEEP ONLY: the user's song, lyrics and timing untouched; the characters' identities (names and models) unless you recommend a redesign (Meshy budget below); the engine's real capabilities (read PRODUCTION-CAPABILITIES.md and the newest engine files: Bells3*.js, Santa3*.js, Glow5*.js, Xmas5*.js, Tree5Fir.js for what exists). REINVENT: the central concept and story structure for this song, the world and environment (new place, palette, light, materials, a visual identity that cannot be mistaken for the old video or for our other Christmas films), the camera language and shot rhythm, the choreography and per-character performance and acting, teaching actions timed to words, a distinct purpose for each chorus, the emotional peaks that show faces, the ending. Evaluate at least five really different concepts (not variants of the old film) with scores, choose and defend one, challenge your choice once. Make it ambitious but buildable by a Sonnet build session in one working day with the existing engine plus opt-in new code. Beauty and distinctiveness matter most; the viewer should see at once that this is a different film. Meshy: the user pre-approved up to 100 credits (10 calls) for this project; if your concept needs new or redesigned characters or key assets that code cannot make well, specify them with exact calls, credits and full prompts and texture prompts (character design suggestions are pre-approved within that budget); otherwise prefer code-built assets. Also include: singer map, per-character wants and reaction delays, shot list with times and one action per shot, camera plan, contact gates, lighting by section, assets, engine work (opt-in, delivered videos unchanged), measurable gates, test clips, what the old version's open items become, and which learnings you applied. Same format as projects/ep25-27-little-by-little/v5/DIRECTION-PLAN-polish-SUPERSEDED.md (for structure only, not content). Preview only, no 4K. |
| Cost boundary | Meshy budget approved by the user for episode 38: 10 calls / 100 credits (User approved 100 credits for this version upgrade (chat, 1 Dec 2026). Unattended run.). Work inside it without asking; ask only if more is needed. Claude: one focused pass; do not loop or re-plan settled decisions. |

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
- check-chin.js
- check-contact.js
- check-faces.js
- check-gestures.js
- check-hands.js
- check-kitten.js
- check-motion.js
- check-mouth.js
- check-pet.js
- check-restpose.js
- check-v2.js
- direction.mjs
- PLAN.md
- QA-REPORT.md
- setup.mjs
- state.json
- thumbnail.js
- thumbnails5.js
- title-ideas.js
- V2-FEEDBACK.md
- V2-REPORT.md
- v2audio.mjs
- V4-REPORT.md
- version2.mjs
- version3.mjs
- version4.mjs
- music\align.mjs
- music\beats.json
- music\singers.json
- music\timbre.json
- music\timing-original.json
- music\timing.json
- music\voices2.json
- music\words-raw.json
- v5\check-v5.js
- v5\DIRECTION-PLAN-polish-SUPERSEDED.md
- v5\direction.mjs
- v5\probe.js
- v5\probe5.js
- v5\state.json
- v5\V5-REPORT.md
- v5\views.js

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
A bold, concise plan for a visibly different film that a Sonnet session can build without asking questions; assets with exact Meshy calls and credits within 100; measurable gates; no 4K.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
