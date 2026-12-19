# Learnings index

**How this is used (enforced, 10 Dec 2026).** Nobody reads this folder top to bottom. Each stage of the work loads only its rules:

- `node tools/learnings/brief.mjs <stage> --ep <episodeId>` prints the rules of that stage and writes `logs/learnings/episode-<ep>/applied-<round>.md`.
- Fill that file: one line of evidence per rule (what was measured or seen), or `n/a: why`, and the `NEW:` line (new lessons, or `none`).
- `tools/render/preview.mjs` refuses a delivered preview, and `tools/checks/release-gate.mjs` fails a final, until `node tools/learnings/gate.mjs <ep>` passes.
- Detail behind a rule: `node tools/learnings/find.mjs <words>` (sections of the topic files; `--show file.md:line` prints one section).

**Feedback from the user is a lesson.** In a feedback round the gate does not accept a bare `NEW: none`: each feedback item is written up as a lesson, or the line says which existing rule already covers it (and then that rule was not followed: sharpen it or give it a check).

**Adding a lesson.** Write the story (what went wrong, the measurement, the fix) in its topic file. If it must hold in every film, add ONE rule line below in this exact format, or better, sharpen an existing rule:

`- [ID-00] stage,stage | topic | Rule that can be checked. Check: how. More: where the detail is.`

Stages: `always` (every task), `plan`, `assets`, `build`, `check` (before the delivered preview), `rework` (a feedback round), `final` (4K), `shorts`.
Limits: at most 60 rules, 420 characters each (`node tools/learnings/gate.mjs --lint`). Over the limit: merge or retire a rule; old wording goes to `archive/`.
The wording before this format (all the original lines, 10 Dec 2026): `archive/INDEX-2026-12-10-before-compaction.md`.

