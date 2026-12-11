# Learnings index

Read this page, then open **only the topic file you need**. Search all topics with Grep in `docs/learnings/`.
Add a new lesson to its topic file and, if it must always apply, one line under "Always true".

## Always true
- CAMERAS FACE THE FACES (ep 52, 9 Dec 2026): render a still per shot first and put each camera on the side the performers face; backs of heads, the tree or a bolster within 1.5 m of the lens are rejected before any draft (scenes.md).
- **WALKS ARE MEASURED FOR PHASE, HEADING RATE AND PACE (ep 52 v5)**: arm swing opposite to the legs, pelvis yaw/roll and bob at the right phase; heading <= 95 deg/s through one planner; walk <= 0.6 m/s where a toddler must follow; no 'frozen doll' idles and no mouth smaller than 85% of the sung amplitude. See movement.md "Ep 52 v5".
- **CHECK EVERY TREE AND EVERY CLOSE-UP, INDOORS TOO (ep 52 v4)**: a helper that rebuilds one object class (outdoor trees) leaves its twin (the living-room tree) faceted; look at close stills of every object class the user named, and when characters move to new places (own bedrooms) remove the old place's props too. See scenes.md "Ep 52 v4".
- **COLLISIONS ARE MEASURED, NOT LOOKED AT (ep 52 v2)**: run a capsule-vs-OBSTACLES gate and a route self-test before any preview; fix palm flips with a forearm-twist `palmLevel` after arm IK; give every character a station/role and the village its own lives; check every camera by stills (not inside walls, not backs of heads). See scenes.md "Ep 52 v2", movement.md "Hands backwards".
- ONE WORLD, EVERY CHARACTER (user, 8 Dec 2026): pets and people share one style and one level of detail; Santa is round all over with a baby-friendly face; when something tips or falls, EVERYONE present reacts (faces.md, movement.md).
- NOBODY FLOATS ABOARD (user, 8 Dec 2026): getting into anything is a natural climb on visible steps with planted feet; check every walk frame by frame (movement.md).
- BABY-FILM CAST (user, 8 Dec 2026): young soft joyful faces, a round Santa, several children and pets, a rich colourful outdoor world; look at every face in a close crop (faces.md, scenes.md).
- TODDLER SWEET SPOT (user, 8 Dec 2026, ep 44 v3): even in a more realistic style, faces are big, close, bright and at child eye height; compare with the liked toddler films before delivery (local-ai.md, scenes.md).
- WALKS ARE CHECKED FOR FOOT SLIP, and getting over something is a staged climb, never an arc (user, 8 Dec 2026, ep 45; movement.md). Houses, trees and props differ from each other, not only in colour (scenes.md).
- UNIQUE CAST (user, 8 Dec 2026, ep 44): characters must differ in age, build, face, hair and silhouette, never only in colours; check children's clothes front-on and close (local-ai.md, Natural people).
- LIP-SYNC NEEDS THE VOICE, NOT ONLY WORD TIMES (ep 44, 7 Dec 2026): blend vocal loudness into the visemes and measure every line before delivery (faces.md).
- CONTINUITY ACROSS CUTS (user, 7 Dec 2026, ep 39): characters keep their standing places from shot to shot; a change of place is shown as a walk. Singers face the lens on their lines; every `jaw: true` toon id has the broken mouth (faces.md, scenes.md).
- PUBLISHING TEXT WITH EVERY FINAL (user, 7 Dec 2026): title, detailed description, tags filled to YouTube's 500 (count +2 per multi-word tag, +1 per comma), in PUBLISHING.txt beside the video (export.md, "YouTube publishing text").
- TIMES THE USER GIVES (ep 50, 10 Dec 2026): "1:15" = 1 min 15 s of the film, "22, 23, 24 seconds" = seconds; read as minutes:seconds first and compare the RENDERED previous and new files at those times before reporting a fix (scenes.md "Ep 50 v10" and "v12").
- SCHEDULED 4K START (ep 50): record approval at the start time with the user's exact words, chain 1-hour wakeups until then, render the last delivered preview unchanged, write the self-review .md before the release gate (export.md).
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

## Topics
| File | Covers |
|---|---|
| [story.md](story.md) | Planning a rhyme, kids-first rules, checklist, costs |
| [faces.md](faces.md) | Meshy models, eyes, singing mouths, code-built characters |
| [movement.md](movement.md) | Gestures, riding, contact, clothing stretch, pets |
| [scenes.md](scenes.md) | Landscape, sets, staging, framing, cinematic reviews |
| [music.md](music.md) | Song handling, timing, singers |
| [export.md](export.md) | Rendering, bugs, Windows quirks, archive, interface |

## Section headings
### story.md
- 1. Making a good nursery-rhyme video (creative lessons)
- 2. World Style, references and Claude
- 11. Costs and limits
- 12. Checklist for the next project
- Working cost-efficiently (user rule, 28 Nov 2026; applies to every project)
- Permanent professional studio standard (user, 29 Nov 2026)
- 20. Little by Little, Watch It Glow! (project started 29 November 2026)
- "Where Is Santa?" Version 2: why Version 1 regressed and the permanent rules
- What worked (use again for multi-character stories)
- User review of the first "Little by Little" render (29 November 2026)
- Christmas Tree V5 "The Lantern Tree" (2 Dec 2026): when the user says "new work"


