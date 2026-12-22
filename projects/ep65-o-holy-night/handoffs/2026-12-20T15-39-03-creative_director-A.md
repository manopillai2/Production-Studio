# Handoff 2026-12-20T15-39-03-creative_director-A

| Field | Value |
|---|---|
| Project | projects/ep65-o-holy-night |
| Version | v2 |
| Task id | 2026-12-20T15-39-03-creative_director-A |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | PARALLEL SPECIALIST PASS A (concept, story and set (the locked concept)) for: v2 rework of ep 65 O Holy Night from the user's feedback in projects/ep65-o-holy-night/v2/USER-FEEDBACK-v1.md (read it first, whole). Lullaby mode; new father, mother and baby; no spot-standing; nobody hidden; fix every numbered item. You are the CONCEPT OWNER. Deliver ONLY the locked concept, as short as quality allows: evaluate at least five really different concepts and choose one (why it beats earlier versions), story map with times per act, set map with real dimensions and coordinates (every place, prop and clue object with x/y/z, facing and size), where each character starts and ends each act, how and when each reveal happens, the code-built asset list (Meshy only with exact calls and credits), risks and what to cut first, and a split of the song into 3-5 acts at natural section boundaries. Do NOT write the shot list: parallel shot-list passes will do it from your locked concept. Pass A wins conflicts with B and C. |
| Direction mode | COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (from docs/learnings/INDEX.md, the stages of this role; they override anything below)
In your reply, under Evidence, list the rule ids you applied and how. Detail on a rule: Grep in docs/learnings/ (or: node tools/learnings/find.mjs <words>).
- [PROC-01] One delivered preview (v1) per production: build with our own checks and `--draft` previews, deliver once, report, STOP. No reviewer-driven or self-driven fixing. A further version only with `--feedback "<the user's own words>"` or `--new-direction`. More: CLAUDE.md 0a.
- [PROC-02] Preview first: every round ends with a low-quality preview; 4K, channel package and publishing files only after the user approves AND asks for 4K. A 4K job is not done until `finish.mjs` (intro, end card), 3 thumbnails and PUBLISHING.txt are made and sent. More: export.md "Ep 61 4K".
- [PROC-03] Learnings every round: load the stage brief before the work, follow it, and record each new lesson (topic file, plus a rule line here if permanent) or "none" before reporting done. Check: `node tools/learnings/gate.mjs <ep>`.
- [PROC-14] NO AI REVIEW unless the user asks (user, 19 Dec 2026; replaces "review once"): local technical checks only, then deliver. No looking at stills, strips or sheets to judge the result; this wins over any "look/watch" wording in other rules (write `n/a: visual review off`). More: CLAUDE.md 0c.
- [PROC-04] Delivered videos never change: a rework is a new duplicated version; engine changes are opt-in per shot; freeze the old engine first. More: story.md "Reworking a delivered video".
- [PROC-05] Sessions share the server, build and GPU: message the other session before builds, previews, renders. Never start or restart a studio server while a render runs (startup marks running jobs failed, frames lost): check for export-segments.mjs or use a STORAGE_DIR copy. More: export.md "Starting a server kills running renders".
- [PROC-13] When a film is matched to another episode, copy its approved builder, then write what the user teaches the new film back into the source episode's notes; never edit the source film itself. More: characters.md "Ep 55 carried back".
- [PROC-06] Creative plans come from the Opus creative director in parallel passes (`node tools/orchestration/passes.mjs`), never one big call. A rework of an Opus-directed film gets corrections only; a never-directed film is a complete new work (only song and approved identities stay). More: `tools/orchestration/context.mjs`.
- [PROC-08] Keep a numbered feedback register; fix every instance of each problem in one round; end with a status for every item, partly done included.
- [PROC-09] Times the user gives: "1:15" is 1 min 15 s of the film (minutes:seconds first). Compare the RENDERED previous and new files at those times before reporting a fix. More: scenes.md "Ep 50 v10".
- [PROC-10] "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) from the rendered file or engine, never a reading of the code.
- [PROC-11] Public videos use only cleared sources: check `docs/local-studio/COMMERCIAL-LICENSING-REGISTER.md` first; Hunyuan3D outputs and BRIA RMBG are not usable.
- [STORY-01] Every rhyme is a small film: story progression, singer map, per-character performance, each chorus its own purpose; teaching actions, musical props, scenery jobs and character arcs are written before any render. More: story.md "Ep 57 v4 review". No activity over 40 s unchanged; show links (collect, eat, farewell).
- [STORY-02] Kids first: few props, one action per shot, timed to the lyric word; the named object fully in frame. Cast on screen within 3 s.
- [STORY-03] The user's song stays untouched; move shots to the song. Nobody mouths a solo line the song lacks; the heard singer is in the picture; only the named singer's mouth moves (everyone in a chorus).
- [CAST-01] Baby-film cast: young soft joyful faces, a round baby-friendly Santa, several children and pets, a rich colourful outdoor world; faces big, close, bright, at child eye height. Check: a close crop of every face against the liked toddler films.
- [CAST-02] Unique cast, one world: characters differ in age, build, face, hair and silhouette, not only colour; pets and people share one style and level of detail; houses, trees and props differ from each other. Check: children's clothes front-on and close.
- [CAST-03] Local characters need a standing reference picture (the model copies the pose). Show the user the character in the studio with no viewer overrides before My World; never approve it for them. More: local-ai.md.
- [CAST-04] Local AI and GPU jobs are sized by measured free RAM, VRAM, GPU % and CPU % (`tools/resources.mjs`), never a fixed count; queue the rest. More: local-ai.md.
- [CAST-05] Asset quality gate before animating: code-built assets beside our best character in close-up; every character has a `rig` clip row in `assets` before the first draft (the engine dies silently otherwise).
- [CAST-06] Human-shaped (MPFB) characters in shell clothes: every child's top has a smooth loose front (`plain` + `relax_front`), and short skirts and coats are weighted to the thighs; look at close front-lit and kneeling stills before any render. More: characters.md "Ep 56 v2".
- [CAST-07] Realism target (user, 12 Dec 2026): living characters and animals at 5 of 10 (1 = toy-like code cast, 10 = photoreal): natural bodies, real skin, cloth and fur, gentle faces; children keep slightly larger heads on sturdy necks. Check: close stills and film frames. More: characters.md "Ep 55 v2".
- [CAST-08] Faces for kids (user, Ep 55, 57): smooth skin, round open eyes with a big iris, soft nose and chin, no long lashes, teeth, moles or lid lines. Make people unique by iris colour, brows, head, hair, never by narrow, tilted or lidded eyes; happy eyes are lower-lid arcs. Check: close stills of every expression. More: characters.md "Ep 55 v8", "Ep 57 v3".
- [CAST-09] Costumes read as real cloth: one continuous surface per garment (never projected onto other garments), no level ledges or rings, never-level hems, painted weave, seams and sewn details. Check: close front, side and back stills. More: characters.md "Ep 57 v2".
- [CAM-01] Cameras face the faces: a still per shot first; the camera on the side the performers face; no back of a head, tree or prop within 1.5 m of the lens; singers face the lens on their lines. Check: stills of every shot. More: scenes.md "Ep 52". Let an important interaction hold (3 s+); nothing in front of it.
- [CAM-03] Every shot shows every character in the scene, faces to the lens; no head behind another head, Mommy or the tree; no `solo` hiding. Check: `projects/ep33-where-is-santa/v6/check-vis.js` on every group shot.
- [SCENE-01] Continuity: characters keep their places across cuts; a change of place is a shown walk; nobody appears from nowhere (no hide, unhide or jump inside a shot); entrances are walks from outside the frame, shown in the shot that carries them; hugs come from the front.
- [SCENE-02] White light, not orange: near-white light and a neutral grade in every scene, sunset, dusk and indoor too; warmth only on small objects; night films darken the hemisphere. Check: frame red/blue ratio 0.85-1.3, never 1.5+. More: scenes.md "White light".
- [SCENE-03] Look at close stills of every object class the user named, indoors too; trees, grass, flowers and houses come from the liked episode's world (ep 63), never blobs, flat planes or neon boxes; remove the old place's props on a move. More: scenes.md "Ep 52 v4", "Ep 64 draft-3 feedback".
- [SCENE-04] Hiding is measured: sightline check (searchers' head cones against 9 body points, the real set as occluder); fix with gaze, heading, crouch or a real occluder before any camera trick; re-measure contact after moving the hider. More: scenes.md "Where Is Santa V5".
- [SCENE-05] Every character has a station and a role, and the village its own life; prams and bystanders never on the children's path; emotional moments show the faces of giver and receiver. Each child gets a turn with space; handovers show eye contact and thanks. Pets: a calm diagonal-pair walk; they arrive before they matter and are out of frame at the climax.
- [SCENE-06] A character emerging from an opening (chimney, hatch) is judged from the REAL shot camera: the waist and both legs must be visible by the end (feet on something), or the rim reads as a half body in the floor. Check: stills of the emerge shot every 0.25 s. More: scenes.md "Ep 52 final 4K review".
- [SCENE-07] A nativity or sleeping-baby place is sheltered and devotional from the start (cloth tent, soft bedding, woven cloth, lamps, halo), and distant trees are varied and colourful, never one repeated cone. More: scenes.md "Ep 56 v6".
- [SCENE-08] A thing the lyric names (star, moon, sky, tree) is large and in frame on its word, no roof over it, and the singer looks at it (gaze <=10 deg, face readable); walkers side by side; side characters enter/exit by a shown door or lane. Check: a still on the word. More: scenes.md "Ep 57 v2", "Ep 64 draft-3 feedback".
- [MOVE-01] Design clipping out first (spacing from measured heads, arm reach, seats and tables fitting the cast) and leave visible clipping to the user to judge; the clipping gate was removed by the user on 19 Dec 2026. More: clipping.md.
- [MOVE-02] People move from the feet up: step length from the leg (Froude), capture 0.9-1.1x, feet planted, heading <= 95 deg/s, walkers face travel. WALK = the cruise clip walk_happy only, never start/stop clips (user, ep 62). Runners trot in diagonal pairs (Jingle Bells horse), no canter/pronk. Check: `motion.mjs`, measured foot slide. More: movement.md "Ep 62 draft 5".
- [MOVE-03] Getting into or over anything is a staged climb on visible steps with planted feet, never an arc or a float. Check: frame by frame.
- [MOVE-04] Hands: keep the bind pose (never roll from an assumed neutral); gesture hand = the side of the target; palm flips are fixed with forearm-twist `palmLevel` after arm IK; a new Bells engine copy must not reuse the old hand-away-from-face line. Check: `tools/checks/anatomy.js`, `check-hand-body.js`, `check-hand-head.js`.
- [MOVE-05] Adults are not machines: no pose or gaze switched without a blend; companion adults walk, stop, look, sit, nod (no arm flourishes, no chest pitch, hands-only action; cancel captured idle trunk lean); held hands touch (palm gap <=1.5 cm). More: movement.md "Ep 43 final v2", "Ep 64 draft-3 feedback", "Ep 63 draft-3 feedback".
- [FACE-02] Lip-sync uses the voice, not only word times: blend vocal loudness into the visemes; no mouth smaller than 85% of the sung amplitude. Check: `tools/checks/check-lipsync.js` on every line. Eyes look at the task or partner; expressions follow the activity.
- [FACE-03] Face layers (eyelid and mouth copies) get the same receiveShadow as the face mesh (false), or a dark ring appears round the eye. More: faces.md "ep 42 eye patch".
- [MOVE-09] The user's repeated complaints are measured on every film before delivery: five-finger hands (close still), no body part inside furniture (3-D joint depth), walk <=0.6 m/s and turn <=95 deg/s, staged sit/climb, cup gripped and lifted by both hands, people face what they sing about, hands/nods/bounce on words and beat, detailed furniture. More: scenes.md "Ep 54 v3".
- [MOVE-11] After any change of cast or rig, measure EVERY movement class (walk, turn, stop, kneel, sit, pick up, hug, raise, wave, dance, each animal) before any full render; gait comes from the measured leg length, not hips height, and arms swing in arcs about the shoulder. Passing speed checks is not proof. More: movement.md "Ep 56 v3".
- [MOVE-13] Hands are judged in close stills from the front: short soft fingers in one even skin tone, never sinking into the clothes (measure hand vertices against the body outline), and clasped hands sit side by side, never crossing. More: characters.md "Ep 56 v6".
- [MOVE-14] A held tool or given object drives both people's hands: grip points on the object, reach checked against arm length, contact then release; never aim the prop at the hands. More: movement.md "Ep 57 v2".
- [MOVE-15] Human motion: use the shared motion package automatically (MOTION-WORKFLOW.md: Movement table, reuse catalogue ids, new actions built in package+Lab, no motion code in episodes); never damp the capture; age mechanics, not scaled adults; never call it natural before the user does. Check: scene-check.mjs, guard.mjs. More: MOTION-SYSTEM.md, movement.md.
- [MOVE-16] A declared touch or hold puts the palm on the surface: gap <= 1.5 cm, never inside more than 1.5 cm, no hover; carried objects move with the hand in the same frame; put-down objects rest on what is under them; a carried baby's head is supported (forearm or palm <= 8 cm). Out of reach: move body or object. Check: measure palm-to-surface gap and object offset.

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
- docs/animation/MOTION-WORKFLOW.md
- docs/animation/MOTION-CATALOGUE.md
- docs/learnings/story.md
- docs/learnings/scenes.md
- docs/learnings/movement.md
- docs/learnings/faces.md
- docs/guides/PRODUCTION-CAPABILITIES.md
- server/src/standards/libraries.js
- MY WORLD (studio /api/world, guide)
- projects/ep65-o-holy-night/v2/USER-FEEDBACK-v1.md (task input)
- projects/ep65-o-holy-night/PLAN.md (task input)
- projects/ep65-o-holy-night/direction.mjs (task input)
- projects/ep65-o-holy-night/PREVIEW-V1-REPORT.md (task input)

## Project files
- amplitude.mjs
- BRIEF.md
- BUILD-CONTRACT.md
- BUILD-NOTES.md
- camera-report.json
- check.mjs
- create-episode65.mjs
- direction.mjs
- HANDOVER.md
- LEARNINGS-BUILD.md
- load-lyrics65.mjs
- PLAN-B-performance.md
- PLAN-C-camera-light.md
- PLAN.md
- PREVIEW-V1-REPORT.md
- save-pass.mjs
- shots.json
- animals\check-result.json
- animals\check.mjs
- chars\CAST.md
- chars\RIG-ROWS.json
- chars\verify-baby.mjs
- chars\verify.json
- chars\verify.mjs
- motion\MOTION-NOTES.md
- music\analysis.json
- music\timing-lines.json
- music\words.json
- v1-freeze\camera-report.json
- v1-freeze\direction.mjs
- v1-freeze\holy65-data.json
- v1-freeze\Holy65.js
- v1-freeze\Holy65Animals.js
- v1-freeze\Holy65Baby.js
- v1-freeze\Holy65Face.js
- v1-freeze\Holy65Flora.js
- v1-freeze\Holy65Gaze.js
- v1-freeze\Holy65Hands.js
- v1-freeze\Holy65Lights.js
- v1-freeze\Holy65Props.js
- v1-freeze\Holy65Set.js
- v1-freeze\Holy65Sky.js
- v1-freeze\Holy65Tex.js
- v1-freeze\shots.json
- v2\USER-FEEDBACK-v1.md
- chars\specs\balthazar65.json
- chars\specs\caspar65.json
- chars\specs\joseph65.json
- chars\specs\kai65.json
- chars\specs\mama65.json
- chars\specs\mary65.json
- chars\specs\melchior65.json
- chars\specs\mira65.json
- chars\specs\tobi65.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
Every register item 1-22 has a concrete buildable answer with shot numbers or times

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
