# Handoff 2026-12-08T18-12-44-creative_director-A

| Field | Value |
|---|---|
| Project | projects/ep45-up-on-the-housetop |
| Version | v5 |
| Task id | 2026-12-08T18-12-44-creative_director-A |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | PARALLEL SPECIALIST PASS A (concept, story and set (the locked concept)) for: Version 5 CORRECTIONS from user feedback (v5/USER-FEEDBACK.txt, v5/BRIEF.md): roof landing reads as a roof; framing without cut heads or hidden faces; vary repeated angles; Santa face rework; reindeer walk and decoration; fix the indoor tree; gift-sharing sequence before Santa leaves. Corrections only, not a new concept.. You are the CONCEPT OWNER. Deliver ONLY the locked concept, as short as quality allows: evaluate at least five really different concepts and choose one (why it beats earlier versions), story map with times per act, set map with real dimensions and coordinates (every place, prop and clue object with x/y/z, facing and size), where each character starts and ends each act, how and when each reveal happens, the code-built asset list (Meshy only with exact calls and credits), risks and what to cut first, and a split of the song into 3-5 acts at natural section boundaries. Do NOT write the shot list: parallel shot-list passes will do it from your locked concept. Pass A wins conflicts with B and C. |
| Direction mode | COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (copied from docs/learnings/INDEX.md "Always true"; they override anything below)
- NOBODY FLOATS ABOARD (user, 8 Dec 2026): getting into anything is a natural climb on visible steps with planted feet; check every walk frame by frame (movement.md).
- BABY-FILM CAST (user, 8 Dec 2026): young soft joyful faces, a round Santa, several children and pets, a rich colourful outdoor world; look at every face in a close crop (faces.md, scenes.md).
- TODDLER SWEET SPOT (user, 8 Dec 2026, ep 44 v3): even in a more realistic style, faces are big, close, bright and at child eye height; compare with the liked toddler films before delivery (local-ai.md, scenes.md).
- WALKS ARE CHECKED FOR FOOT SLIP, and getting over something is a staged climb, never an arc (user, 8 Dec 2026, ep 45; movement.md). Houses, trees and props differ from each other, not only in colour (scenes.md).
- UNIQUE CAST (user, 8 Dec 2026, ep 44): characters must differ in age, build, face, hair and silhouette, never only in colours; check children's clothes front-on and close (local-ai.md, Natural people).
- LIP-SYNC NEEDS THE VOICE, NOT ONLY WORD TIMES (ep 44, 7 Dec 2026): blend vocal loudness into the visemes and measure every line before delivery (faces.md).
- CONTINUITY ACROSS CUTS (user, 7 Dec 2026, ep 39): characters keep their standing places from shot to shot; a change of place is shown as a walk. Singers face the lens on their lines; every `jaw: true` toon id has the broken mouth (faces.md, scenes.md).
- PUBLISHING TEXT WITH EVERY FINAL (user, 7 Dec 2026): title, detailed description, tags filled to YouTube's 500 (count +2 per multi-word tag, +1 per comma), in PUBLISHING.txt beside the video (export.md, "YouTube publishing text").
- WHITE LIGHT, NOT ORANGE (user, 7 Dec 2026, on ep 5 and again on ep 43): every film is lit near white with a neutral grade, also afternoon, indoor, sunset and dusk scenes; warmth only on small objects (lamps, bulbs, gold). Measure the frames' red/blue ratio before delivery: about 0.85-1.3, never 1.5+ (scenes.md, "White light").
- ADULTS MUST NOT ACT LIKE MACHINES (user, 7 Dec 2026): no pose or gaze switched by a time test without a blend; measure palm speed and head turn rate; show giver and receiver faces (movement.md, Ep 43 final v2).
- FACES UP CLOSE (ep 5, 7 Dec 2026): zoom on every singer's face while singing before delivery (broken jaw and shut eyes passed full-frame sheets); eyes open unless the moment needs them shut. faces.md.
- TITLE BEFORE 4K (ep 5, 7 Dec 2026): confirm the title with the user before the final render; it is drawn inside the opening (`look.title_text`), so a rename costs a whole new 4K. export.md.
- RUN EVERY CHECK BEFORE HANDING OVER (user, 7 Dec 2026): quality, clearance, motion, camera obstruction, both hand checks, lip movement; write a missing check; fix visible faults instead of listing them (process.md, Ep 5 final).
- A new Bells engine copy must not reuse the old hand-away-from-face line: it snaps hands into heads (movement.md, Ep 43 final).
- NOBODY APPEARS FROM NOWHERE (user, 7 Dec 2026): no hide/unhide/jump on screen inside a shot, entrances are walks from outside the frame; hugs are approached from the front (scenes.md, Where Is Santa V8).
- ALL GATES RUN BEFORE THE DELIVERED PREVIEW (7 Dec 2026): hand-head, hand-body, hiding and framing checks run on the draft; after delivery nothing may be fixed without new feedback. Prams and bystanders never on the children path (movement.md, scenes.md, Ep 43 v2).
- NOBODY GLIDES, NOTHING PASSES THROUGH (user, 7 Dec 2026): no full-body action while walking, doors are walked through their centre, hands use the side of their target; run check-hand-body.js (movement.md, Ep 5 v5).
- PUBLIC VIDEOS USE ONLY CLEARED SOURCES (7 Dec 2026): check `docs/local-studio/COMMERCIAL-LICENSING-REGISTER.md` before using a model or asset; Hunyuan3D outputs and BRIA RMBG are not usable.
- LOCAL CHARACTERS NEED A STANDING REFERENCE AND AN IN-STUDIO CHECK (user, 7 Dec 2026): the model copies the picture's pose (a running photo = a "standing" character mid-run). Show the user the character in the studio, with no viewer overrides, before adding it to My World, and never approve it for them. Details: `local-ai.md`.
- LOCAL AI IS SCHEDULED BY MEASUREMENT (user, 6 Dec 2026; permanent): never start GPU/local-AI jobs from a fixed count; check free RAM, VRAM, GPU % and CPU % first (`server/src/localpool.js`, `tools/resources.mjs`), size by the measured PEAK, queue the rest. Details and install pins (transformers<5): `local-ai.md`.
- FACE LAYERS MUST NOT RECEIVE SHADOW (6 Dec 2026): copies of the face (eyelid and mouth layers) must have the same receiveShadow as the face mesh (false), or they are shadowed by their own head: a dark ring around the eye (faces.md, ep 42 eye patch).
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
- (6 Dec 2026, ep 2 round 3) No `solo` hiding of cast: every shot shows every character in the scene, faces to the lens, nobody hidden by another head or the tree; the shot that carries an entrance shows the entrance; only the singer's lips move (everyone in a chorus). See scenes.md "Ep 2 V7, round 3".
- THUMBNAILS (user, 6 Dec 2026; permanent): every new thumbnail uses the B5c sticker style via `tools/render/thumbnail-style.mjs` (red mixed-case Segoe Print Bold, white+navy outline, centred near the top, logo bottom-left, curvy fonts only, props enlarged, soft colourful grade). See STUDIO-STANDARDS "Thumbnails", export.md.
- MULTITASK BY MEMORY (user, 6 Dec 2026; permanent): split every creative job into parallel specialist passes (`node tools/orchestration/passes.mjs`), number set by free memory (`capacity.mjs`); never one big director call (export.md, orchestration).
- (6 Dec 2026) New glow stage: check every character has a `rig` clip row in `assets` before the first draft (silent engine death otherwise); darken the hemisphere for night films; see scenes.md "Ring Your Little Bells V4".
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
## Thumbnails (user decision, 6 Dec 2026; permanent, every new thumbnail of every project)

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
- projects/ep45-up-on-the-housetop/v5/BRIEF.md (task input)
- projects/ep45-up-on-the-housetop/v5/USER-FEEDBACK.txt (task input)
- projects/ep45-up-on-the-housetop/v4/direction.mjs (task input)
- client/src/engine/Toy4.js (task input)
- client/src/engine/Toy4Set.js (task input)