### faces.md
- 3. Characters and Meshy 3D models
- 4. Faces: eyes and singing mouths
- Round 5 lessons (the singing mouth)
- Singing mouth, round 6 (27 Nov 2026): a mouth layer instead of painting into the texture
- 18. Christmas version 3: audit and code-built characters (28 November 2026)
- Version 3: studio-built characters in the engine (29 November 2026)
- Where Is Santa V3 (1 Dec 2026): word-timed mouths
- Ring Your Little Bells V3: jaw, lip-rounding and cheek shapes built from the mesh
- Little by Little V5: face shapes ported with per-character strengths
- Christmas Tree V5 (1 Dec 2026): jaw and word-timed mouths on the procedural toon head
- Bunny and Robin V2 (2 Dec 2026): holly6 / sunny6, own word data, ear droop on a Meshy rig, voice check
- Christmas Tree V5 "The Lantern Tree" (2 Dec 2026)


### movement.md
- 5. Body animation and gestures
- 13. Round 3 lessons: making movement and singing feel real
- Round 4 lessons (deep review)
- Project 06 round 2 lessons (riding poses, more movement)
- Project 06 round 5 (28 Nov 2026): the user's screenshot review
- Project 07 rounds 2–4: gestures, contact and indoor staging
- 21. Little by Little, Version 2: the family kitten (29 November 2026)
- Permanent animal animation rules (add to every pet)
- Generated four-legged animals (Where Is Santa V3, 1 Dec 2026)
- Hands turned backwards: root cause found (29 November 2026, Little by Little V2)
- 22. Little by Little Version 2 rework (29 November 2026): permanent lessons
- Tools for every character-based project
- Process lessons from this project (29 November 2026)
- Ring Your Little Bells V3: bells, grips, free arms, smooth turns, teaching left and right
- Little by Little V5: walking speed limits, reach in arm lengths, deterministic hand-over, tiptoe, bell taps
- Little by Little V6: pull cord as a time function
- Christmas Tree V5 (1 Dec 2026): real body sizes, kneeling, poses as targets, the kitten layer
- Bunny and Robin V2 (2 Dec 2026): lift ride, ribbon on hand bones, robin path and perch


### scenes.md
- 6. Landscape, scenery and the "alive" world
- 7. Camera, framing and Shot Doctor
- Project 06 lessons (playground, rich landscapes, cinematic direction)
- Project 06 round 3 lessons (made for young viewers to follow; nothing goes through anything)
- Project 07 lessons (indoor home, Mommy and child)
- Project 06 round 6 (28 Nov 2026): "polite, soft, slow" for toddlers
- Project 07 round 1 (indoor home): staging, faces, rooms
- Project 07 round 6: the user's review of the 4K video (28 Nov 2026)
- Project 07 cinematic versions (28 Nov 2026): "mechanical and cold" → two film-style directions
- 16. Christmas rhyme (project 10): a new style, a still kitten, an engine-built set (29 November 2026)
- 17. Christmas version 2: the user's cinematic review (28 November 2026)
- Christmas version 2 delivery (28 November 2026): interrupted render and final review
- The user's review of Christmas version 3 (29 November 2026): no version 4; apply in future productions
- 19. Orange Peel Prayer (29 November 2026)
- What went wrong and the fix (winter set and direction)
- Where Is Santa V3 (1 Dec 2026): foliage, hiding, faces
- Ring Your Little Bells V3: trees, picture checks, camera rules
- Little by Little V5: a window with a real opening and garden, time-of-day veil, sunbeam, big-plane bug
- Little by Little V6 (Lantern House): new set, never retry a deterministic random, furniture hides children, contact sheet first
- Christmas Tree V5 (1 Dec 2026): tree, room, hiding, framing
- Bunny and Robin V2 (2 Dec 2026): raised floors, free cameras, cutaway house, show times, child heights, look flags
- Christmas Tree V5 "The Lantern Tree" (2 Dec 2026): a bough dome


### music.md
- 8. Music, lyrics and timing
- 23. Little by Little Version 3: original song and 11 fixes (29 November 2026)
- Ring Your Little Bells V3: checking the song without listening

