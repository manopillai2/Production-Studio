# Handoff 2026-12-18T05-25-33-creative_director-S4

| Field | Value |
|---|---|
| Project | projects/ep64-twinkle-twinkle |
| Version | current |
| Task id | 2026-12-18T05-25-33-creative_director-S4 |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | PARALLEL SPECIALIST PASS S4 (shots 150.48-198.08 s) for: Twinkle Twinkle (ep 64) shot list. Read PLAN.md (A wins; set map, story, marks, MERGE NOTES), PLAN-C-camera-light.md (shot families, rules, light steps, budget) and PLAN-B-performance.md for the actions, plus projects/ep64-twinkle-twinkle/chars/CAST.md for measured heights and BRIEF.md. Cameras must use the real set coordinates; the toddler's face must be in frame on every sung line.. Write the complete SHOT LIST for the song time range 150.48-198.08 s ONLY, strictly inside the locked concept file (do not change the set, clue positions or story): every shot numbered with start-end seconds on lyric words, camera as explicit eye/look/fov keys in set coordinates, who is in frame, the one action, props, the clue fully in frame, light key from pass C. Respect passes B (performance gates) and C (camera and light grammar). Shots >= 1.6 s, cuts within +-0.1 s of a line start or beat, no runs of similar shots. Continue numbering from the shot number given in the handoff. |
| Direction mode | COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (from docs/learnings/INDEX.md, the stages of this role; they override anything below)
In your reply, under Evidence, list the rule ids you applied and how. Detail on a rule: Grep in docs/learnings/ (or: node tools/learnings/find.mjs <words>).
- [PROC-01] One delivered preview (v1) per production: build with our own checks and `--draft` previews, deliver once, report, STOP. No reviewer-driven or self-driven fixing. A further version only with `--feedback "<the user's own words>"` or `--new-direction`. More: CLAUDE.md 0a.
- [PROC-02] Preview first: every round ends with a low-quality preview; 4K, channel package and publishing files only after the user approves AND asks for 4K. A 4K job is not done until `finish.mjs` (intro, end card), 3 thumbnails and PUBLISHING.txt are made and sent. More: export.md "Ep 61 4K".
- [PROC-03] Learnings every round: load the stage brief before the work, follow it, and record each new lesson (topic file, plus a rule line here if permanent) or "none" before reporting done. Check: `node tools/learnings/gate.mjs <ep>`.
- [PROC-04] Delivered videos never change: a rework is a new duplicated version; engine changes are opt-in per shot; freeze the old engine first. More: story.md "Reworking a delivered video".
- [PROC-05] Sessions share the server, the build and the GPU: message the other session before builds, previews and renders; a server start on shared storage fails every running render.
- [PROC-12] Never start or restart a studio server while a render is running: its startup marks every running job failed and the frames are lost. Check for `export-segments.mjs` first, or use a `STORAGE_DIR` copy. More: export.md "Starting a server kills running renders".
- [PROC-13] When a film is matched to another episode, copy its approved builder, then write what the user teaches the new film back into the source episode's notes; never edit the source film itself. More: characters.md "Ep 55 carried back".
- [PROC-06] Creative plans (new and rework) come from the Opus creative director, split into parallel specialist passes by free memory (`node tools/orchestration/passes.mjs`), never one big call.
- [PROC-07] Direction mode: a rework of an Opus-directed film gets corrections only; a rework of a never-directed film is a complete new work (only the song and approved identities stay). More: `tools/orchestration/context.mjs` states the mode.
- [PROC-08] Keep a numbered feedback register; fix every instance of each problem in one round; end with a status for every item, partly done included.
- [PROC-09] Times the user gives: "1:15" is 1 min 15 s of the film (minutes:seconds first). Compare the RENDERED previous and new files at those times before reporting a fix. More: scenes.md "Ep 50 v10".
- [PROC-10] "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) plus close-ups from the rendered file, never a reading of the code.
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
- [SCENE-04] Hiding is measured: sightline check (searchers' head cones against 9 body points, the real set as occluder); fix with gaze, heading, crouch or a real occluder before any camera trick; re-measure contact after moving the hider. More: scenes.md "Where Is Santa V5".
- [SCENE-05] Every character has a station and a role, and the village its own life; prams and bystanders never on the children's path; emotional moments show the faces of giver and receiver. Each child gets a turn with space; handovers show eye contact and thanks.
- [SCENE-06] A character emerging from an opening (chimney, hatch) is judged from the REAL shot camera: the waist and both legs must be visible by the end (feet on something), or the rim reads as a half body in the floor. Check: stills of the emerge shot every 0.25 s. More: scenes.md "Ep 52 final 4K review".
- [SCENE-07] A nativity or sleeping-baby place is sheltered and devotional from the start (cloth tent, soft bedding, woven cloth, lamps, halo), and distant trees are varied and colourful, never one repeated cone. More: scenes.md "Ep 56 v6".
- [SCENE-08] A thing the lyric names (star, moon, tree) is large and clearly in frame on its words, with no roof or canopy over it; walkers go side by side so every face shows. Check: a still on the word. More: scenes.md "Ep 57 v2".
- [MOVE-01] No clipping reaches a preview: design it out first (spacing from measured heads, arm reach, seats and tables fitting the cast), then `check-clipping.mjs <ep>` on every frame; zero confirmed before V1, rerun after changes, never hide with a camera, log each new cause. More: clipping.md.
- [MOVE-02] People move from the feet up: step length from the leg (Froude), age-right capture played at 0.9-1.1x (never speed-scaled), planted foot drifts <= 1 cm and turns flat <= 10 deg, pelvis turns and bobs, heading <= 95 deg/s, walkers face travel, kneel/crouch = knees bend with the hips, offset people. Check: v1-validation movement + foot-sliding. More: movement.md "Ep 61 v2".
- [MOVE-03] Getting into or over anything is a staged climb on visible steps with planted feet, never an arc or a float. Check: frame by frame.
- [MOVE-04] Hands: keep the bind pose (never roll from an assumed neutral); gesture hand = the side of the target; palm flips are fixed with forearm-twist `palmLevel` after arm IK; a new Bells engine copy must not reuse the old hand-away-from-face line. Check: `tools/checks/anatomy.js`, `check-hand-body.js`, `check-hand-head.js`.
- [MOVE-05] Adults are not machines: no pose or gaze switched by a time test without a blend; when something tips or falls, everyone present reacts. Check: palm speed and head turn rate. More: movement.md "Ep 43 final v2".
- [MOVE-06] Pets: a calm diagonal-pair walk; they arrive before they matter and are out of frame at the emotional climax.
- [FACE-02] Lip-sync uses the voice, not only word times: blend vocal loudness into the visemes; no mouth smaller than 85% of the sung amplitude. Check: `tools/checks/check-lipsync.js` on every line. Eyes look at the task or partner; expressions follow the activity.
- [FACE-03] Face layers (eyelid and mouth copies) get the same receiveShadow as the face mesh (false), or a dark ring appears round the eye. More: faces.md "ep 42 eye patch".
- [GATE-03] Before a delivered preview run `node tools/checks/v1-validation.mjs <ep>` on the draft: movement, foot sliding, clipping, attachment, gaze, animals, faces, contact, with numbers and times. Mandatory from ep 62 (or `v1Validation: true`); older films: advisory. Fix every high finding or say why; numbers never replace the strips. More: tools/checks/v1-validation/README.md.
- [MOVE-09] The user's repeated complaints are measured on every film before delivery: five-finger hands (close still), no body part inside furniture (3-D joint depth), walk <=0.6 m/s and turn <=95 deg/s, staged sit/climb, cup gripped and lifted by both hands, people face what they sing about, hands/nods/bounce on words and beat, detailed furniture. More: scenes.md "Ep 54 v3".
- [MOVE-11] After any change of cast or rig, look at frame strips of EVERY movement class (walk, turn, stop, kneel, sit, pick up, hug, raise, wave, dance, each animal) before any full render; gait comes from the measured leg length, not hips height, and arms swing in arcs about the shoulder. Passing speed checks is not proof. More: movement.md "Ep 56 v3".
- [MOVE-13] Hands are judged in close stills from the front: short soft fingers in one even skin tone, never sinking into the clothes (measure hand vertices against the body outline), and clasped hands sit side by side, never crossing. More: characters.md "Ep 56 v6".
- [MOVE-14] A held tool or given object drives both people's hands: grip points on the object, reach checked against arm length, contact then release; never aim the prop at the hands. More: movement.md "Ep 57 v2".
- [MOVE-15] Human motion (user 17 Dec 2026; replaces MOVE-12): start from the Motion Lab (HumanLab, lively clips), never damp the capture (report played-vs-raw amplitude per body group), resting habits and reactive faces, WATCH 12 fps front+side strips and write what was seen, readable full-body cameras. Puppet look passing numbers = failure. More: movement.md "Human motion quality".
- [MOVE-16] A declared touch or hold puts the palm on the surface: gap <= 1.5 cm, never inside more than 1.5 cm, no hover; carried objects move with the hand in the same frame; put-down objects rest on what is under them; a carried baby's head is supported (forearm or palm <= 8 cm). Out of reach: move body or object. Check: v1-validation contact + attachment.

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


## Project files
- amplitude.mjs
- BRIEF.md
- BUILD-CONTRACT.md
- check.mjs
- PLAN-B-performance.md
- PLAN-C-camera-light.md
- PLAN.md
- setup-episode64.mjs
- chars\CAST.md
- chars\measure64.json
- chars\RIG-ROWS.json
- chars\RIG-V3.md
- chars\validate_rig.mjs
- motion\add-entries64.mjs
- motion\bake64.mjs
- motion\manifest64.mjs
- motion\MOTION-NOTES.md
- motion\pending-entries.json
- motion\survey64.mjs
- motion\turnsurvey64.mjs
- music\timing-lines.json
- music\words.json
- chars\specs\granny64.json
- chars\specs\teo64.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
Actionable, specific, buildable on this engine; every claim tied to evidence; unverified items listed.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