## Always true
- [PROC-01] always | process | One delivered preview (v1) per production: build with our own checks and `--draft` previews, deliver once, report, STOP. No reviewer-driven or self-driven fixing. A further version only with `--feedback "<the user's own words>"` or `--new-direction`. More: CLAUDE.md 0a.
- [PROC-02] always | process | Preview first: every round ends with a low-quality preview; 4K, channel package and publishing files only after the user approves AND asks for 4K. A 4K job is not done until `finish.mjs` (intro, end card), 3 thumbnails and PUBLISHING.txt are made and sent. More: export.md "Ep 61 4K".
- [PROC-03] always | process | Learnings every round: load the stage brief before the work, follow it, and record each new lesson (topic file, plus a rule line here if permanent) or "none" before reporting done. Check: `node tools/learnings/gate.mjs <ep>`.
- [PROC-04] always | process | Delivered videos never change: a rework is a new duplicated version; engine changes are opt-in per shot; freeze the old engine first. More: story.md "Reworking a delivered video".
- [PROC-05] always | process | Sessions share the server, the build and the GPU: message the other session before builds, previews and renders; a server start on shared storage fails every running render.
- [PROC-12] always | process | Never start or restart a studio server while a render is running: its startup marks every running job failed and the frames are lost. Check for `export-segments.mjs` first, or use a `STORAGE_DIR` copy. More: export.md "Starting a server kills running renders".
- [PROC-13] plan,assets | process | When a film is matched to another episode, copy its approved builder, then write what the user teaches the new film back into the source episode's notes; never edit the source film itself. More: characters.md "Ep 55 carried back".
- [PROC-06] plan,rework | process | Creative plans (new and rework) come from the Opus creative director, split into parallel specialist passes by free memory (`node tools/orchestration/passes.mjs`), never one big call.
- [PROC-07] rework | process | Direction mode: a rework of an Opus-directed film gets corrections only; a rework of a never-directed film is a complete new work (only the song and approved identities stay). More: `tools/orchestration/context.mjs` states the mode.
- [PROC-08] rework | process | Keep a numbered feedback register; fix every instance of each problem in one round; end with a status for every item, partly done included.
- [PROC-09] rework | process | Times the user gives: "1:15" is 1 min 15 s of the film (minutes:seconds first). Compare the RENDERED previous and new files at those times before reporting a fix. More: scenes.md "Ep 50 v10".
- [PROC-10] check,rework | process | "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) plus close-ups from the rendered file, never a reading of the code.
- [PROC-11] assets | process | Public videos use only cleared sources: check `docs/local-studio/COMMERCIAL-LICENSING-REGISTER.md` first; Hunyuan3D outputs and BRIA RMBG are not usable.
- [STORY-01] plan | story | Every rhyme is a small film: story progression, singer map, per-character performance, each chorus its own purpose; teaching actions, musical props, scenery jobs and character arcs are written before any render. More: story.md "Ep 57 v4 review". No activity over 40 s unchanged; show links (collect, eat, farewell).
- [STORY-02] plan,build | story | Kids first: few props, one action per shot, timed to the lyric word; the named object fully in frame. Cast on screen within 3 s.
- [STORY-03] plan,build | music | The user's song stays untouched; move shots to the song. Nobody mouths a solo line the song lacks; the heard singer is in the picture; only the named singer's mouth moves (everyone in a chorus).
- [CAST-01] plan,assets | faces | Baby-film cast: young soft joyful faces, a round baby-friendly Santa, several children and pets, a rich colourful outdoor world; faces big, close, bright, at child eye height. Check: a close crop of every face against the liked toddler films.
- [CAST-02] plan,assets | faces | Unique cast, one world: characters differ in age, build, face, hair and silhouette, not only colour; pets and people share one style and level of detail; houses, trees and props differ from each other. Check: children's clothes front-on and close.
- [CAST-03] assets | local-ai | Local characters need a standing reference picture (the model copies the pose). Show the user the character in the studio with no viewer overrides before My World; never approve it for them. More: local-ai.md.
- [CAST-04] assets | local-ai | Local AI and GPU jobs are sized by measured free RAM, VRAM, GPU % and CPU % (`tools/resources.mjs`), never a fixed count; queue the rest. More: local-ai.md.
- [CAST-05] assets,build | scenes | Asset quality gate before animating: code-built assets beside our best character in close-up; every character has a `rig` clip row in `assets` before the first draft (the engine dies silently otherwise).
- [CAST-06] build,check | faces | Human-shaped (MPFB) characters in shell clothes: every child's top has a smooth loose front (`plain` + `relax_front`), and short skirts and coats are weighted to the thighs; look at close front-lit and kneeling stills before any render. More: characters.md "Ep 56 v2".
- [CAST-07] plan,assets | faces | Realism target (user, 12 Dec 2026): living characters and animals at 5 of 10 (1 = toy-like code cast, 10 = photoreal): natural bodies, real skin, cloth and fur, gentle faces; children keep slightly larger heads on sturdy necks. Check: close stills and film frames. More: characters.md "Ep 55 v2".
- [CAST-08] plan,assets,rework | faces | Faces for kids (user, Ep 55, 57): smooth skin, round open eyes with a big iris, soft nose and chin, no long lashes, teeth, moles or lid lines. Make people unique by iris colour, brows, head, hair, never by narrow, tilted or lidded eyes; happy eyes are lower-lid arcs. Check: close stills of every expression. More: characters.md "Ep 55 v8", "Ep 57 v3".
- [CAST-09] plan,assets,rework | faces | Costumes read as real cloth: one continuous surface per garment (never projected onto other garments), no level ledges or rings, never-level hems, painted weave, seams and sewn details. Check: close front, side and back stills. More: characters.md "Ep 57 v2".
- [CAM-01] build,check | scenes | Cameras face the faces: a still per shot first; the camera on the side the performers face; no back of a head, tree or prop within 1.5 m of the lens; singers face the lens on their lines. Check: stills of every shot. More: scenes.md "Ep 52". Let an important interaction hold (3 s+); nothing in front of it.
- [CAM-02] check | scenes | Camera obstruction is measured: `tools/preview/check-camera-obstruction.js` (wall-filled frames, lens in geometry, hidden heads). Fix by moving cast and camera into the room, never by hiding the wall.
- [CAM-03] build,check | scenes | Every shot shows every character in the scene, faces to the lens; no head behind another head, Mommy or the tree; no `solo` hiding. Check: `projects/ep33-where-is-santa/v6/check-vis.js` on every group shot.
- [SCENE-01] build | scenes | Continuity: characters keep their places across cuts; a change of place is a shown walk; nobody appears from nowhere (no hide, unhide or jump inside a shot); entrances are walks from outside the frame, shown in the shot that carries them; hugs come from the front.
- [SCENE-02] build,check | scenes | White light, not orange: near-white light and a neutral grade in every scene, sunset, dusk and indoor too; warmth only on small objects; night films darken the hemisphere. Check: frame red/blue ratio 0.85-1.3, never 1.5+. More: scenes.md "White light".
- [SCENE-03] check | scenes | Look at close stills of every object class the user named, indoors too (rebuilding the outdoor trees leaves the indoor tree faceted); when characters move to a new place, remove the old place's props. More: scenes.md "Ep 52 v4".
- [SCENE-04] build,check | scenes | Hiding is measured: sightline check (searchers' head cones against 9 body points, the real set as occluder); fix with gaze, heading, crouch or a real occluder before any camera trick; re-measure contact after moving the hider. More: scenes.md "Where Is Santa V5".
- [SCENE-05] build | scenes | Every character has a station and a role, and the village its own life; prams and bystanders never on the children's path; emotional moments show the faces of giver and receiver. Each child gets a turn with space; handovers show eye contact and thanks.
- [SCENE-06] build,check | scenes | A character emerging from an opening (chimney, hatch) is judged from the REAL shot camera: the waist and both legs must be visible by the end (feet on something), or the rim reads as a half body in the floor. Check: stills of the emerge shot every 0.25 s. More: scenes.md "Ep 52 final 4K review".
- [SCENE-07] plan,assets | scenes | A nativity or sleeping-baby place is sheltered and devotional from the start (cloth tent, soft bedding, woven cloth, lamps, halo), and distant trees are varied and colourful, never one repeated cone. More: scenes.md "Ep 56 v6".
- [SCENE-08] plan,build,check | scenes | A thing the lyric names (star, moon, tree) is large and clearly in frame on its words, with no roof or canopy over it; walkers go side by side so every face shows. Check: a still on the word. More: scenes.md "Ep 57 v2".
- [MOVE-01] plan,assets,build,check,rework,final | movement | No clipping reaches a preview: design it out first (spacing from measured heads, arm reach, seats and tables fitting the cast), then `check-clipping.mjs <ep>` on every frame; zero confirmed before V1, rerun after changes, never hide with a camera, log each new cause. More: clipping.md.
- [MOVE-02] build,check,rework | movement | People move from the feet up: step length from the leg (Froude), age-right capture played at 0.9-1.1x (never speed-scaled), planted foot drifts <= 1 cm and turns flat <= 10 deg, pelvis turns and bobs, heading <= 95 deg/s, walkers face travel, kneel/crouch = knees bend with the hips, offset people. Check: v1-validation movement + foot-sliding. More: movement.md "Ep 61 v2".
- [MOVE-03] build | movement | Getting into or over anything is a staged climb on visible steps with planted feet, never an arc or a float. Check: frame by frame.
- [MOVE-04] build,check | movement | Hands: keep the bind pose (never roll from an assumed neutral); gesture hand = the side of the target; palm flips are fixed with forearm-twist `palmLevel` after arm IK; a new Bells engine copy must not reuse the old hand-away-from-face line. Check: `tools/checks/anatomy.js`, `check-hand-body.js`, `check-hand-head.js`.
- [MOVE-05] build,check | movement | Adults are not machines: no pose or gaze switched by a time test without a blend; when something tips or falls, everyone present reacts. Check: palm speed and head turn rate. More: movement.md "Ep 43 final v2".
- [MOVE-06] build | movement | Pets: a calm diagonal-pair walk; they arrive before they matter and are out of frame at the emotional climax.
- [FACE-01] check | faces | Zoom on every singer's face while singing (a broken jaw and shut eyes pass full-frame sheets); eyes open unless the moment needs them shut; every `jaw: true` toon id has the broken mouth.
- [FACE-02] build,check | faces | Lip-sync uses the voice, not only word times: blend vocal loudness into the visemes; no mouth smaller than 85% of the sung amplitude. Check: `tools/checks/check-lipsync.js` on every line. Eyes look at the task or partner; expressions follow the activity.
- [FACE-03] build | faces | Face layers (eyelid and mouth copies) get the same receiveShadow as the face mesh (false), or a dark ring appears round the eye. More: faces.md "ep 42 eye patch".
- [GATE-01] check,final | process | All gates run on the draft before the delivered preview: `check-all.mjs <ep>` (quality, clearance, motion, clipping, motion QA, V1 validation) plus obstruction, hand-head, hand-body, lips, hiding, framing; fix faults, do not list them. Last, on the final direction, re-run hiding, foreground and anatomy, then watch the MP4 as a viewer. More: export.md "Santa V3".
- [GATE-03] check,rework,final | process | Before a delivered preview run `node tools/checks/v1-validation.mjs <ep>` on the draft: movement, foot sliding, clipping, attachment, gaze, animals, faces, contact, with numbers and times. Mandatory from ep 62 (or `v1Validation: true`); older films: advisory. Fix every high finding or say why; numbers never replace the strips. More: tools/checks/v1-validation/README.md.
- [FINAL-01] final | export | Confirm the title with the user before 4K: it is drawn inside the opening (`look.title_text`), so a rename costs a whole new 4K.
- [FINAL-02] final | export | 4K: `export-segments.mjs` (a fresh browser per piece), then `finish.mjs`; detached, heavy apps closed; verify with the jobs table and ffprobe, not the log text; check late frames; render the last delivered preview unchanged.
- [FINAL-03] final | export | Channel package on every final: intro v2, brand lettering, bright watermark bottom-right and faint middle-left, end card B, captions shifted; the self-review .md is written before the release gate, and the gate must pass. More: export.md "Channel package".
- [FINAL-04] final | export | PUBLISHING.txt beside every final: title, detailed description, tags filled to YouTube's 500 (+2 per multi-word tag, +1 per comma). More: export.md "YouTube publishing text".
- [FINAL-05] final | export | Thumbnails use the B5c sticker style through `tools/render/thumbnail-style.mjs`. More: STUDIO-STANDARDS "Thumbnails".
- [FINAL-06] final | export | A scheduled 4K start: record the approval at the start time with the user's exact words; chain 1-hour wakeups until then.
- [SHORT-01] shorts | shorts | Shorts follow `docs/standards/SHORTS-STANDARDS.md` and shorts.md: native vertical re-render, 1-2 s hook, no intro or outro, seamless loop, synced lyrics, own SEO, QA before review; previews only (540x960).
- [MOVE-09] build,check,rework | movement | The user's repeated complaints are measured on every film before delivery: five-finger hands (close still), no body part inside furniture (3-D joint depth), walk <=0.6 m/s and turn <=95 deg/s, staged sit/climb, cup gripped and lifted by both hands, people face what they sing about, hands/nods/bounce on words and beat, detailed furniture. More: scenes.md "Ep 54 v3".
- [MOVE-11] build,check,rework | movement | After any change of cast or rig, look at frame strips of EVERY movement class (walk, turn, stop, kneel, sit, pick up, hug, raise, wave, dance, each animal) before any full render; gait comes from the measured leg length, not hips height, and arms swing in arcs about the shoulder. Passing speed checks is not proof. More: movement.md "Ep 56 v3".
- [MOVE-13] build,check,rework | movement | Hands are judged in close stills from the front: short soft fingers in one even skin tone, never sinking into the clothes (measure hand vertices against the body outline), and clasped hands sit side by side, never crossing. More: characters.md "Ep 56 v6".
- [MOVE-14] build,check,rework | movement | A held tool or given object drives both people's hands: grip points on the object, reach checked against arm length, contact then release; never aim the prop at the hands. More: movement.md "Ep 57 v2".
- [MOVE-15] build,check,rework | movement | Human motion (user 17 Dec 2026; replaces MOVE-12): start from the Motion Lab (HumanLab, lively clips), never damp the capture (report played-vs-raw amplitude per body group), resting habits and reactive faces, WATCH 12 fps front+side strips and write what was seen, readable full-body cameras. Puppet look passing numbers = failure. More: movement.md "Human motion quality".
- [MOVE-16] build,check,rework | movement | A declared touch or hold puts the palm on the surface: gap <= 1.5 cm, never inside more than 1.5 cm, no hover; carried objects move with the hand in the same frame; put-down objects rest on what is under them; a carried baby's head is supported (forearm or palm <= 8 cm). Out of reach: move body or object. Check: v1-validation contact + attachment.

## Topics
Search them with `node tools/learnings/find.mjs <words>`; list their sections with `--headings [file.md]`. Do not read a topic file whole.

| File | Covers |
|---|---|
| [story.md](story.md) | Planning a rhyme, kids-first rules, checklist, costs |
| [faces.md](faces.md) | Meshy models, eyes, singing mouths, code-built characters |
| [movement.md](movement.md) | Gestures, walks, riding, contact, hands, pets |
| [scenes.md](scenes.md) | Landscape, sets, staging, framing, light, cameras |
| [music.md](music.md) | Song handling, timing, singers |
| [export.md](export.md) | Rendering, 4K, channel package, publishing text, Windows quirks |
| [local-ai.md](local-ai.md) | Local character generation, GPU scheduling, licences |
| [process.md](process.md) | Checks before handing over, working method |
| [shorts.md](shorts.md) | Stage 6 Shorts |
| [characters.md](characters.md), twelve-days-*.md | Cast notes; the Twelve Days production |