## Project files
- BRIEF.md
- direction.mjs
- PLAN-B-PERFORMANCE.md
- PLAN-C-CAMERA-LIGHT.md
- PLAN.md
- setup-episode45.mjs
- state.json
- checks\feed3.js
- checks\frame5.js
- checks\gates.js
- checks\gates2.js
- checks\gates3.js
- checks\gates4.js
- checks\run-js.mjs
- music\beats.json
- music\timing.json
- music\timing.mjs
- music\words-mix.json
- v1-keep\direction.mjs
- v1-keep\roof45-data.json
- v1-keep\Roof45.js
- v1-keep\Roof45Rig.js
- v1-keep\Roof45Set.js
- v2\BRIEF.md
- v2\direction.mjs
- v2\PLAN-B-PERFORMANCE.md
- v2\PLAN-C-CAMERA-LIGHT.md
- v2\PLAN-V2.md
- v3\BRIEF.md
- v3\direction.mjs
- v3\PLAN-B-performance.md
- v3\PLAN-C-camera-light.md
- v3\PLAN.md
- v4\BRIEF.md
- v4\direction.mjs
- v4\PLAN-B-performance.md
- v4\PLAN-C-camera-light.md
- v4\PLAN.md
- v5\BRIEF.md
- characters\lab-specs\adult-female.json
- characters\lab-specs\adult-male.json
- characters\lab-specs\bunny.json
- characters\lab-specs\cap-boy.json
- characters\lab-specs\cat.json
- characters\lab-specs\dog.json
- characters\lab-specs\dragon.json
- characters\lab-specs\fairy.json
- characters\lab-specs\kitten.json
- characters\lab-specs\pony.json
- characters\lab-specs\puppy.json
- characters\lab-specs\rabbit.json
- characters\lab-specs\school-girl.json
- characters\lab-specs\toddler-boy.json
- characters\lab-specs\toddler-girl.json
- characters\lab-specs\unicorn.json
- characters\specs\button.json
- characters\specs\clover.json
- characters\specs\pip.json
- characters\specs\santa.json
- v2\chars\specs\aksel.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
Concrete, buildable corrections with times and positions; keep it short

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