### export.md
- 9. Export and verification
- 10. Engineering lessons (bugs, tooling, Windows quirks)
- 14. Known limitations and ideas for later
- 15. Studio standards: approval, archive, evidence and screening (28 November 2026)
- Interface redesign (28 November 2026)
- Engine notes
- Preview first (1 Dec 2026)
- Where Is Santa V3 delivery lessons (1 Dec 2026)
- Christmas Tree V5 (1 Dec 2026): proving a delivered episode did not change
- (3 Dec, ep 39) RoundedBoxGeometry reports width/height/depth 1 in `parameters`: never hide or find meshes by those; match by position. Un-hidden old base-room parts z-fight the new ones and flicker with the camera float (red bars on the green wall).
- (3 Dec, ep 40 v4) Adding an item to a shot's equipment list shifts the index of every item after it: `ride.equip`, `perch.actor` and other index references break silently (the bunny stayed on the ground). Re-check every index after inserting an item.
- (3 Dec, ep 40 v4) Hand targets named by actor NAME ("bun") are not mapped to indexes unless `actor` is in the shot() walk keys: the ribbon ends were never found, so "bunny brings a ribbon" showed nothing for the whole film. The ribbon strip also has no normals: lit materials need flatShading + DoubleSide or it renders black.
- (3 Dec, ep 40 v4) Interior shots: move the action to the middle of the round room and use `inLens` (lens inside the circle) so no wall is ever hidden; a fixed cord/tree at the wall edge was what cut the left side. Windows seen from outside with the children at the sides keep the robin visible. A lens inside a small room goes very close to anyone standing on the camera side.
- (3 Dec, ep 40 v4) One singer: set sing5:false and listen:0 on every non-singer; the engine makes EVERY face sing when no actor in the shot owns the line.
- (3 Dec, ep 40 v5) A crown on bough tips only shows bare wood below them: use one canopy spec in every shot. Interior lenses must all be inside a CLOSED room (no smartCut, ceiling on, door shut). Shiver = roll + ear twitch + camera float + idle bob: allow only planned bursts. Run long checks detached with a log, and retry yourself if memory kills them.
- (4 Dec, ep 40 v6) Runs of similar shots read as repeats: vary side, inside/outside and size. A pet must be clearly smaller than the children. A Christmas tree needs baubles, tinsel and a star, and the room needs wreaths, swags and gifts.
- (4 Dec, ep 40 v7) After any camera change run tools/preview/check-actors-in-frame.mjs (everyone in frame, nobody hides the bird). Source text can be shifted by later loops: read the --json output. Trio songs: all three in every interior shot.
- (6 Dec 2026) Hand-through-head is a gate, not an eyeball check: run `tools/checks/check-hand-head.js` (0 events) on every glow production; hands are solved before heads turn, so guard AFTER the looks. See scenes.md "Little by Little V7".
- (6 Dec 2026, ep 4) Props that hide Santa are waist-high when he is risen and lower than his crouched hat top; verify with skinned-bounds and real-occluder sightline probes, not by eye. Pats: kneel, lower the animal's head, hand arrives and leaves down-and-out, measure forehead gap, ear gap and own-head distance.
- (6 Dec 2026, ep 5) Patch scripts for stored shots: equipment times are shot-relative; robin perch.actor is an index; a low sill hides a small character.

- (6 Dec 2026, movement.md) Measure contact gaps after the hand blend ends; stagger door queues with waiting marks; hedge ring needs marks >= 3.4 m from trunk.

- (8 Dec 2026, ep 45 v4) For babies and toddlers, "tense or mature faces" is fixed by casting round cartoon characters and a calm face base, not by adjusting natural ones; boarding is authored as footfalls on real steps (faces.md, movement.md, scenes.md).

- (8 Dec 2026, ep 45 v5, scenes.md) A roof must show pitch, edge, wall and a contrasting backdrop, or it reads as ground; check stills for scenery in front of the lens.

- (9 Dec 2026, ep 51, twelve-days-build.md) Solver cameras are blind to the real set: look at start/mid/end stills of every shot (parallel by range) before the first draft; hide groups until their arrive shot; check entry time x speed cap against distance when planning.

- **SHORTS (user, 10 Dec 2026): every film gets 3-5 Shorts by `docs/standards/SHORTS-STANDARDS.md` (Stage 6, skill `make-shorts`): native vertical engine re-render, hook in 1-2 s with no intro/fades/outro, loop, small logo + subtle in-scene promotion, karaoke lyrics, -14 LUFS, own SEO per Short, QA, ranking, 1 per day, learn from analytics (shorts.md).**
- (10 Dec 2026, ep 51 v2, twelve-days-v2.md) Collisions are solved in the PLAN, never on the output: every walker gets one routed, speed-limited path (position from the routed path, separation reserved at planning time with a shared profile, the towed sled = trail of the towing path); output-side push-outs cause speed pops and move overlaps elsewhere. Run the clearance gate against the REAL world (SOLIDS), not v1 geometry; check the gate's own scenery lists, rig matching and mirrored solids before trusting its rows. Bake slow deterministic plans to a data file (re-bake after any edit: `node tools/twelve/bake-cast2-plan.mjs`).
- (10 Dec 2026, ep 51 v2, twelve-days-v2.md) Cameras from behind are a STAGING bug, not a camera bug: turn the actors to the lens (FACELENS table from the actual shot cameras; regenerate + re-bake after every camera change) and keep every counted group within one frame; an architect pass (read-only Opus) found in minutes what five builder passes could not.
- (10 Dec 2026, ep 51 final, twelve-days-v2.md) Counting rhymes get on-screen number badges (opt-in `look.number_cues`, `tools/twelve/number-cues.mjs`): the number pops top-right in its own colour with its word, sparkles and bursts away; cue from the sung word timings (follow the recording, not the lyric sheet), never over faces/lyrics/watermark.
