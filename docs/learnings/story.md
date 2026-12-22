# Learnings: Creative, process and checklists

## 1. Making a good nursery-rhyme video (creative lessons)

- **"Scenery" vs "landscape".** *Scenery* is the stage the characters stand on: a Stage 2 location card and its 3D model. *Landscape* is everything around it out to the horizon: sky, clouds, hills, trees, river, houses and birds. A small scenery model with no landscape looks like a green disc floating in blue. Always design both.
- **The world must feel alive.** The first review said it plainly: the world felt static. Viewers notice:
  - **moving water**, such as a river that flows;
  - **things moving in the wind**, such as trees, flowers and grass;
  - **life in the background**, such as birds;
  - **colour around the play area**, such as colourful houses and flowers.

  These are now landscape options (section 6). Turn them on by default for outdoor songs.
- **Colour.** Rhymes channels use saturated pastels with bright accents: rainbow props, pastel walls with bright red, blue and purple roofs, and pink or orange skies at sunset. (User, 7 Dec 2026: keep the LIGHT near white in every scene; an orange cast reads as dull. See scenes.md "White light".) If an asset looks dull next to the characters, regenerate it more colourful rather than trying to fix it with lighting.
- **Never reuse a previous project's props or sceneries unless the user asks.** The user wants each video to look new. Characters can be reused when the user says so (Mira and Mango were). Check Stage 2 for cards matched from My World by name: a "Sunny Meadow" card silently reused an old model.
- **Repetition reads as "copy-paste".** If the same gesture, framing or close-up repeats in every chorus, viewers notice. Vary the following:
  - the shot size (wide → full → medium → close-up);
  - the camera move;
  - who is featured;
  - the gesture's energy and the number of waves (the engine now varies these automatically; see section 5).
- **Actions must be big enough to see.** A wave in an extreme-wide shot is invisible, and the user reported that "waving is not working". The wave was working, but the character was tiny. Put gesture lines in **full or medium shots**.
- **Title card and end card belong in the upper third**, so they never cover the characters.
- **Shot length.** A still camera longer than about 8 seconds feels slow. Add a slow push-in (dolly-in) or a pan; Shot Doctor flags these.

## 2. World Style, references and Claude

- **World Style is compulsory input to every Claude call**: direction, characters, props, sceneries and landscapes. `worldFor(reference)` in `server/src/index.js` builds it.
- **The reference chooser** asks on every Claude call what to use:
  - *My World*: the description only;
  - *My World + characters*: also sends existing character images;
  - *Something new*: the description pasted in the box.

  Use "Something new" when the user wants a fresh look for one item.
- **Inspiration screenshots** (World Style → Inspiration) are reference only, about 80% of the ideas. The prompt tells Claude never to copy them.
- **Claude output size.** A 36-shot animation plan was longer than a 16k output limit and got cut off. Fix: `claudeJSON` now **streams** (`client.beta.messages.stream(...).finalMessage()`) with `max_tokens: 64000` and throws a clear error when `stop_reason === 'max_tokens'`. Always stream long calls.
- **Model and fallbacks.** The default is `claude-opus-5-5` (overridable with `CLAUDE_MODEL`), with server-side fallbacks and `effort: 'medium'`.
- **When you add an engine feature, add it to Claude's prompts too.** Claude can only choose options it knows about. New landscape keys (river, houses, wind, birds) had to be added to `designLandscape`, `worldLandscape` and the shot-director landscape list in `providers.js`.
- **Every look key lives in several places.** Keep them in sync when adding one:
  - `client/src/engine/Landscape.js`: `LOOK_DEFAULTS` and `LOOK_OPTIONS`;
  - `server/src/studio.js`: `LOOK_KEYS`;
  - `server/src/index.js`: `WORLD_LOOK`;
  - `StageAnimate.jsx`: Look panel and per-shot panel;
  - `LandscapeSection.jsx`: `FIELDS`;
  - `WorldStyle.jsx`: WorldLookPanel;
  - `providers.js`: prompts.

## 11. Costs and limits

- **Meshy:**
  - round 1: Mira, Mango, garden, meadow, kite and balloons previews, generations and rigs;
  - round 2: about 137 credits (4 previews ≈ 12, 4 generations ≈ 120, Mango quadruped rig ≈ 5).

  Preview first, and generate 3D only for approved previews.
