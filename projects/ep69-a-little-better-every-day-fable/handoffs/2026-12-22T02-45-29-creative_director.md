# Handoff 2026-12-22T02-45-29-creative_director

| Field | Value |
|---|---|
| Project | projects/ep69-a-little-better-every-day-fable |
| Version | current |
| Task id | 2026-12-22T02-45-29-creative_director |
| Assigned role | Creative Director (agent `bunny-meadow-creative-director`, model opus) |
| Objective | ONE FOCUSED PLANNING CALL for: new production ep 69: A Little Better Every Day (Mon-Sun habits learning song, 185 s), directed by Fable 5.2 as a comparison with an earlier Opus plan you must NOT see; plan per BRIEF.md, CREATIVE-PERFORMANCE.md, MOTION-CATALOGUE.md. Real-world believable homes and human motion, cartoon cuteness for the children. Consolidate the alternatives you considered, your evaluation and the final direction in this one reply; deliver the implementation-ready plan (docs/standards/CREATIVE-PERFORMANCE.md F; Movement table with catalogue ids; timestamped shot objectives; three thumbnail concepts; duration). Do not ask the main session to call you again. |
| Direction mode | COMPLETE NEW WORK: the Opus director never directed this production. Treat the rework as a brand-new film direction (new concept, world, camera language, choreography, performance); do not polish the old version. Keep only the song and approved identities. |
| Cost boundary | No paid Meshy calls are approved for this task. If an asset is needed, list it with the exact call count and credits and stop; the user decides. Claude: one focused pass; do not loop or re-plan settled decisions. |