- **Claude:** the studio doesn't record token usage yet, so costs can only be estimated.
- **Project 05 limits respected:** 2 characters, 2 sceneries, 2 props, 2 landscapes, 3:32 duration. No new subscriptions or paid computing were used.

## 12. Checklist for the next project

1. **World Style**: is the description current? Add inspiration screenshots if wanted.
2. **Stage 1–2**: approve the lyrics. Check that no scenery or prop card was auto-matched from an old project unless that's wanted.
3. **Stage 2 Landscape**: use Claude or set it by hand. Outdoor songs get wind breezy, birds few, houses and flowers, and a river where the story allows.
4. **Stage 3**:
   - preview images before 3D;
   - `remove-islands` when needed;
   - look check;
   - quadruped rig for animals.
5. **Music**: use the user's song when given; align the lyrics with whisper + alignment; add instrumental shots.
6. **Stage 4**:
   - Generate Preview and work through Shot Doctor;
   - one establishing shot per place;
   - gestures in full or medium shots;
   - vary the chorus shots.
7. **Look at frames**: faces (mouth on the face), the river and houses visible, captions in sync.
8. **Export 1080p** with GPU and run the checks in section 9.
9. **Log everything** in `docs/project-XX/EXECUTION-LOG.md`, then set the status to Awaiting User Review.
10. **Kids-first direction** (Project 06):
    - one action per shot, timed to the word;
    - at most three things to follow, and only the props the lyric needs;
    - the named object fully in frame;
    - gestures in medium or full shots;
    - characters face what they play with;
    - an arm's length apart;
    - landscape detail `focus`.

    These rules are also in the World Style and the Claude director prompt.
11. **Before export:**
    - `tools/checks/clearance.mjs` (nothing through anything);
    - a contact sheet (`shots.mjs`);
    - face close-ups AND medium shots (`peek.mjs` with `{face: 0}`);
    - blinks (`__forceBlink`).
12. **After export:** review the MP4 itself (frames from every shot at full size, singing and blink runs), the way the user does.
13. **Render** as a detached process (`Start-Process node export.mjs …`) with Edge, Teams and Phone Link closed.
14. **New characters:** separated fingers in the preview image (Meshy adds finger bones), a small painted closed mouth, and arms and legs clear of the body.
15. **Update LEARNINGS.md the moment** a cause is found or a fix is verified, and commit it with the code.

### Working cost-efficiently (user rule, 28 Nov 2026; applies to every project)
- Sonnet by default, Haiku for routine self-contained helper jobs, **never Opus**. The user-wide rules are in `~/.claude/CLAUDE.md`.
- Search before reading; read only the needed ranges; keep command output short.
- Tile frames into one image; check changed shots first, then one full check before delivery.
- Fix every instance of a problem in one round, and verify in the preview before the ~17 min full render.
- Read this file and `docs/WORK-IN-PROGRESS.md` first on a new project. What cost the most so far was repeated fix-and-render rounds: root causes found late (timing units, the leg solver) and fixes checked on only some shots.

### Permanent professional studio standard (user, 29 Nov 2026)
Full rules: `STUDIO-STANDARDS.md` ("Professional studio quality"). Honest capability map: `PRODUCTION-CAPABILITIES.md`. Per project, in the QA report: the five review views, the artificial-appearance issue table, and feedback classified by type. Applying a standard means adding a measurement or an engine feature, or listing it as not supported; a prompt alone changes nothing on screen.

| Applied now | How | Type |
|---|---|---|
| Slight facial asymmetry, own eye shapes, iris fibres, small eye movements, half blinks | `Toon.js`, fine toon ids only | animation / character |
| Planted-foot sliding, snapping heads, characters moving as copies | `tools/checks/motion.mjs`: run before every export (this video: 20 shots flagged at first, 0 at render) | animation system |
| Each character sways with its own delay and size | direction `leanLR(line, start, late, amp)` | direction |
| Less artificial glow; varied firs | `Winter.js`, bloom 0.3 | rendering / environment |

## 20. Little by Little, Watch It Glow! (project started 29 November 2026)
| What happened | Cause | Lesson / fix |
|---|---|---|
| Brief expected about 3:25; the supplied song is 147.6 s | Estimates in briefs come from the lyric sheet | Measure the song first. The user allows lengthening the music-only parts (vocals untouched), only where the direction needs time: write the shot plan first, then extend on bar lines into a new file |
| Installing the vocal separator failed in the session temp folder | Probably the Windows path limit (very deep scratchpad path) | Python packages with deep trees (torch) go in a short venv path: `C:/Users/atcha/.venvs/dm` |
| Lyric sheet says "Daddy – warm male voice", but no line has a low voice (medians 248–349 Hz, like Mommy's) | The generated song did not follow the singer tags | Before animating mouths, separate the vocals (`demucs --two-stems=vocals`) and measure each line (`projects/ep25-27-little-by-little/music/singers.py`, `timbre.py`). Pitch and formants cannot reliably tell a high-singing man from a woman: give the user a clip to check by ear. The song decides who sings |
| 0.8 GB free of 7.75 GB at the start | Edge alone held 1.3 GB | The user asks to close unneeded processes for the whole project and to re-check memory before heavy steps |
| Meshy baby rig came back with no finger bones; the face finder took Daddy's nose side for an eye and the baby's red collar for lips | Generated models differ | Run `projects/ep25-27-little-by-little/check-mouth.js` (resting, mouth open, eyes closed) for every new character; measured `hint` offsets in `addFace` fix a wrong face |
| Characters jumped, heads and hands snapped | A cue that started before the last one ended blended from the old cue's END value, and walks restarted from the previous destination | Chain cues from wherever the value is (`chain()` in `Glow.js`); each walk starts at the character's position at that moment, with a minimum time for its distance |
| Unlit effect objects showed as dull blobs on the tree | Counting bulbs were visible before their cue | Hide effect objects until their cue, shrink them after it |
| Blocky shadow patches on toddler faces | Self-shadowing on low-polygon skin | `receiveShadow = false` on characters (they still cast shadows) |
| Backs blocked the hanging close-ups | Camera behind the hanger, others in front | Stand the hanger beside the branch, camera in front of it, and leave other characters out of that close-up (`solo`) |

### What worked (use again for multi-character stories)
- **One continuous performance on one set** (`setting.glow`, `GlowStory.js`): shots only choose cameras, so ornaments, positions and light never lose continuity.
- **Pose from scratch each frame with a two-bone solver** for feet and hands: a baby can be lifted, hold a star and place it with measured contact (Daddy's support within 6 mm, ornaments within 3 cm).
- **Measure inside the running preview** (`tools/preview/evalpreview.mjs` + `check-contact.js`, `check-motion.js`, `check-faces.js`): a whole-film contact and motion check takes under 2 minutes and found defects no contact sheet showed.
- **Clean cuts need `look.transition: 'cut'` (singular) or `camera.transition: 'cut'` on each shot.** A wrong key silently leaves automatic dissolves; check finished frames just before every section change for ghosting.
- The captions download (`/api/episodes/:id/captions.srt`) is empty without saved caption rows: write the .srt from the timing data.

### User review of the first "Little by Little" render (29 November 2026)
| What the user saw | Cause | Lesson / fix |
|---|---|---|
| Daddy's clothes stretched when the arms opened | Generated rigs stretch knitwear when upper arms lift far from the rest pose | Keep adult free gestures close and low (outward ≤ 0.2–0.3 arm lengths), elbows pointing down |
| Strange hand movements | The solver left the wrist twist uncontrolled; fast finger wiggles | Give every gesture a palm direction, share the twist with the forearm, no finger wiggling (`Performer.orient`) |
| Bodies hidden behind the tree | Hang positions were beside and behind the tree | Stand on the camera side of any large prop (stand angle within ±75°, never behind its centre) |
| Too much on the tree | Extra ornaments and many lights added for richness | Hang only what the lyric names; few small lights; remove teaching effects after their line |

## Reworking a delivered video (30 November 2026, five productions in one night)
1. Make a new version: duplicate the project (it gets the channel look), and generate the new direction from the old one with a small script (`projects/*/version*.mjs`, `starlight2-make.mjs`). Never edit the delivered direction.
2. Duplicated projects get new card ids: map them by card NAME.
3. Review frames of the delivered video first and write a numbered table (found / done / status) in REWORK-REVIEW.md.
4. Safe, effective improvements: closer framing (about 10-12%, never on rides, trains or object close-ups), faces turned to the viewer, brighter fill light, plain cuts instead of iris transitions, channel package.
5. After tightening, run the quality check for heads at the frame edge and loosen only those shots. A name-matching rule can hit the wrong shot (a "close-up" of the pet decapitated the child): look at every shot frame.
6. What direction changes cannot fix (hair, fur, skin, materials, motion quality, foot slides from the move library) must be reported as open, not claimed.

## "Where Is Santa?" Version 2: why Version 1 regressed and the permanent rules (user, 1 Dec 2026)
| Cause in Version 1 | Rule from now on |
|---|---|
| Plan was a cue sheet of what is visible per line: no journey, no geography, no goals | Plan a miniature film: beginning (curiosity), middle (discoveries that change place, pose, emotion and camera), ending (emotional payoff). Choose one place, connected zones or several places from the story, not a template |
| Kids-first rules read as "static and empty"; three characters on fixed marks for 2 minutes | Slow is not static: every section gives each character a want, a gaze target and an action; no one holds one spot over 12 s without a reason |
| One measured voice became "nobody sings" | Every rhyme gets a singer map: the voice is assigned to an on-screen character (V2: Mommy leads, the children join the hooks); listeners react. Mouths only for the assigned singer |
| A hiding trick (low hips, separate boots and sleeve through a cut panel) instead of the real rig | Test the rig (stand, walk, sit, kneel, reach) before planning; never hide a defect with staging or camera |
| Brief ambiguity dropped the intro and end card | Channel package is mandatory; `tools/checks/release-gate.mjs` fails without them |
| Checks only counted defects | Also check progression, variety, performance and beauty: muted 2 fps sheet, creative self-review in the QA report, compare with our best film |
| Repeated chorus = repeated picture | Same copyable gesture, new place, angle or discovery each time |

Model use: creative direction by the Opus `bunny-meadow-creative-director` agent (one call per decision, transcript checked for the model); building and checks by Sonnet. On V2 the Opus plan fixed a flaw the Sonnet draft had (Santa found at 45 s left 80 s of empty searching).

## Ring Your Little Bells, Version 2 (30 Nov – 1 Dec 2026): permanent production rules from the user's brief
**Why Version 1 repeated old mistakes (root cause, not a new rule):** the newest lessons (Where Is Santa V2 brief) lived only in another project's folder, so nothing loaded them; the build copied a "one performance on one set" template that had no walking, so the plan never asked for any; the checks measured physics only (wrists, overlaps), nothing about story, variety or teaching. Fix: (1) lessons go into `docs/learnings/` the same day, (2) the creative plan is made first by the Opus creative director (`.claude/agents/bunny-meadow-creative-director.md`) and then built, (3) the gates below are written into the plan and checked before any render (`.claude/skills/direct-shots` step 6).
| Rule | How it is applied |
|---|---|
| Educational actions (high/low, left/right, loud/soft, stop/go, open/close, colours, counting, sound) must read without words | Measure the pose at the word: Version 2 `check-v2.js` gates (bell ≥ 5 cm above the shoulder at "high", ~0.45 m drop to "low", left/right on the children's own sides seen from behind in one continuous shot, no blinks within 0.35 s of the word) |
| Musical props behave as instruments | Hold with the fist round the handle, motion comes from the arm, each visible strike lands on a heard tone or sung bell word, swing settles, nothing moves in "be still"; grips measured (`handle off palm`), no bell inside heads or bodies |
| Musical repetition is not visual repetition | Each chorus gets its own purpose (V2: discover, take turns, lamp + lane, parade + tree colours, circle, finale); the copyable gesture may repeat |
| Scenery must take part in the story | Every built place has a job (V2: the stand gives the bells, lamps and arch wake, the bridge is the journey, the tree is the destination) |
| Every character has a want, an arc, a reaction delay and their own habits | V2: Leo curious and quick (0.15 s), Girl the singer and leader (0.25 s), Boy the shy observer (0.5 s) |
| Report model use honestly | Check the subagent transcript for the model id before saying Opus was used |
| Branding | Official intro and end card B via `add-intro.mjs` for every new video and rework |

### Model choice for the creative plan (1 Dec 2026)
- Asking a helper for `model: opus` silently ran Sonnet while `~/.claude/settings.json` limited `availableModels` to Sonnet and Haiku. Always read the helper's transcript for the model that actually ran before reporting it.
- Once Opus was allowed, one Opus planning call (about 25 minutes) gave a clearly better story than the Sonnet draft: it caught a search that ended 80 s too early and made Mommy the lead. Use Opus for the plan only; build, check and render with Sonnet.

## Christmas Tree, Version 5 "The Lantern Tree" (2 Dec 2026): when the user says "new work"
- A new room is not enough. Change place, palette, wardrobe and act structure so the first frame cannot be mistaken for the old film (here: glasshouse and a giant-fir den instead of a living room; emerald/honey/lilac instead of red/cream; no hats; out-in-out-in structure). The earlier polish plan was archived as superseded.
- Build order that worked: measure the dome first, then cameras inside it. A bough dome has far less usable room than its drawing: the measured underside was 1.48 m at r 2.0 but 0 m at r 2.5; children and cameras had to stay at r <= 2.3, so every shot is intimate. Scale the tree (R 3.4) before staging, not after.

## Ep 57 v4 review: staging, pacing, acting (user, 14 Dec 2026; all films)
Review of a 185 s film with 70 shots. Apply at plan stage, before any animation.

Staging and story
1. Opening: the main characters appear within 2-3 s; a toddler hook, not a long aerial (0:00-0:05).
2. No activity section over about 40 s without a clearly new action or composition (kitchen ran 0:06-1:08).
3. People look at what they do and at whom they talk to (children looked down or away 0:12-0:34).
4. In a group activity each child has their own readable action (0:43-1:04).
5. Show the link between activities: collect the finished cookies before leaving to give them (1:08-1:15).
6. A handover has eye contact, acknowledgment and thanks (1:18-1:30).
7. A giving scene is staged clear of foreground objects, with givers and receivers both readable (1:33-1:44).
8. Around a central figure each child gets a staged turn and space; no crowding (1:49-2:14).
9. Eating progresses on screen: bite, smaller piece, chew; food never just vanishes (1:59-2:02).
10. Transitions into a celebration are motivated on screen (2:14-2:23); a departure gets a farewell the others take part in (2:50-2:54).
Movement, faces, camera
11. Dance varies between people and over time; adults differ from children; gentle toddler-friendly moves, not repeated arm raises (2:24-3:01).
12. Group turns are staggered, with real steps (2:31-2:34).
13. No foot sliding, robot walk, stiff elbows, snap turns; gestures move the whole body.
14. Expressions follow the activity: curious baking, excited meeting Santa, happy sharing, grateful receiving.
15. Let important interactions hold; do not cut every 2.6 s (70 shots in 185 s).
16. Cookies, gifts, bells, lanterns and baking things keep look, place and owner across cuts.
17. Lip-sync, blinks and eye direction are validated on the final build.
18. Framing never cuts people or hides an interaction.

## Ep 58 v1: a lullaby with two identical verses (16 Dec 2026)
- A lullaby sung four times needs the action to grow each pass, not repeat: the baby is laid down (pass 1), lifted and rocked (2), waves a tiny hand to his parents (3), and the star's light reaches the hay (4). Singer: Mary only, Joseph hums, so no lip-sync for him.
- The cradle sits between the singer and the lens at the lay-down: the lens is on the north side so her face shows.

## Ep 61 v2 (17 Dec 2026)

User (item 5): "Reduce repetitive staging after 1:30. Introduce meaningful, gentle interactions using existing assets, such as presenting gifts, watching the baby, petting animals, praying and sitting quietly." Workstream log: projects/ep61-away-in-a-manger-v2/v2/LOG-story.md.

- **Count body actions per 20 s, not shots.** The second half had 75 shots and plenty of camera variety, but from 3:19 to 4:49 nobody started a new action except one point, one tuck, one yawn and a wave. Before calling a half "staged", list every person's new body action per 20 s stretch. Each stretch needs at least one new action, and no gesture may repeat in two consecutive stretches.
- **A shot title is not a performance.** Two shot titles ("Teo steps to the shelf", "hugs the toy and steps back") described actions that were never added to the timelines. Check every shot title against the timeline events before review.
- **Gentle beats that read in a lullaby**, built from existing assets only: palms together with head bowed and eyes closed (hand IK + neck/head turn + blink weights); a child squatting and stroking a lying animal (captured squat held as a settle, then a stroke path on the animal's posed head); sitting down on the rug for the rest of the song (a captured floor sit played as one long act). Give each animal a reaction: it lifts its head to the child, flicks an ear and half-closes its eyes.
- **Toddler scale changes contact.** A 0.75 m child's hanging hand is at a lying lamb's head height, so a half turn on the spot 20 cm from the lamb swings the hand into it. Make a quarter turn first, or stand further away. If an animal's face is at a child's face height, a reach to it crosses the child's own face. Have the animal lower its head to the child's chest instead.
- **Looks at animals must aim at the posed head.** The cow and lamb groups stay at the world origin and the beasts move inside them, so a look at the group aimed 6.6 m away for the whole film. Pose the animals before the people's looks and hands, and look at their headPoint.
- **Stateful aim, far target.** Manger58Beast aims its look from the previous frame's head, so a target 40 cm away fed back into a 2 Hz nod. Aim 3 m out along the same line instead.
- **Gate the in-between frame.** The window tool (v2/story/win.mjs) scans 24 fps plus the halfway moment of each frame pair. The first pass of the new beats found 18 pairs that a 4 fps whole-film gate would mostly have missed.

## Ep 61 draft-11 (17 Dec 2026)

- **"Repetitive, same place" is fixed by a second place, not more gestures.** Draft-10 added a new gesture every 20 s and the user still called the second half repetitive: every shot was at the manger. Send the cast somewhere (the yard under the sky) and back, and give each 20 s stretch its own place, lens side and action (walk out, look up and point, walk back).
- **Build an outing from walks the cast already made, reversed.** The arrival lanes (gate to front to marks) were already gate-clean; walking them backwards needs no new paths and keeps the people apart. Keep the singer and the baby at home so the lyric close-ups ("baby", "manger") still have their subject.
- **People who stand side by side across the lens line hide each other.** Two children 0.8 m apart east-west read as one from the east or west; frame them from the north or south (here a low lens just inside the open front looking up at their faces against the sky).

## Ep 64 v2 (18 Dec 2026)
- The adult's purpose must be one visible job with a goal and an end action (Granny Rose = lamplighter: three lamps, walks Teo home, tucks him in, turns her lantern down). "Who is she and what is she doing" must be answerable from the stills alone.

## Ep 69 permanent learnings: story and teaching (user, 22 Dec 2026, permanent learning update after ep 69 V4 "Perfect"; canonical text: other files point here)
Tags: plan, build, check. Fable plans these; Opus builds and measures them.
- **EP69-L01 Storytelling objects are visible.** Every object the lyric or action needs is in the picture and doing its job: a watering can with a stream reaching the soil, a real toothbrush, a recognisable cup, food reaching the mouth, toys visibly collected and placed. An empty-hand mime is not enough when the object carries the lesson. Plan: the Props column names it per shot. Check: the object is in frame (projected) on its lyric word.
- **EP69-L03 Teaching actions are demonstrated in full, on the lyric.** "Reach your fingers to the sky": both arms fully above the head, fingers open. "Touch your toes": bend and reach to the feet. Hand-washing: water, soap, rub, scrub, rinse. Toys away: pick up, carry, place, release. Looking at the destination does not complete the action. Plan: each teaching line lists its steps; build: each step is timed to its word.
- **EP69-L11 Shared stations are sequenced.** Where several children share a small area (toy chest, sink, table, food), one performs, the others watch or help, the first steps back, the next steps in. No crowding at one spot. Plan: name the order per station.
- **EP69-L12 Learning pictures read without reading.** Boards and signs for toddlers use one simple, recognisable picture each, high contrast, a clear subject, the same framing every time, and only short labels (day name, number, colour, shape) where they teach something. Few words.
- **EP69-L13 The payoff is shown.** A film that builds to an achievement shows it complete and prominent in the finale (ep 69: seven blooms for seven days, all visible above the children). Every new film names its own visual payoff in the plan and plans the shot that shows it.