## Mandatory rules (from docs/learnings/INDEX.md, the stages of this role; they override anything below)
In your reply, under Evidence, list the rule ids you applied and how. Detail on a rule: Grep in docs/learnings/ (or: node tools/learnings/find.mjs <words>).
- [PROC-01] One delivered preview (v1) per production: build with our own checks (no full-length draft; short diagnostic clips only, 15 s combined), deliver once, report, STOP. No reviewer-driven or self-driven fixing. A further version only with `--feedback "<the user's own words>"` or `--new-direction`. More: CLAUDE.md 0a.
- [PROC-02] Preview first: every round ends with a low-quality preview; 4K, channel package and publishing files only after the user approves AND asks for 4K. A 4K job is not done until `finish.mjs` (intro, end card), 3 thumbnails and PUBLISHING.txt are made and sent. More: export.md "Ep 61 4K".
- [PROC-03] Learnings every round: load the stage brief before the work, follow it, and record each new lesson (topic file, plus a rule line here if permanent) or "none" before reporting done. Check: `node tools/learnings/gate.mjs <ep>`.
- [PROC-14] NO AI REVIEW unless the user asks (user, 19 Dec 2026; replaces "review once"): local technical checks only, then deliver. No looking at stills, strips or sheets to judge the result; this wins over any "look/watch" wording in other rules (write `n/a: visual review off`). More: CLAUDE.md 0c.
- [PROC-04] Delivered videos never change: a rework is a new duplicated version; engine changes are opt-in per shot; freeze the old engine first. More: story.md "Reworking a delivered video".
- [PROC-05] Sessions share the server, build and GPU: message the other session before builds, previews, renders. Never start or restart a studio server while a render runs (startup marks running jobs failed, frames lost): check for export-segments.mjs or use a STORAGE_DIR copy. More: export.md "Starting a server kills running renders".
- [PROC-13] When a film is matched to another episode, copy its approved builder, then write what the user teaches the new film back into the source episode's notes; never edit the source film itself. More: characters.md "Ep 55 carried back".
- [PROC-06] ONE focused Opus creative-director planning call per project (`passes.mjs ... --ep <ep>`); parallel passes (`--multi`) only for a complex production the user asks for. A rework of an Opus-directed film gets corrections only; a never-directed film is a complete new work (only song and approved identities stay). More: `tools/orchestration/context.mjs`.
- [PROC-11] Public videos use only cleared sources: check `docs/local-studio/COMMERCIAL-LICENSING-REGISTER.md` first; Hunyuan3D outputs and BRIA RMBG are not usable.
- [STORY-01] Every rhyme is a small film: story progression, singer map, per-character performance, each chorus its own purpose; teaching actions, musical props, scenery jobs and character arcs are written before any render. More: story.md "Ep 57 v4 review". No activity over 40 s unchanged; show links (collect, eat, farewell).
- [CREATE-01] Kids first (folds STORY-02): few props, one action per shot on its lyric word, named object in frame, cast on screen within 3 s. Design the first 30 s (subject and song at once, singing by 5 s, a development every 5-10 s), 3 thumbnail concepts, retention plan in PLAN.md; max 1 plan review, 1 checklist, 1 correction pass. More: docs/standards/CREATIVE-PERFORMANCE.md.
- [STORY-03] The user's song stays untouched; move shots to the song. Nobody mouths a solo line the song lacks; the heard singer is in the picture; only the named singer's mouth moves (everyone in a chorus).
- [STORY-04] No one only stands and sings (user, ep 65): something visible changes every few seconds, above all in the first 45 s; pets act. Cut like cinema: every 3rd-4th shot shows the other story thread, and a lyric naming something (birth, child, star) shows it; never only follow the walkers. Check: list each shot's action. More: scenes.md "Ep 65 v1 feedback", "Ep 65 v2 feedback".
- [CAST-01] Baby-film cast: young soft joyful faces, a round baby-friendly Santa, several children and pets, a rich colourful outdoor world; faces big, close, bright, at child eye height. Check: a close crop of every face against the liked toddler films.
- [CAST-02] Unique cast, one world: characters differ in age, build, face, hair and silhouette, not only colour; pets and people share one style and level of detail; houses, trees and props differ from each other. Check: children's clothes front-on and close.
- [CAST-03] Local characters need a standing reference picture (the model copies the pose). Show the user the character in the studio with no viewer overrides before My World; never approve it for them. More: local-ai.md.
- [CAST-04] Local AI and GPU jobs are sized by measured free RAM, VRAM, GPU % and CPU % (`tools/resources.mjs`), never a fixed count; queue the rest. More: local-ai.md.
- [CAST-05] Asset quality gate before animating: code-built assets beside our best character in close-up; every character has a `rig` clip row in `assets` before the first draft (the engine dies silently otherwise).
- [CAST-07] Realism target (user, 12 Dec 2026): living characters and animals at 5 of 10 (1 = toy-like code cast, 10 = photoreal): natural bodies, real skin, cloth and fur, gentle faces; children keep slightly larger heads on sturdy necks. Check: close stills and film frames. More: characters.md "Ep 55 v2".
- [CAST-08] Faces for kids (user, Ep 55, 57): smooth skin, round open eyes with a big iris, soft nose and chin, no long lashes, teeth, moles or lid lines. Make people unique by iris colour, brows, head, hair, never by narrow, tilted or lidded eyes; happy eyes are lower-lid arcs. Check: close stills of every expression. More: characters.md "Ep 55 v8", "Ep 57 v3".
- [CAST-09] Costumes read as real cloth: one continuous surface per garment (never projected onto other garments), no level ledges or rings, never-level hems, painted weave, seams and sewn details. Check: close front, side and back stills. More: characters.md "Ep 57 v2".
- [CAM-04] No animal, prop or person covers a face or an action, and no shot is from behind (user, ep 65: donkey in front of the family). The occlusion test counts characters and animals as occluders, not only the set; a test that skips them is not a clean result. Check: rays from lens to every face, all bodies included. More: scenes.md "Ep 65 v1 feedback".
- [SCENE-03] Look at close stills of every object class the user named, indoors too; trees, grass, flowers and houses come from the liked episode's world (ep 63), never blobs, flat planes or neon boxes; remove the old place's props on a move; prove the ground is drawn (a downward ray hits it). More: scenes.md "Ep 52 v4", "Ep 64 draft-3 feedback".
- [SCENE-07] A nativity or sleeping-baby place is sheltered and devotional from the start (cloth tent, soft bedding, woven cloth, lamps, halo), and distant trees are varied and colourful, never one repeated cone. More: scenes.md "Ep 56 v6".
- [SCENE-08] A thing the lyric names (star, moon, sky, tree, day chart) is large, in frame on its word, facing the lens (a close-up per sung day word), no roof over it, singer looks at it; a home is rooms plus fenced garden; toddlers get stools for reach. Check: check-faces.mjs, check-collide.mjs. More: scenes.md "Ep 57 v2", "Ep 68 v3".
- [MOVE-01] Design clipping out first (spacing from measured heads, arm reach, seats and tables fitting the cast) and leave visible clipping to the user to judge; the clipping gate was removed by the user on 19 Dec 2026. More: clipping.md. Seat, table, board sized to the measured cast (ep 68).
- [MOVE-15] Human motion: use the shared motion package automatically (MOTION-WORKFLOW.md: Movement table, reuse catalogue ids, new actions built in package+Lab, no motion code in episodes); never damp the capture; age mechanics, not scaled adults; never call it natural before the user does. Check: scene-check.mjs, guard.mjs. More: MOTION-SYSTEM.md, movement.md.
- [CAM-05] Framing targets (user, ep 67 v2 review, 21 Dec 2026): close-up shows the whole face (forehead to chin); medium shot: the character fills 65-80% of the frame height, hands and the demonstrated object visible; group shot: children 55-75% of the height, faces separated and readable; establishing shot short, little grass, sky or empty foreground; 5-10% safety margins; no lamp, tree, post, fence, flower or basket handle between lens and a face, hand, star or learning action. Check: project the faces and hands for every shot and measure height share and margins (framing script). More: scenes.md "Ep 67 v3 framing".

## Standards (open only what you need; do not read whole files)
- docs/standards/STUDIO-STANDARDS.md (grep its "## " headings)
- docs/standards/CREATIVE-PERFORMANCE.md (opening, retention plan, thumbnails, duration, limits)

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
- projects/ep69-a-little-better-every-day-fable/BRIEF.md (task input)
- projects/ep69-a-little-better-every-day-fable/LYRICS.txt (task input)
- projects/ep69-a-little-better-every-day-fable/music/analysis.txt (task input)
- docs/standards/CREATIVE-PERFORMANCE.md (task input)
- docs/animation/MOTION-CATALOGUE.md (task input)
- docs/animation/MOTION-RULES.md (task input)
- docs/standards/USER-PREFERENCES.md (task input)

## Project files
- BRIEF.md
- setup-episode69.mjs
- music\words.json

## Known limits
See docs/guides/PRODUCTION-CAPABILITIES.md; say plainly when a requirement needs something the engine cannot do.

## Acceptance criteria
Actionable, specific, buildable on this engine; every claim tied to evidence; unverified items listed.

## Reply format (required)
1. Completed work  2. Recommendations or results  3. Evidence (files, times, measurements)  4. Assumptions
5. Unresolved issues  6. Technical dependencies  7. Next actions  8. Validation status (what you inspected, what you could not)
