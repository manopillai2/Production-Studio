# Learnings: Scenery, camera and direction

## 6. Landscape, scenery and the "alive" world

`client/src/engine/Landscape.js` builds it, layered **World Style → project → place → shot**. Options:

| Key | Values | What it does |
|---|---|---|
| sky | auto, clear, soft, storybook | sky colours |
| clouds | none, few, some, many | drifting clouds |
| hills | none, low, rolling, tall | three hazy hill rings |
| trees | none, few, some, many | trees on the hills, **swaying** |
| dressing | none, light, lush | flowers, bushes and tufts near the set, **swaying** |
| river | none, behind, winding | river behind the play area, **flowing water**, sandy banks |
| houses | none, few, some, many | colourful cottages, windows glow at night |
| wind | calm, breezy, windy | how much plants sway |
| birds | none, few, some | birds circling and flapping (not at night) |

Implementation lessons:
- **Animate in `update(t)` only, as a pure function of t.** The engine calls `land.update(t)` every frame, so scrubbing, preview and export agree.
- **Flowing water.** A tileable canvas texture (turquoise bands, ripple lines, sparkles) is scrolled by `texture.offset.x = −t·0.09`. Its cost is close to zero.
- **Sway.** Rewrite the instance matrices of the InstancedMesh each frame with a small rotation from the base. Each instance has its own phase so neighbours aren't in step, and a slow "gust" factor varies the amplitude.
- **New features use their own random sequence** (`r2`), so adding a river or houses doesn't move every existing tree and flower.
- **Keep-clear zones.** Dressing, trees and houses must avoid:
  - where characters stand or travel (`keepClear`);
  - the river;
  - the camera side of the set.
- **Houses go in the back half of the circle**, beyond the river, facing the action, so they appear behind the characters.
- **Show new elements on purpose.** A river behind the set is invisible from a low medium shot. Use one or two **extreme-wide or high establishing shots** per place (shots 13 and 24 in Project 05).
- **Verifying motion.** Difference two frames one second apart (`ffmpeg blend=difference` + `signalstats`) and compare regions. The water area changed about twice as much as the trees area. Stills alone can't prove that something moves.

## 7. Camera, framing and Shot Doctor

- **Shot sizes**: extreme-wide, wide, full, medium, close-up. `frameFor` computes the camera from the subject's bounding box.
- **Quadrupeds** are long and low. Medium and close-up shots must frame the body differently (`F.quad`) and use a minimum frame size, or the camera ends up inside the dog's head.
- **Shot Doctor** (`SceneEngine.analyse()`) flags:
  - out-of-frame or cut-off actors;
  - long still shots;
  - the same framing twice in a row.

  Lessons:
  - **Know the main subject**: the camera target, else the first character, else the first traveller, else the first actor. Don't flag intentional crops of other actors in single-subject or close-up shots.
  - An automatic fix must **never move the main subject**. One fix put a bear behind a rainbow; it was restored from a JSON backup.
  - Back up the shots (`GET /api/episodes/:id/scene` → JSON) before batch edits.
- **`face_travel: false`** keeps a rider or vehicle character facing the viewer while moving.

### Project 06 lessons (playground, rich landscapes, cinematic direction)

- **Moving equipment must be built in the engine.** Meshy makes one solid piece, so a Meshy seesaw would tip over base and all. Build seesaws, swings, slides and merry-go-rounds procedurally, with named seat points. Riders are placed on the seat every frame, and their hips are then moved exactly onto it (`_rideAt`, `_seatHips`). Turn ground contact off while riding.
- **Riding poses must match the equipment's rhythm.** The seesaw push happens at the bottom and the swing tuck going back. Use the equipment's period as the move's `seconds`. A ride covering the whole shot must start already seated (`hold` + `at: 0` means no fade-in), or a stand-to-sit blend shows at the cut.
- **Check each rig's bone chain.** Mango's rear leg is lower leg → hock → foot, with no upper leg, so add the hock to the bone map before posing him.
- **"Colourful and detailed" means arranged, not scattered.** Use flower beds in colour bands, bunting along poles, blossom trees in candy colours, patchwork hills, a rainbow, balloons and butterflies. They fill the frame with order and colour.
- **What the lyric names must be in the picture** (round 3 lesson), even when the props change. The lyric still sings of a red kite and pink balloons, so build them for this project (engine kite with a fluttering tail, pink balloon bunch) and time them to the line.
- **A cinematic grammar for rhymes:**
  - an establishing crane per place;
  - low hero angles on rides;
  - side angles for swings and slides (the motion is along the camera's view otherwise);
  - close-ups while singing;
  - orbits on the merry-go-round;
  - push-ins on long shots;
  - a sunset palette for the ending;
  - a subtle vignette.
- **Camera blockers.** Big set pieces (giant mushrooms, lollipop trees, equipment) can sit between the camera and the actors. Check every shot on a contact sheet, then fix it by moving equipment (keeping the same layout across a place's shots), scaling the setting up, or choosing another side angle.
- **Reverse angles need the actors turned too** (`rot`), or Shot Doctor reports backs to the camera.
- **Preview-image backgrounds become geometry.** The cart preview's cloud and leaves came out as flat pieces. `tools/assets/remove-islands.mjs` with `BOXES=1` shows each piece's box: flat (thin z) pieces beside the object are background bits.
- **Scripted exports: watch the right job.** The browser export creates a job of type `render`, not `export`. Wait on that job id reaching `done`; never wait on button text (a stuck job disables the button, which looked like "finished").
- **Duplicating a project** (no app feature yet): copy the episode, the approved lyrics, the song file, the timing (remap `lyrics_id`/`audio_id`) and the character cards (their My World versions carry the rigs and clips). See `projects/ep17-playground-party/duplicate.mjs`.

### Project 06 round 3 lessons (made for young viewers to follow; nothing goes through anything)
- **Design for following, not for filling.** Research on young children points one way: decorated rooms cut attention and learning (Fisher et al. 2014); one picture at a time beats two (Flack & Horst 2017); toddlers track about three objects (Feigenson); motion and brightness pull the eye (Huston & Wright). So:
  - one clear action per shot, the one being sung;
  - at most three things to follow: the two characters and the one object they use;
  - only the equipment in use is in the shot, centre stage;
  - no decoration that moves (bunting, butterflies, sky balloons, birds);
  - colour in big calm areas, not many small objects.
  Sources are in `logs/ep17-playground-party/EXECUTION-LOG.md` (round 3).
- **The character must be the most salient thing on screen.** Background blur (depth of field), a rim light and a calmer, hazier background do this. Landscape `detail: focus` keeps the colour without the clutter.
- **Repeat the chorus action, vary the angle.** Use the same action for the same words every time: seesaw = up and down, swing = high and low, merry-go-round = spin around, then nod, shake and wave. Change the camera side, height and time of day.
- **Measure overlaps; don't eyeball them.** `tools/checks/clearance.mjs <episode> <outDir>` measures skin points against equipment, props, the other character, the scenery and the ground, for every shot. Run it before every export. `tools/preview/peek.mjs` renders any moment from any camera, for a close look at the contact.
- **Riders need a limb solver, and the equipment needs to fit the body.**
  - Poses can't know the equipment, so after posing, legs and arms are pushed out of it (swing out, knee up, bend).
  - Four-legged riders keep their pose and are lifted onto the seat.
  - Equipment proportions matter as much: a seat wider than a child's hips can't be straddled, so the seesaw seat is narrow and the dog's seat is wide. A tower must be taller and wider than the character and her hair.
  - A slide must end low, and the child must step off.
- **The same trap twice:** `rig.map` bones belong to a hidden analysis copy of the skeleton. Anything that moves a character's bones after posing must use `body.obj.getObjectByName(name)` (see `liveMap`).
- **Long renders on this laptop (7.6 GB):** run `export.mjs` as its own Windows process (`Start-Process node …` with its output going to a log file) and watch progress from the server's frame folder. As a background task of Claude Code, it gets stopped when memory runs low. Close Edge, Teams and Phone Link first.
- **The server and the built client don't hot-reload.** Port 5175 serves `client/dist`, so rebuild with `npx vite build`. Server changes, such as a new allowed look value, need a server restart. Until then, the old code silently drops the new value.

- **Meshy rigging options (checked against the API docs, 27 Nov 2026).**
  - `include_fingers: true` adds finger bones to two-legged characters at no extra cost. The studio now asks for it for every NEW two-legged character, and retries without it when the hands can't take fingers (mitten hands). Existing characters are never re-rigged automatically.
  - Meshy has no face, eye or jaw bones and no blend shapes, so expressions must be painted by the studio (FaceRig).
  - Four-legged rigs can't have fingers.

### Project 07 lessons (indoor home, Mommy and child)

- **Read the exact prompt that was sent before re-trying a bad preview.** Both character previews came back in a meadow full of plush creatures, with the wrong clothes. The prompt stored in the job (`jobs.params`) showed why:
  - the 800-character fitter kept the generic World Style summary (which said "Sculpted soft creatures") and dropped the card's clothing and "plain background" sentences;
  - the rig stance was then pasted over the end, in animal wording ("two hind legs… front paws").

  Now:
  - the card's own description, the stance sentence and a "plain background, nothing else" sentence always survive;
  - the summary only fills what's left;
  - "creature" wording is never sent;
  - humans get a human stance.

  Check with `POST /api/cards/:id/meshy-plan` (free) before paying for a preview.
- **Finger bones are per model.** With `include_fingers`, Meshy gave the child all five fingers (68 bones) but the mother only a thumb and middle finger (44 bones). Check the bone list (`glbinfo`) before planning hand grips; give a grip to the character with full fingers.
- **The song can be measured for its beat**, not only its words: `projects/ep18-20-my-little-home/music/beats.py` (onset envelope + autocorrelation) gave 89.1 bpm. Time bobs, claps and steps to `beats.json`.
- **Keep character card prompts at about 450 characters** when the character will be rigged. The stance and background sentences take about 310 of the 800.

### Project 06 round 6 (28 Nov 2026): "polite, soft, slow" for toddlers
| What the user saw | Cause | Lesson / fix | Status |
|---|---|---|---|
| "While spinning, the shots collapse… multiple shots moving at the same time" | Dissolves between short (~2.3 s) chorus shots showed two MOVING shots at once for 0.8 s, and the camera orbited while the merry-go-round spun, so everything on screen moved. | **For toddlers, change only one thing at a time:** clean cuts (a dissolve only for slow, calm moments; an iris for a change of place); when the subject spins, the camera stays still. The merry-go-round is slower (0.22 turns/s). | Checked in the finished video |
| Mira's hands, feet and head movements "very fast", hard to follow | Gestures squeezed several cycles into the word time (3 head shakes in ~0.6 s, 2–4 random waves); swing legs kicked and tucked hard; energy varied up to +14%. | **Calm tempo:** each wave, shake, nod and clap takes at least ~0.6–0.9 s, so a short action does FEWER movements; smaller amplitudes (shake 20°, wave forearm 17°); energy never above the designed move; swing hands steady on the chains with gentle legs; slower swings (3.2 s, slow chorus 3.8 s). **A gesture children are meant to copy must be slow enough to copy.** | Checked in the finished video |
| Ball "not colourful" | The Meshy ball's texture read orange-brown in sunset light. | A studio-built glossy rainbow beach ball in the playground palette (`procedural: 'beachball'`). **Key props children watch should use the world's brightest palette colours.** | Checked in the finished video |
| Swing legs still wrong in a later swing shot | The slow-chorus swing had its own, slower settings that the earlier fix didn't cover. | **After a fix, re-check EVERY shot of that kind, not just the ones in the screenshots.** | Checked in the finished video |
| **ROOT CAUSE: swing legs and hands "very fast"; Mira standing up through the swing seat in the slow chorus** | An action's `seconds` is the TOTAL length of all its repeats (the engine divides by `repeats`), but the direction passed the length of ONE cycle. So the swing pose ran 8 cycles in 3.8 s (8× too fast), the seesaw 10 bounces in 2.4 s, skipping 9 steps in 0.6 s and climbing 3 steps in 0.6 s. Then the ride pose simply ENDED after those seconds, and in the long slow-chorus swing she stood up inside the seat. | `seconds = period × repeats` for every repeating action (rides, skip, climb). **Check the units of every timing parameter against the code that reads it; a ride pose ending mid-shot is a sign of exactly this.** | Checked in the finished video |
| (From the Project 07 session) the mouth cover picked up T-shirt colour | The skin-sampling ring around the mouth reached the clothes on a small character. | Sample only beside and above the mouth, near the face's own skin colour (fixed in FaceRig by the Project 07 session). | Checked: Mira's mouth is clean |

### Project 07 round 1 (indoor home): staging, faces, rooms
| What we saw | Cause (measured) | Lesson / fix | Status |
|---|---|---|---|
| Leo had his back to the camera at the TV, fan and fridge | The objects stood against the BACK wall or flat on a side wall, so a child FACING them faced away from the camera. | **Staging rule for rooms:** things you sit or lie on (sofa, bed) go on the back wall and face the camera. Things you look at (TV, fan) stand near the FRONT of a side wall, angled toward the camera, with the characters DEEPER in the room turned three-quarters toward them. A fridge goes in a back corner with the characters beside it in profile; hinge it on the side away from them. | Restaged; checking |
| A yellow-green "moustache" around Leo's singing mouth | The mouth-cover skin colour was sampled in a ring reaching 7 cm below the mouth. On a toddler with a short chin, that hit his yellow T-shirt (cover = 250,213,91). Found by reading the cover canvas's pixels in the running app. | Sample only beside and above the mouth, near the face's own skin colour (`FaceRig.js`). **Read the actual drawn colour before guessing at shaders.** | Fixed; seen in close-ups |
| An olive patch on Mommy's singing face | The median skin near the carved smile includes Meshy's baked shadow, so the cover was darker and duller than her lit cheeks. A magenta test cover rendered bright, which proved the shading was fine and the colour was wrong. | Sample beyond the groove (1.15–1.65 mouth widths) and use the brighter half (50th–85th percentile). | Better; a slight tint remains in extreme close-ups in shade |
| The outdoor landscape seen above the room walls; tiny characters | `wide` and `crane` shots lift the camera above the 3.1 m walls of an open-top room. | Indoors, use `full` with `distance` for wide views, at child's eye level. No cranes over the walls. | Fixed in the direction |
| The camera needed to know about a TV that isn't an actor | Framing only measures actors; equipment is invisible to it. | `camera.include: [[x,y,z]…]` adds points the frame must hold: the object the lyric names. | Built |
| Wall decorations seen from behind | A room's walls are one-sided (invisible from outside), but a door or shelf on them is not. | The room hides a wall's decorations when the camera is outside that wall (`onCamera` hook, called every frame). | Built |
| `headTilt` silently skipped on a human | It's a four-legged move; the engine warns in the render log. | Read the render warnings; use `nod` or `look` on two-legged characters. | Fixed |
| A peek close-up crashed | `face: i` counts ALL actors in the shot, including props (the sofa was actor 0). | Count props when indexing actors (`look_at`, `turn_to`, `target`, `hold.actor`, peek `face`). | Noted |

### Project 07 round 6: the user's review of the 4K video (28 Nov 2026)
| What the user saw | Real cause (measured) | Why I missed it | Fix | Status |
|---|---|---|---|---|
| Mouths broken in most shots (like Project 06's Mira) | The singing mouth painted a skin cover about 3× the lips' width, over a flattened patch of face: an olive "beard", off-centre, with red lip showing beside the opening. The mouth width was over-measured (cheek blush counted). | I judged extreme close-ups lit one way and called it "a faint patch". I never cropped the faces **as they appear in the video**. | Lips-only mouth (`mouth_style: 'lips'`): the real painted lips are measured; only a parting-lips shape is drawn and everything else is discarded. Closed = the untouched painted face. | Fixed, seen in close-ups |
| One talks, the other is a statue or absent | Solo shots for the child's lines; no listening behaviour. | I followed "one action per shot" too literally. | Both characters in the dialogue shots; `actor.listen`: head turns to the singer, nods on the beat, an excited smile as the word lands; Leo hops as Mommy names each object. | Built |
| Both sitting characters' legs through the sofa | Seat points were guessed. Measured: seat top 0.35 m (not 0.42), usable 0.12–0.48 m in front of centre; hips were 0.25–0.4 m too far back. | **I dismissed the clearance tool's "5 cm sofa contact" as resting contact and never looked from the side.** | Seat points from measured geometry; knees beyond the front edge. **Measure furniture surfaces (raycast/vertices) before placing seats; look from the side; never wave a contact report away.** | Fixed, side view seen |
| Mommy walked fast to the wall and stopped before the shot ended | A 4.6 m path with no end time. | Contact sheets show one moment per shot. | Short paths (≈0.35 m/s), `motion.end` = shot length, ending mid-room. **Check walks as frame sequences.** | Fixed, sequence seen |
| The house didn't feel like home | Bare walls and floor: "few props" applied to the whole room instead of to the action area. | I treated clutter rules as emptiness rules. | Bookcases with books and toys, sideboards, glowing lamps, family photos, clocks, bunting, toy baskets, a dining table, shelves with jars — **along the walls, low and still**; the acting floor stays open. | Built, seen |
| (Found by me) the cup went into Leo's hair on "yes I can" | A jump raises the arms beside a toddler's big head. | — | Hop (arms low) instead of jump while holding things. | Fixed |

#### How to play the video yourself before saying it is ready (do ALL of these)
1. Faces: crop **each character's head from the final video** at 15+ singing moments (project the head bone to screen) and tile them. Look for patches, double lips, off-centre mouths.
2. Motion: sample every walk, gesture and sit at 2 frames per second, not one frame per shot.
3. Dialogue: in every line, is the other character visible and reacting?
4. Contact: side view of every sit / lie / hold; read every clearance line and view it.
5. Place: does each room read as a lived-in home at normal shot size?
6. Say plainly what cannot be judged from frames (sound, rhythm feel) and ask the user to watch for it.
7. Deliver 4K only unless asked otherwise (user, Project 07).

**4K renders on this 8 GB laptop:** one run stalled at frame 3,066 (the headless browser reached ~5.7 GB). 4K now uploads frames in batches of 6; watch for a log that stops advancing for 4 minutes; to clear a stuck job, stop the export processes and restart the server. After a restart, `export.mjs` can print the OLD job's error although the new job succeeded: check the jobs table and ffprobe the newest folder.

### Project 07 cinematic versions (28 Nov 2026): "mechanical and cold" → two film-style directions
The user liked the 4K video's correctness but found it **mechanical and cold**, and flagged the cup (it hid the hand or the hand went through it).

| What felt wrong | Cause | What fixed it |
|---|---|---|
| Cold, flat picture | One flat light, white glowing ceiling, no grade; every room looked the same | Per-shot key / fill / rim light (`lighting.cine`), room mood (ceiling, lamps), grade + bloom + vignette (`lighting.grade`), window light shafts and dust (`Cine.js`) |
| Mechanical camera | Preset moves around everything in frame | Keyed camera (`camera.keys`): list what must be seen, the distance is solved exactly; eased moves, a slight float, rack focus (`camera.focus`) |
| Statue-like characters | Heads fixed forward; no eye contact; perfectly still stance | Keyed gaze (`actor.gaze`: each other → the object → the viewer), slow weight shift (`actor.warm`) — `Perform.js` |
| Cup hides the hand / goes through it | A fixed arm pose with the cup glued to the palm point | **Place the cup first, then bring the hands to its SIDES** (two-bone reach), measure the hand's skin vertices inside the cup and push out until none (`cup.cradle`; measured ≤1 mm). A child holds it in both hands; handover = new hands arrive before the old let go |
| The thing being sung doesn't stand out | Same light on everything | Starlight style: a spotlight + stars + a small bounce exactly on the name |

Traps found while building it:
- **Captions cover bodies in close framing:** keep the bottom 30% of the half-frame free.
- **A light from above-behind leaves faces black.** A character's light must come from the front; coloured spots on faces turn skin blue or purple — colour only the background.
- **A held posture after a cut replays its entry** (she popped up and knelt again): give the action `offset` so it starts already down.
- **A hand on a toddler's shoulder goes into the big head** while walking (measured 5 cm): use eye contact.
- **Sparkles must be big** (about 0.2 m at 6 m distance); 10 px stars are invisible to a toddler.
- A "different direction" keeps the original: copy the project (`projects/ep18-20-my-little-home/cinematic/duplicate.mjs`); every new engine feature is opt-in per shot, so older projects render unchanged.

- **A session hung while blocking on a render** (a 10-minute process wait never returned; the render itself finished). Start long renders detached and use a background watcher, never one long blocking wait.

## 16. Christmas rhyme (project 10): a new style, a still kitten, an engine-built set (29 November 2026)
| What happened | Cause | Lesson / fix |
|---|---|---|
| A new visual style would have been diluted by the global World Style | Its summary is appended to short card prompts | Write card prompts long enough that the summary doesn't fit (check with the free `meshy-plan`); leave the global style alone |
| Needle-felt prompt gave a very distinct, well-built set of models | — | "Handmade needle-felted wool doll, stop-motion look, visible stitches" works; the lips mouth works on felt faces |
| The kitten never sat or tilted | The engine didn't recognise its four-legged skeleton (46 unnamed joints): it loads as a still model and moves are silently skipped | Check `actor.body` after the first preview; give still animals whole-body motion; hide legs in a basket |
| A still animal couldn't sleep | Faces aren't built for animals | `actor.eyes_closed {from}`: finds blue irises in the texture and lays lids with a sleep curve over them (blue eyes only) |
| Kneeling Mommy stood up during a nod | A gesture takes all the blend weight from a held posture | On a kneel, use gaze or `touch`, not gesture moves |
| Faces dim in a night room | Lit for mood | Exposure ≈ 1.14, front key ≈ 2.7: night is the window and lamps, not dark faces |
| Boxes hid the toddler's face | Carried too high | Box at 0.36 of height; kneel the adult so both faces share the frame |
| A script with a greedy regex wrecked several lines | No commit and no exact-match edit | Edit direction files with exact strings only |

## 17. Christmas version 2: the user's cinematic review (28 November 2026)
Standards added to `STUDIO-STANDARDS.md` ("Cinematic storytelling"); director prompt updated. Code: `projects/ep21-23-christmas-tree/direction-v2.mjs` (episode 22).
| What was criticised | What worked |
|---|---|
| Performers on a fixed stage | Point-of-view shot, over-object angles, face close-ups, a following camera in interludes; split one lyric line into build-up and reveal shots |
| No emotion | `actor.mood [{t, m, dur}]`: wonder (open eyes, round mouth), delight, joy (arched closed eyes, big smile), curious, calm. Eyes and mouth only: no eyebrows |
| Weak reveals | Shake, lid, spotlight, the child's face, then the object |
| Same verses | One light per act (lamp, moonlight, firelight), different side and framing; the same lyric keeps the same action |
| Crossfades ghost | Clean cuts only |
| Late opening | Character in frame at 0 s; `look.title_seconds` for a short title (server restart needed) |
| Still kitten | `actor.tilt [{t, roll, pitch}]` bends a still model's head; lids ride along |
| Rug foot dips | Walk 0.025 m above the floor on a rug |
Check measurable rules with `tools/checks/quality.mjs` (v1: 10 flagged shots and a character at 3.5 s; v2 before render: 0–1). Don't write script bodies with backticks inside `node -e "…"` in Git Bash: use a file.

### Christmas version 2 delivery (28 November 2026): interrupted render and final review
| What happened | Cause | Lesson / fix |
|---|---|---|
| VS Code closed during the 4K render | The export runs detached | It keeps going: look for a running `export.mjs` and its log (in the old session's scratchpad) before starting another; watch it, don't restart |
| 4K took 2,617 s (version 1: 1,534 s) for the same 3,527 frames | Not investigated | Allow about 45 minutes; encoding after the last frame takes several more |
| A shoe shows under the toy train (~69 s, side view) | Likely the seated rider's foot passing through the car floor; not confirmed or fixed. The pre-render checks did not report it | View every ride shot from each camera side at full size before rendering; zoom under and between the vehicle's parts |
| `/api/episodes/22/captions.srt` returned an empty file although captions show in the video | Episode 22 has no saved caption rows | Check the .srt is not empty before delivery. Version 1's file was reused (same song and lines) |
| The Chrome profile folder path in `export.mjs` and the check tools contains `%20` | It is taken from a file URL without decoding | Use `fileURLToPath` when next editing these tools |

### The user's review of Christmas version 3 (29 November 2026): no version 4; apply in future productions
| Character | Score (before) | Worked | Still to improve |
|---|---:|---|---|
| Older girl | 8.0 (6.7) | Facial geometry, eyes, smooth skin, hairstyle | More natural, detailed hair; softer facial shading; more distinctive facial personality; more expressive mouth and cheeks |
| Younger child | 8.4 (7.3) | The biggest improvement: proportions, larger eyes, softer cheeks, cleaner look | More naturally sculpted curls; less uniform, artificial-looking skin; greater emotional variation; more distinctive clothing and personality for non-seasonal videos |
| Kitten | 8.5 | Appealing: retain the model | Fur quality, natural movement, interaction with the people |

| Gap against premium animation | What it asks for next time |
|---|---|
| Character sophistication: faces look simple and constructed | More harmonious facial anatomy, richer hair geometry, subtle facial shading |
| Environment: fireplace much better; tree, furniture, walls and window still basic | More realistic materials, depth and architectural detail |
| Emotional storytelling | Characters connect with each other and the kitten; the viewer feels curiosity, excitement and affection through faces and body language |

What to take from it: the code-built, smooth-skinned route scored clearly higher than the felt Meshy dolls, so keep it as the base (`Toon.js`) and refine it. Start the next production from these gaps, not from camera or colour changes.

## 19. Orange Peel Prayer (29 November 2026)

### What went wrong and the fix (winter set and direction)
| Problem | Cause | Lesson |
|---|---|---|
| Head snapped at 450-750 degrees a second | A gaze target almost behind the character flips between sides; a walker with `face_travel` turns suddenly at the end of its path | Never aim a gaze behind a character; for short walks set `rot` and `face_travel: false` |
| Children showed the backs of their heads in the chorus | Glancing at the tree behind them | Look at the other character or the viewer; point or present toward things behind |
| Foot-slide check flagged almost every standing shot | It added up tiny sway movements | Measure net drift while planted, not path length |
| Bunny hidden behind the gate | Fence taller than the character's head | Size set pieces to the smallest character |
| Child cannot see out of the window | Sill higher than a toddler's eyes | Set window height from the shortest character |
| Satin bow looked pink | Pale sheen and clearcoat under warm light | Keep sheen the ribbon's own colour for pure reds |
| Heredoc edit scripts failed in the shell again | Quoting | Write patch scripts with the editor tool |

## "Where Is Santa?" (30 November 2026): a hide-and-reveal mystery
| What happened | Cause | Lesson / fix |
|---|---|---|
| Hat and mitten hardly showed; sleigh hid the children | Sleigh rail was taller than the toddlers | Set the hiding prop's height from what must peek over it: measure head, eye and shoulder height in the preview first (`SantaSet.js` `SLEIGH.rail`) |
| The preview image had red mittens, the 3D model bare hands | Image-to-3D redraws small parts | Check the model thumbnail, not only the preview; a code-built mitten on the wrist fixes it for free (`Santa.js` `mitten`) |
| The pat could not reach without showing Santa's face, and arm stretching looked wrong | Short generated arms | For an action framed in close-up, use a purpose-built part (sleeve + mitten) and keep the character hidden |
| Boots barely visible under the rail | Seated legs could not reach the opening | Separate boot props that swing into the opening, shown only on their line |
| A sack behind the sleigh read as a second head | Round brown shape near the clue | Keep round or skin-coloured shapes away from a place the viewer is asked to search |
| Reindeer must be a guess first | Whole animal visible too early | Keep it wholly behind the prop and move it only across a cut |

## "Ring Your Little Bells" (30 November 2026): hands, bells and direction words
| What happened | Cause | Lesson / fix |
|---|---|---|
| "Merry Christmas!" covered the faces on the final hold | End title is drawn high; the last camera framed heads in the upper half | Frame any shot that carries a title with heads below the middle; check it in the preview (`direction.mjs`, last shot) |
| "High", "low", "left", "right" were hard to read | Small arm range, bells tilted | Bigger upright props, exaggerated hand targets, add a body lean; a right hand reaches less far to the left side, so plan the weaker side |
| Thumbnail hero prop hid a face | Foreground prop placed at face height | Keep a foreground prop below the chins; lower the camera aim to lift the children |
| Whole-song speech recognition invented repeats | Repeated lyrics confuse it | Cut the vocal stem into phrases and transcribe each (`music/segs.py`) |

## "Where Is Santa?" Version 2 (1 Dec 2026): a village journey on one stage
| What happened | Cause | Lesson / fix |
|---|---|---|
| Footprint hollows invisible | The hollow was below the ground mesh, which covered it | Raise each print on a soft mound of fresh snow that blends into the ground (`Santa2Set.js` `prints`) |
| Tracking shots rendered empty | `shot.start` is not a field; the stage camera gets only shot-relative time | Use `shot.start_override + u` for a follow camera |
| A 7 m tree is about 5 m wide | Tiers bulge and lobe beyond their nominal radius | Measure set-piece footprints in the preview before placing walks and hiding spots |
| Cameras inside firs, backs of heads | Paper coordinates | Contact sheet after every staging change; keep the camera on the side the faces turn to |
| Two sessions' previews got mixed | Shared preview browser or port | Take turns with preview tools, not only builds and renders |
| Hiding behind a wing wall | A wall only hides from one side | Check the sightline from each camera and each child; accept "the viewer sees him" only when the story says so |

## Ring Your Little Bells Version 2 (1 Dec 2026): what the preview taught
| What happened | Cause | Fix |
|---|---|---|
| Bell under the chin at pick-up (head gap −12 cm) | Toddler heads are 17 cm radius and arms only ~25 cm: anything at shoulder height sits beside the face | Put picked-up props at belly height (stand bar 0.5 m) and in front of the hand's own shoulder (mark offset 12 cm) |
| Hand ended inside the head on "high" | Target near the own head; the push-out and solver fought | Raise the bell out to the side (high = out 0.85, up 0.5, forward 0.5 arm lengths) |
| "Left" invisible from behind | The bell crossed in front of the tummy, hidden by the body | Turn the torso 45° and film from behind-left (≤ 40° off their facing) |
| Head turns of 500–700°/s | Looking at one's own bell as it crosses under the face | Aim the look along the line to a near bell, 1.2 m out; look ahead during left/right |
| Two children met on the bridge | Waypoints each eased to a stop, so the leader paused while the next caught up | One long move per child, starts staggered |
| Preview returned the other session's film | Two sessions ran the preview tools at the same time | Take turns: message before every preview run, not only builds and renders |
| The final "all sing" chorus showed the family from the side and behind | Family staged facing the tree; camera kept south | On every line where a character sings, their face must face the camera (three-quarters or better); check singing lines on the frame sheet, not only the action |
| Hiding a character at a wall corner while another reaches round it | A corner hides only from one direction, and reach is limited (Santa's arm is about 0.6 m) | Place the toucher first from the measured arm length, then the hider, then check each camera; measure the contact distance in the whole-film check (`v2/check-v2.js`) |
| Off-screen moves between hiding places | No walk fits the music | Hide the character for those seconds and move it; list it as a limit |

## The user's review of "Where Is Santa?" Version 2 (1 Dec 2026): what to apply everywhere
| Feedback | Reusable rule |
|---|---|
| Story, places, evening light, sleigh, tree lighting, intro and end card: big improvement | Keep: Opus plan, a journey through zones, motivated warm light, the channel package |
| Code-built reindeer looks angular, with visible seams and mechanical joints, below the quality of the human characters | **Asset quality gate:** before animating, put every code-built asset in one close-up still next to our best character, and judge whether it is the same quality. If not, improve it or propose a premium (Meshy) asset with calls and credits. Zero Meshy calls is not a goal in itself |
| Tree and firs show triangles and broken snow up close, worst at the final reveal | **Hero set pieces get premium geometry:** smooth, layered branches, never cone triangles in close shots. Check the emotional-destination asset at the closest camera used |
| Backs of heads and Mommy's body cover the emotional moments (1:12, 1:26, 2:10-2:18) | **Faces at emotional moments:** for every reaction, discovery and sung line, the feeling character's face is three-quarter or better and no foreground body covers it. Check on the frame sheet of exactly those moments |
| Santa visible to the children at 1:12 | **Sightlines are a gate, not advice:** when the story says "hidden from X", a solid object must block every child's eyeline (raycast in the whole-film check must find 0) |
| Pat must read clearly | **Interaction framing:** frame contact so a toddler sees both parts (hand and head) and the reaction; never use framing to hide a defect |
| Plan versus result | **Check that the plan was carried out:** before the final render, compare the rendered frames with the plan's key moments (Artistic Reviewer for major productions) |

## Where Is Santa V3 (1 Dec 2026): foliage, hiding, faces
- Premium conifer = many drooping boughs with soft needle sprigs and smooth snow pillows lying on them; never intersecting cones (they read as triangles). `Santa3Set.js boughFir`, instanced; copy 3 shapes for the whole village.
- Hiding is a measured raycast from each child's eyes to 9 body points while they look that way (`v3/check-v3.js`). Raycast only visible, solid, non-instanced set pieces.
- A feed hatch in a wall lets an arm reach through while the body stays hidden: the child sees only the mitten and sleeve.
- Discoveries and clues: shoot from the clue's side, back toward the faces. Before moving a character in a finale, check the path against the animal and sleigh positions.
- "Pumpkin / pine cones in the foreground" in screenshots were family heads seen from above: identify an object before removing it.
- Scan whole shots for foreground obstruction (`v3/check-front.js`), not one still per shot: a moving prop can fill the frame a few seconds in.
- Any later change to a hiding character's route or timing makes the sightline measurement stale: re-run it last, on the final direction.


## Ring Your Little Bells, Version 3 (1 Dec 2026): trees, picture checks, camera rules
- **Trees.** The bough-built fir (many drooping boughs, needle sprigs, snow pillows) replaced paper-cone trees: the single biggest quality gain of the round. Each production keeps its own copy (`Bells3Fir.js`) so later work elsewhere cannot change it.
- **Picture checks that caught real faults** (`v3/check-frame.js`, run in the preview, sampled at 5 fps): camera closer than 0.55 m to a head; a head cut by the frame (top above 0.98, chin below -0.98, or off to the side); a singing character facing away from the camera. Also useful: a stand rail crossing a face is found by looking at the frame, not by numbers. Fix with the camera, not with the characters.
- **Camera behind a prop.** A low rail, canopy or fence between the camera and a face cannot be fixed by lowering or raising the camera a little: move to the side along the prop.
- **Reveals.** Looking at the tree while singing a sung line means facing away from the camera: allowed only as a deliberate reveal, and recorded as such.
- **A film from stills only.** The Opus reviewer worked from contact sheets and close-up sheets (no motion, no sound); it still found the blockers (camera inside a character, rails across faces, backs to the camera, cut heads). Always give it a sheet sampled on the teaching words and the singing lines.

## Little by Little, Version 5 (1 Dec 2026): a real window, time-of-day, sunbeam
- **A window that shows a garden needs a real hole.** Split the wall into four pieces around the opening and put a code-built garden behind it (ground, drifts, fence, bough-built firs, sky gradient, moon and stars). Tint everything outside with one transparent "veil" plane plus the sky/snow colours, changed in steps of at least 3 s (DAY, GOLD, DUSK, NIGHT): cheap, and the room lights do not need to change.
- **Big ground planes**: a 30 m plane centred on the origin and shifted by a few metres still reached into the room (a white wedge across every shot). Shift by half its depth plus the wall offset, and look at a free-camera view through the window before trusting it.
- Sunbeam = two crossed additive planes along the beam plus a halo patch on the tree; the patch climbs with the lyric ("little by little"). Cream plaster with a honey wainscot made the room read cleaner than stripes.
- Free-camera views through the preview (v5/views.js) found these in one pass; contact sheets of the 44 shots at 256 px per tile were enough to see framing faults.

## Christmas Tree, Version 5 (1 Dec 2026): tree, room, hiding, framing
- **Tree and room as code** (`Xmas5.js`, `Tree5Fir.js`): the Bells V3 bough fir (no snow, 22 boughs/tier, trunk 0.34 m), glass baubles, 60 warm bulbs with cue states (star brightens over 0.8 s on its word, lights dim over 3 s), faceted gold star, velvet skirt; wallpaper, green wainscot, crown moulding, deep window with a 3D snowy garden, linen curtains, wool rug, velvet armchair. Looked at on close-up sheets: far better than the Meshy felt tree.
- **Hiding a small animal behind a bough tree**: the needles hide it from every camera too. Solid parts only (trunk, needle volume, skirt) are used for the sightline measurement (a proxy: 80% of the bough radius from 0.3 m up), and a low opening in one sector of the tree (`gap`) lets a camera on that side see the tail or ear that the child cannot. Put the clue camera outside the tips (>= 0.2 m) on the opening's side.
- **Tight fits need real head heights** (see movement.md): with the true heights a "face" fit becomes a close-up at 15-20% of the frame; two-shots need waist or full fits.
- **Basket continuity**: the basket cannot sit behind the trunk and also be a place two people kneel beside. It moves across the cut at 79.9 s (behind the trunk, then out on the left, then on the rug for the lullaby). Say so in the report.
- Camera runs through the shared lock take 4-5 minutes each (page load, 37 shots built): batch measurements into one script and one contact sheet of every shot (a 6-column sheet at 340 px shows every shot in one look).

## Christmas Tree V5 "The Lantern Tree" (2 Dec 2026): a bough dome
- `Tree5Fir dome`: lowest tiers bulge up near the trunk and then sweep to the floor (mid control point raised, droop 2.8 m); the interior is then free. Without that, boughs cross the camera in every shot.
- Cameras for interior shots are written as positions (CAM from/to/fov) and clamped to r <= 2.3; exterior (r > 4.5) and clue cameras (through the back gap) keep their place.
- The landscape's default houses show through glass: set houses 'none'.
- Frame checks on the new film still list cut heads (many close two-shots) and a camera inside needles in 3 places: widen or move cameras in the next round.

- Christmas Tree V5 (2 Dec, Opus stills review): when the camera sits at a toddler's height, the taller character must kneel or sit in every shared shot or her head is cut off the top; add a both-heads-inside-0.96-of-the-frame check on every sung moment. Cut needles away from the camera with a per-frame clipping plane (Den.js onCamera) instead of squeezing cameras into a small dome.

## Bunny and Robin, Version 2 (2 Dec 2026): a house in a tree, raised floors, free cameras
- **Raised floor without a new engine**: `setting.oak6` swaps the shot's `surface` function (2.4 m inside the cabin and on the deck, 0 outside) so walking, contact shadows and the ride all follow it; the landscape of that shot is hidden (the sky, ground and wood are items). Items placed in absolute coordinates carry `move: true` so the engine does not add the surface height to them.
- **Camera**: `camera.free` removes the room clamp (x +-4.05, y >= 0.12); `camera.path6` is an explicit eye/look/fov key list (eased) for cranes and through-the-window moves. Both are read only when present, so delivered films are unchanged.
- **Fit points in absolute coordinates must use the floor height**: points written at y = 0 on a raised floor put the solved camera under the deck (shot 13 looked at fence posts from below). Use FL + height.
- **Cutaway house**: a 10-sided cabin of separate wall panels; `cut:[facets]` hides panels, `cutaway:true` hides the panels that face an outside camera (`onCamera` hook), `keep` protects the window panel. Round window = a panel with a circular hole plus a hinged sash.
- **Objects that appear later need a `show` time** (the basket hung in every opening shot until it got one).
- **Children are about 0.9 m tall** (Holly mouth 0.73 m, shoulder 0.59 m, wrist max 0.86 m; Leo mouth 0.68 m): size windows, railings and the tree from the T11 probe (`v2/tools/probe-heights.js`), not from adult dimensions. The fir is 0.84 m so a raised hand reaches the top.
- `tools/preview/shots.mjs` `ONLY` is a 0-based shot index while the file names are 1-based (`ONLY=5` writes `s06`).
- A preview must clear `title_card`, `end_card`, `watermark` and `lettering` in the episode look (the duplicated episode carried the channel package).

## Little by Little, Version 6 "The Lantern House" (2 Dec 2026)
- **A different place needs a different set, not a re-skin**: a glass garden-house (sage iron bars, glass roof, terracotta tiles, stove, wicker settee, barrel tree) with the garden and sky as part of the SAME scene (no exterior hidden at x=40). Exterior shots then cost nothing: put the camera outside; keep the long walls bar-free so bars do not cross faces.
- **Never loop on a deterministic random**: `do { x = rnd(i,4) ... } while (inside house)` repeats the same numbers forever and hangs the browser (and the shared lock, 30 min, until it went stale). Clamp or move the sample instead; never retry a pure function.
- **A tall piece of furniture between camera and children hides them** (kids are 1 m tall, the settee back 0.9 m). Show it only when it is needed (here from the hug) or film from outside/above.
- Keyed sky: dome with vertex gradient, stars as sprites with their own appear time (3 on cue, 9 slowly, 48 on "sky"), moon rising, warm ring on the snow that swells on the lyric: the story cues drive the world, not the clock of a day.
- A first contact sheet of all shots (6 columns) found a dozen cameras inside heads or behind legs in one look: do this before any detailed checking.

## Missing side walls were a swallowed line (Little by Little v1, 2 Dec 2026)
- `Glow5Set.js` had the two side `wallPiece(...)` calls on the same line AFTER a `//` comment, so they never ran and the room showed sky. Never put code after a `//` on a line; add a room check that counts wall pieces (back, left, right, floor) and fails if a side is missing. Fixed in the rendered draft (frames 0:08, 0:23, 0:27, 0:55, 1:03).

## Ring Your Little Bells rework (ep 41, 2 Dec 2026): cameras around props
- A stand or rail that hides faces is not removed: put the camera on the far side of it, above the bar, so faces, hands and hooks show (stand pickup: camera behind the stand at 1.2 m, 1.1 m from the children). Bridge: camera ahead of the walkers and above the rail line. Group circle: open it into a crescent facing the camera so nobody shows a back on a sung line. Magical lights answer every ring with a small swell (not a sparkle), so cause and effect can be followed. No artificial glints on metal: real brass reflections only.

## Christmas Tree v1 rework (ep 39, Project 2 of the 2 Dec 2026 brief)
- **A camera key that looks from the far side of a wall fills the frame with the wall.** Cause: shot 29 had `yaw 2.4` with the cast turned 2.9 rad (camera behind the back wall, window geometry in the lens, nobody visible) while the neighbouring shots used yaw 0 and the same place. Fix at the source: cast and camera on the room side of the wall, `min:` distance raised, never hide the wall. Reusable detector: `tools/preview/check-camera-obstruction.js` (9x5 ray grid against all non-character meshes plus rays to head/chest/hips; ranges for frameBlocked, nearPlane, headHidden, noPersonSeen; needs `window.__THREE`, set by ScenePlayer). Characters' own hair and hats must be excluded from the solids or every head reads as hidden. Candidates only: the intended close-up of a basket (37.5 s) also lights frameBlocked.
- **Continuity beats a convenient set**: the lullaby was staged on the rug while the kitten had been found beside the tree (basket "carried out" across a cut, nobody carried it). Keep the finale where the kitten was found (same kneeling spots, same basket), change only camera angle.
- **A prop that only has a rest position floats when its `carry` ends**: `carry ... to: 0.2` left the box hovering at its static `pos` (y 0.4) in front of Leo's face for the rest of the shot. Give a carried item a floor `pos` and a `blend` so it is set down, never an in-air `pos`.
- Boxes: scale a gift to the child's body (0.23x0.18x0.20 m red, 0.27x0.20x0.21 m blue for a 0.98 m toddler), carry it at about 0.3 of his height (belly), not at 0.4 (chin).
- A bell that rises out of the box needs a hand to take it: add `carry` to the rising item so it moves into the grip before the cut (otherwise it is "hovering" and then "in the hand").

## Treehouse (ep 40) rework, 2 Dec 2026
- **Additive glow sprites in front of or behind a glass window read as an opaque pane.** The "opaque window" was a 3.2 m spill sprite in front, an `inGlow` sprite behind, a frost disc over the whole glass and cross bars. Clear glass = opacity 0.04, frost as a thin rim ring only, haze sprites small and capped, no bars across faces.
- **Rotate a hinged leaf about its hinge group, not about its own centre**: turning the sash about its centre left a leaf spinning in the middle of the window. A casement that opens outward never swings into characters standing at it.
- **A balcony railing seen from a camera outside is a wall in front of the children.** Build rails in segments and hide the camera-side ones in cutaway shots (like the walls); for outside shots raise the camera well above rail height (about 5 m for a 2.4 m deck with a 0.45 m rail).
- **A bird must always have something to stand on**: a robin keyed to hover inside the window floated for 9 s; give it a perch (deep window seat) and fly it through the open hole.
- **Seen from outside through a window, face the bird in profile to the camera** (body angled about 40 degrees off the window normal) so the beak and eye show instead of its back.
- **Hand side**: compute the target in the actor's own frame (left = (cos ry, -sin ry) on x,z); a left hand to a target on the right is a crossed arm. Swapping `hand` fixed 7 gestures in this film.
- **One continuous lift curve**: per-shot rise overrides started with a 0.3 m jump and a stop at every cut; one eased curve over the whole lift is natural.

## Dollhouse cutaway must not show the outside (Treehouse ep 40 V3, 3 Dec 2026)
- **A lens outside a round cabin that hides the front walls sees sky, snow and trees past the cut at the frame edges.** The cabin interior (4.6 m wide) is too small to put the lens inside with three characters near the front wall (a dolly-in put the lens in the characters' faces: tried, rejected).
- **Fix that worked (opt-in `smartCut: true` on `oak6house`)**: hide ONLY the wall panels that a fan of sight lines from the lens to the people (floor to head height, +-1 m wide) actually hits, and draw an inside-only wooden shell (open cylinder, `BackSide`, 1.28x the cabin radius, scaled to stay just beyond the lens) so any gap shows more wall. Interior shots then show wood in every direction, with the window and door still showing the night (they are real holes).
- Screenshot every interior shot at 20/50/80 % after any camera or wall change; a hole shows up as sky or snow at a frame edge.
- Raycaster needs `ray.camera = cam` if any Sprite is in the tested tree, and tests only non-transparent meshes (glow sprites and glass would hide walls by mistake).

## Where Is Santa? V5 (ep 42, 3 Dec 2026): believable hiding (measured sightlines)
- Measure first: `projects/ep33-where-is-santa/v5/check-hide.js` lists the windows in which each child's head direction (50 degree cone) has a clear ray to any of Santa's 9 body points. V4 had four windows (34.6-38.9, 76.8-83.9, 86.6-94.6, 114.6-122 s), the first three with Santa fully visible.
- Cheapest honest fix is the children's gaze and heading, not the camera: look cues take coordinates (`{ at: [x, y, z] }`), and a moving child faces the travel direction, so also change the final `ry` of the move. A head can only turn about 70 degrees; a target behind the body does nothing.
- A hatch in a wall leaks sightlines at exactly the height of Santa's head (stable east wall hatch y 0.9-1.2): crouch the hider (`kneel` cue v 1) while the children look at the clue. Moving him into the stable made it worse (he stood in the open front).
- Crouching lowered his reach: pat gap 11 -> 24 cm. Moving him 0.1 m closer to the hatch and rising again after the discovery gave 4.2 cm (mitten radius) and kept the sightline window to a 1.7 s hat/boots sliver. Re-run the pat measure (`v3/check-v3.js`) after every change to his position.
- Where the story needs only the boots to show (114-118 s), put the hider behind the real tree on the line from the children (11.15, -4.2 behind the great tree at about 9.5, -3.7); the reveal from 119.7 s is intended.

## Where Is Santa? V6 (ep 42, 3 Dec 2026): faces seen, one singer, a calm walk
- **A walking back view shows skin weights, not just foot planting.** Santa's belt tilted and his coat hem swung with every step because the Meshy-rigged coat skirt (bind height above the thigh joints) is weighted 30-90% to the thighs. Fix in code, opt-in: `steadyCoat()` in `Santa6.js` moves the thigh weight of vertices above bind y 0.72 to the Hips bone (smooth to 0.88). Diagnose with 8 close-ups from behind across one step cycle (`walk2.js` pattern: renderAt, then move `E.camera` and render again); a short stride (0.2 x height = 4 steps a second) only made it worse to look at: use 0.3.
- **"Hiding behind each other" is measured on screen**: `projects/ep33-where-is-santa/v6/check-vis.js` projects the three head circles from the shot camera (overlap < 1.5 x summed radii) and ray-tests head points against the other bodies. `search-spread.js` then finds the smallest sideways offsets (along the camera's right) per shot and prints rows for `SPREAD` in `Santa6.js` (gait wrapper that shifts root and planted feet together; keep offsets under 0.5 m in shots with hand-overs). A 3-person group walking in a line toward or away from the camera always overlaps: stagger them on screen, do not rely on the walk targets.
- **A present taken from the sack must come out in FRONT of the giver**: the sack stood behind Santa's left hip (he faced the girl), so the arm reached back and the gift appeared from behind his body. Turn him (ry) so the sack is at his left hand in front, then check three frames of the lift.
- **Singer rule**: when the user says one character sings the whole song, override the mouth for every sung line (word timed) for that character and close the mouths of the others (their own joy/wonder faces may still show). A character who is not the singer must not mouth the song, in any shot.

## Treehouse (ep 40) V5, 3 Dec 2026: closed room, one crown, natural world, bursts of shiver
Source: user feedback on v4 ("shiver more, reduce it; tree top green in some shots, wood in others; outside looks artificial; inside left side still cuts"), plan `projects/ep24-orange-peel-prayer/v5/DIRECTION-PLAN.md`.
- A crown built only from leaf clusters on bough tips leaves bare trunk in every frame below the top bough: one oblate canopy (about 90 puffs, same spec in all shots) removes the green/wood switching. Measure bare wood above the roof apex (<= 10%) per shot.
- Interior "cuts" came from lenses solved to fit the cast that ended OUTSIDE the room plus smartCut hiding walls, an open ceiling ring and an open door. Fix: bigger cabin (R 2.9), closed ceiling, shut door, no smartCut or cutaway, explicit lenses all inside the room (>= 0.45 m from walls, fov <= 50).
- Shiver is several sources, not only the roll: ear twitch, camera float and idle bob also read as shivering. Allow it only in short planned bursts, 0.5 deg peak, eased; everything else off.
- "Artificial" outside = flat ground, evenly spaced objects, round-cone trees, lights everywhere. Use terrain relief and haze, a curved trodden lane, a clustered village on one side with lit windows and smoke, bough-built trees in clumps, props that tell a story.
- Machine note: check-all.mjs ep 40 takes about 30 min on this laptop at low free memory. Close the browser first; run it detached with a log, never in a pipe with tail.

## Treehouse (ep 40) V6, 4 Dec 2026: variety in a window sequence, close-ups, decoration
- Six consecutive shots at one window with the camera outside at the same place read as one repeated shot (user: "24-29 all look similar"). Alternate outside/inside, east/west, wide/medium for such runs; give each shot its own lens, not a tiny push of the previous one.
- Interior close-ups: pull back and widen (fov <= 50) with a rule applied in the direction file, clamped inside the room, instead of editing each shot by hand.
- A tree with only a ribbon does not read as Christmas: baubles, tinsel and star, plus swags, wreaths, stockings, gifts inside the room. A bunny at the same scale as the children looks "very big": keep the pet smaller (0.54 vs 0.66-0.76).

## Treehouse (ep 40) V7, 4 Dec 2026: widening the camera must be measured, and offsets hide in post-processing
- Pulling cameras back (v6) pushed characters out of frame because the cast had gaps (a child absent in 14, 15, 19, 20, 35-37). A user reads a trio song as "everyone is always there": keep the whole trio in every interior shot, and run `tools/preview/check-actors-in-frame.mjs` after ANY camera change, before any render.
- Shot 29 had no one in frame because a post-processing loop (DW shift of the window sequence) moved actors and cameras AFTER I wrote the numbers. Author cameras for shifted shots in final coordinates or read the generated JSON (`direction.mjs --json`), never the source text.
- A character walking "out of the house" must start inside and cross the door facet along its outward normal; a straight line between two points goes through the wall.
- Hiding: a character between the camera and the target hides it; place the camera on the side opposite the character (ray test, >= 0.38 m).

## Little by Little V7 (ep 2), 6 Dec 2026: a new set on the same coordinates, closed rooms, and the hand-through-head gate
- **Reskin first, then redirect.** The V6 story machine (Glow6: walks, ornaments, cord, star hand-over, settle, kitten) stays as the choreography; a new set that keeps every coordinate (tree 1.15/-1.15, cradle -1.75/-0.05, settle 0.55/1.5, cord 1.78/-0.3, door in the east wall) lets the proven cameras and contacts carry over. New files are opt-in copies (`Glow7*.js`, `setting.glow7`); episode 1 frames at 20/70/100 s were byte-identical before and after.
- **Use the per-production data file for singers.** `glow-data.json` still says Mommy on L4 and L29; the user's corrections are in `glow5-data.json` (girl). Glow7 imports the latter.
- **A closed room kills glass-house cameras.** Cameras that looked through a glass roof or from outside the house (exterior establishing shots, looks up at stars) show a plain ceiling or a wall. After changing the set, render ONE frame for EVERY shot (`tools/preview/stills-hq.mjs` + `tools/preview/contact-sheet.mjs`) and fix empty shots: 6 of 42 needed a new camera (ceiling, wall, absent boy). Moving a character is cheaper than moving ten cameras: probe positions first (`evalpreview.mjs`, `window.__sceneEngine.glow.actors`).
- **A far hall is part of the set.** If a character starts outside the room (Daddy at x 5.6), the hall box behind the door must contain that start point; otherwise he walks out of a closed box.
- **G-HEAD gate (user caught it on the V5 proof, 6 Dec).** `tools/checks/check-hand-head.js` samples the song at 10 fps and reports any hand or finger bone inside any head. V6 data gave 14 events (up to 6 cm: Mommy's hand into the girl's head, a boy's hand into his own head, the baby's hand into her own cheek at 99-102 s). Cause: the hand is solved BEFORE the head turns (`P.look` runs afterwards), so the head sweeps into the hand. Fix: `headGuard` runs after the looks, moves the target out of the head and re-solves the arm from a saved start (10 iterations, 1.4x depth + 1.5 cm); result 0 events. Side effect to watch: the baby's near hand now rests at her chin while the other reaches the star.
- **Fixes need the whole frame looked at, not the changed part.** The tier proof crop looked better and still had fingers through the cheek (V5 defect, also with the tier off).

## Little by Little V7 (ep 2) round 2, 6 Dec 2026: user feedback on preview v1 (cold, bare, cut-off, backs, door, switch)
User words: "very badly decorated home, no christmas vibes, characters cut in many frames, some shots from back view, very cold, outside window not great, switch not in sync, lip sync not well, dad brings tree through wall not door". Every item was measured, not eyeballed:
- **Cut-off characters and back views are measured per shot, every 0.25 s, before any preview.** `tools/checks/check-framing.js` projects each visible head (centre + radius) through the shot camera and counts samples where it leaves the frame, where a character faces away from the lens (> 100 deg), and where the heard singer is hidden, cut, tiny or seen from behind. v1 had problems in 39 of 42 shots (the cameras were V6 glass-house numbers written for another room). Never ship a set change without this gate.
- **Fix with a solver, not by hand**: `tools/checks/sample-actors.js` records where every character's head stands and faces in each shot; `tools/preview/auto-frame.mjs` searches camera position/target/fov so every head is inside 0.93 of the frame with its radius, faces turn to the lens, the singer is unblocked, the camera is >= 0.85 m (horizontal) from every head (a first run at 0.55 m put the lens in Daddy's cardigan), outside furniture and inside the room (hall shots look through the door opening). `direction.mjs` applies `cameras.json`. The solver fixed everything except shots where `solo` hid the singer: a `solo` list must always contain whoever sings the line.
- **Cold look**: blue-grey wall panelling, blue hemisphere sky, blue rim light, cold shadows and a blue grade read as "cold" even with a fire. Warm every layer: red panelling, cream limewash, sky '#F2D9B4', rim '#FFB878', shadows '#3A1E18', grade temp +0.05.
- **Christmas vibes = density of small things**: fairy lights across the beams and walls (twinkle), fir garlands with bows over the windows, paper stars on the beams, stockings, candles with flicker, tomtes, cards, advent calendar, a felt tree skirt and more presents. Code in `Glow7Set.js christmasDecor()`.
- **Tree through the wall**: the door opening (0.9 m) was narrower than the tree (about 1.0 m) and the tree path was a straight line from x 4.9 to the tree. Make the opening 1.4 m, route the carried tree through the middle of the doorway (waypoint), open the door before the first frame, keep the children out of the path.
- **Switch sync is measured**: `tools/checks/check-switch.js` prints hand-to-bead distance around the pull. v1: the girl's hand was 23 cm from the bead at the pull and arrived 0.8 s after the lights because her 2.4 m walk takes D / speed = 4.7 s (kids walk 0.5 m/s) but was given 2.2 s. A walk's real duration is max(given, D/speed): start long walks early. Gate: hand within 3 cm of the bead at the pull.

## Ep 5 (6 Dec 2026)
- Items imported into a new episode need their rig/clip assets too (cards with 0 clips = stiff actors and holds at the origin); check /api/episodes/<id>/scene clips count before staging.
- Hold/ribbon times: keep ABSOLUTE song seconds in direction source and convert once; mixing relative/absolute put props at the wrong time.
- check-hand-head.js, check-actors-in-frame.mjs are engine/card-id specific; they need adapting before use on a new set.
- **Lip sync is measured**: `tools/checks/check-lipsync.js` correlates each sung line's mouth opening with the vocal loudness envelope (and finds the best lag). v1 (syllable shapes spread over the line, snapped to peaks): lag fine (<= 0.03 s) but mean correlation about 0.56 with lines at 0.2-0.4, mouths still open 0.15 s outside lines (up to 1.0). Fix `mouthShapeV7` in `FaceRig.js` (new export, Glow7 only, so delivered films are unchanged): 50% syllable shape + 50% real loudness, lips 40 ms ahead of the sound, gated closed when the voice is silent, edge fade at line start/end. Result: mean 0.71, only line 9 (girl, 33.6 s) < 0.4. Gate: mean >= 0.65, no line < 0.4, mouth closed outside the line.
- **Open after round 2 (not hidden)**: bystanders still turn their backs to the lens in about 15 shots because the cast faces the tree and the framer is limited by room walls; fix next time by turning bystanders toward the lens (a `faceCam` option in the story) instead of only moving the camera. Shots 1-3 show Daddy partly behind the door frame by design.
- **Timing of the gates on this PC (measured)**: sample all heads + auto-frame + rewrite 42 shots 79 s; each whole-song check 50-90 s; a full gate round 253 s.

## Ring Your Little Bells V4 (ep 3), 6 Dec 2026: a from-scratch glow-group production on the new GPU PC
- **Build order that worked (about one session):** opus plan in 3 parallel passes -> `Bells4Set.js` (world from code: shader sky, terrain, cabins, snow) -> `Bells4.js` stage (copy of the Bells3 template, new strike table) -> wire `setting.bells4` in SceneEngine (5 places, opt-in) -> `direction.mjs` writes 45 shots via the API -> draft (all 45 shots render in 88 s at 640x360 with look.hq) -> gates -> v1.
- **Missing rig records stop the engine silently.** On a restored machine a character can have its .glb files on disk but no `assets` rows (category rig/clip). The page then dies in the Performer constructor ("reading getWorldPosition") and `preview.mjs` only says "reading 'times'". Check `/api/episodes/N/scene` assets: each glow character needs a `rig` clip. Little Leo (item 108, version 115) was missing; rows inserted. When a preview fails before frame 1, read the page exceptions first (evalpreview.mjs prints them on success only).
- **Same-second handoff files overwrite each other** (parallel Opus passes): name them with the pass letter or wait 2 s.
- **G-HEAD ported to a new stage in 15 lines:** `solveArm` stores target, options and the bone snapshot; `headGuard` runs after the looks. check-hand-head.js gave 0 events on the first run (it hardcodes the song length, 147.6; copy and edit for other songs). check-framing.js reads `window.__episodeId || 2`, so patch it for other episodes.
- **Light: judge the whole film's brightness, not one shot.** First draft was daylight in every shot except the first (hemisphere 1.0, key 2.7, exposure 1.12-1.14). For night -> dawn use hemisphere 0.4-0.6 and key 1.5-1.9 until the sunrise act, exposure 1.0.
- **Framing check flags deliberate over-the-shoulder shots** (neighbour at the frame edge). Treat the list as a review list; only the main subject being cut is a defect. Three close-ups (7, 10, 21) needed a wider camera.
- Not measured: singer identity by ear, 4K memory with the tier at 8 MSAA, squat realism beyond the contact sheet.

## Peekaboo Valley (ep 4) stage-builder round, 6 Dec 2026: pop-ups, the pat, the meeting, the flight (measured)
- A prop must be shorter than the thing it hides is tall: Far Boulder 1.42 m hid Santa's whole head when he stood (only the hat tip showed at 16.7). Rule: hiding prop top = his waist when risen (0.875-1.0 m), and his CROUCHED hat top must be below it (probe `skinBox` of the skinned mesh: crouch hat 0.78-0.9 m after a deeper crouch (extra down 0.1 H, forward lean 0.7)). Verify with `bodyPts` x family heads x real occluders (9 points): crouched 0 seen, risen 4-5 of 9 seen by all three.
- A drift or ridge hides only where the sightline crosses its thick part: Santa's mark behind the thin end of the drift left him visible; put the ridge between the searchers and him (drift centre x-0.5 m from his mark, h 1.05) and re-route the step-out around the end.
- A 0.48 m arm cannot reach a mitten over a 1.0 m bale from a crouch (hand max = shoulder 0.5 + 0.47). Make the prop lower (bale scale 0.7, top 0.875) and aim the hand straight up from the shoulder.
- Patting a reindeer: a standing Santa put his beard against the antlers (ear/antler to face centre 0.25 m). What worked: Santa kneels (kneel 81.5), the deer lowers its head (p.y 0.6, nose points down), the hand arrives and leaves DOWN-AND-OUT on his right side (never toward his own shoulder: the mitten went 12 cm into his own head sphere), stroke forward toward the nose, never up (hover along head-up touched the antler base at 2 mm). Result: forehead gap 0.8-1.9 mm at the contacts, ears >= 6.5 cm, muzzle 0.44 m from his face centre, wrist z +0.29.
- Kneel pose: foot pitched 1.1 rad hung the knee and toe 7 cm under the snow; lift the rear foot target by 0.1 H (knee within 2 cm of snow).
- Marks are set by the main camera axes: two children in line with a camera overlap heads. Stagger them 0.6+ m on BOTH axes, keep north-to-south order from mark to mark (no crossing lanes), and delay the walker whose lane meets another's (the boy crossed the girl at 0.1 m at 28 s in the first blocking).
- Flight: circle in the open sky south of the copse and high (>= 10 m over the birch crowns), swoop vertical clearance >= 2.88 m over heads, slow into the hover (1.3 m/s), heading south so Santa faces a camera at (+0.4,+0.6,+3.2). `sleighPos(t)` / follow:'sleigh' exist on the stage.
- Probes: tools in projects/ep04-where-is-santa-hq/probe-s7 (run.sh, view.sh for any test camera, ghead.js skinned G-HEAD, p8.js head overlap, story-check.mjs and close.mjs for speeds and spacing). A comment appended to a replaced line commented out `const front` on the same line: replace whole statements, never add `//` mid-line.

## Camera solver for plan-driven shots (ep 4 Santa V5, 6 Dec 2026)
- Plan camera numbers are estimates: with 53 shots 34 failed the first probe (subject out of frame, camera in a birch, family below frame). Build a re-runnable solver (`projects/ep04-where-is-santa-hq/reframe.mjs`), not hand-tuned numbers; stage marks move.
- Raycasters hit invisible glow meshes, sprites and halos: filter hits by visible chain, opacity, sprite. Thin trunks slip between a 26-ray fan at 0.4 m: use box distance too. Put firs and the sleigh in the occluder list, and add actor bodies (head sphere + capsule) as blockers: Mommy standing between camera and kids was invisible to a set-only ray test.
- Solve with a safety margin (0.04 NDC) and 9 samples, verify with a different 5 samples; boundary-hugging solutions failed the check at 19 of 53 shots.
- Dolly in metres (not a ratio) so far-target shots are adjustable; judge with a contact sheet, the numbers alone pass weak frames (tiny family, foreground deer).
- (ep 4, round 2) The crouch minY -0.18 came from `down` (0.1 H extra) hip depth, not the legs: with extra depth 0 and forward lean 1.05 the crouch measures minY 0..-0.02 and hat top 0.81-0.82 m. A hiding prop then needs top >= 0.92-0.95 m (log pile scaled y 1.2, bale scale 0.76 = top 0.95) and Santa must stand BEHIND the prop's middle (mark x = bale centre x): at the bale end one searcher still saw his shoulder. Mitten above a hiding prop: arm 0.48 m from a 0.63 m shoulder gives hand 1.0 m, so prop top <= 0.95 for >= 5 cm clearance; put the mitten 0.38 m beside the head centre (not above it) or it is inside the hat brim.
- (ep 4, round 2) A spline from the last ground waypoint to the first air waypoint overshoots below the snow (deer 10 cm under at take-off): clamp the sampled path y to the terrain in `frameAt`, not only at the waypoints. A story lane that crosses a footprint line puts a planted foot on the print: route the walker via a point >= 0.3 m from the print line. Bounding-box prop tests flag cone-shaped firs falsely at the edges; check the last frames by position.

## Ep 2 V7, round 3 (user feedback on preview v2, 6 Dec 2026). Lessons from the review; no fixes were built yet (director passes stopped by the user)
- A "solo" list on a shot hides every other cast member. In v2 eight shots (10, 11, 14, 16, 17, 24, 27, 28) showed one character and the user named each: "everyone else is missing". Rule: no hidden cast unless the plan names the reason; every shot shows all characters who are in the scene at that time, with faces to the lens. Gate: count the visible heads per shot against the cast list (check-actors-in-frame) and fail on any shot with fewer, before the preview.
- Auto-framed cameras pass the head-in-frame gate and still fail the viewer: the user found a bystander hidden by another child (shots 8, 23), a tree hiding the girl (13), a family shot framed off-centre (19, 20), bad angles (26, 34). Run the on-screen head-overlap check (check-vis.js) and look at every shot as a still before delivery; overlapping heads are a failure even when each head is inside the frame.
- A door scene must be SHOWN: shot 2 ("through the door") showed Mommy and the girl, not the arrival; shot 3 had the children walking backwards and sideways looking at a door through which Daddy and the tree had already entered unseen. Rule: the shot that carries the words about an entrance shows the entrance (the person and the object crossing the doorway), and the children's heading and gaze follow what the audience was shown; no walking backwards or sideways unless the story says so.
- Hands: a hand pose that reads as an "X" (Daddy at the trunk, shot 4) and Mommy "spreading" branches with a non-human motion (5-6) are anatomy-in-motion defects. Give a touching hand a relaxed open palm on the target surface, wrist in line with the forearm, and spread branches with both hands moving apart at the same height; check a close-up still, not only the hand-head gate.
- Lifting the baby (shot 29) must read as weight: one hand under the bottom and one behind the back, baby held at the chest, body leaning back slightly, no moment where the baby is free of both hands ("flying"). Measure hand-to-baby distance on every frame of the lift (<= 5 cm).
- Gaze while singing: the singer looks at what the lyric is about (tree, baby, star), not away (shots 23, 31). Only the heard singer's mouth moves; in a chorus every character sings (shot 38), and the lip-sync gate (check-lipsync) must assert both: non-singers closed in a solo line, everyone open in a chorus.
- Switch/cord stand: place it at the side of the room, not in the centre of the frame (shot of the pull).
- "The house looks old": a beige plaster and dark beam farmhouse reads as dated to a viewer even with warm lights. The fix is in colour, materials and dressing (lighter walls, fresher panelling, less brown), judged on a still beside a modern reference; do not rely on warming the grade.
- The user's speech-to-text feedback gives shot numbers; the contact sheet labels shots by their title, so map each remark to the numbered shot in `projects/ep02-little-by-little-hq/FEEDBACK-v2.md` before fixing.
- A redesign can be rejected outright; keep the previous delivered shots in the repo (snapshot) so the film can be rebuilt from them in minutes (restore-backup-shots.mjs pattern, remap card ids).

## Ep 5 Orange Peel Prayer v3 (6 Dec 2026, feedback round)
- Stored shot equipment keys are SHOT-RELATIVE; a patch script must add/subtract the shot start (build-v3.mjs). A comment `//` appended inside a one-line string replace swallowed the rest of the line (`shine is not defined`): use `/* */` in patches.
- A robin `perch.actor` is an INDEX in the shot's actors list, not a card id: when the actor order differs between shots the robin sits on the wrong head (shots 41-43 perched on Holly).
- A low window sill (0.6 m) hides a 0.8 m bunny: bigger/lower window (winD, winSill) instead of moving cameras. Characters that face a prop (tree) show their backs to a camera behind them: put the camera on the side and the characters in profile.
- Snow mounds placed by a hash (oak6wood) can sit under a staged character (shot 8): `clear8` removes mounds near listed points.
- Mouth: hard on/off word windows read as a snap; sample a 0.12 s window of word lookups (wordMouth7) and reduce the smile when open. Close-ups at 100% are the check; not run through check-lipsync.js.
- Cold look was cumulative (sky, ground tint, snow emissive, shadow colour, hemisphere): the warm8 flag changes all of them together.

## Ep 34 V4 (Bells5, 6 Dec 2026): interior + gift scene
- Build a real interior as its own set (room box, door leaf, windows) and keep every interior camera inside it. A door leaf left swinging inward filled the frame with a green wall: open it outward and flat on the facade.
- Camera placed on a tree/branch or inside a prop (a topiary, a fir) hides the whole shot. Check each new camera with a still before the draft; `tools/stills.mjs` takes `CAM='{from:[..],look:[..],fov:..}'` to override one shot.
- Dense instanced ornaments on a tree (balls on every tip) read as blobs; use fine twigs and ~1/4 as many small balls.
- Props must use real model radius for rings on a bell (`radiusAt`), or the rings float away from the body.
- Adults and pets: keep them in visibility windows and out of the children's walk lines; check them in stills at each camera.
- Scale the baby in a pram by height (0.5), or it sticks out of the pram.

## Ep 5 v4 (6 Dec 2026): user v3 feedback
- Procedural stick people/pets read as "not realistic": reuse the studio's approved rigged characters (Glow family, items 119-123, with walking clips) by copying their cards into the episode (`projects/ep05-orange-peel-prayer-hq/add-villagers.mjs`); no new generation. Lane paths run under village houses: walk an open arc instead.
- A garment must be painted on the skin by bone weights (shader, `dressBunny` in Oak8.js), not a separate cape mesh: a cape looks like a bucket from behind.
- Never stand a character on a fence/ring line: compute radius from the ring centre (r 5.6 at (0,-1.2)) before placing. Fence post gap near the gate was 0.2 rad; narrowed (`fence8`).
- Lowering a sill means shifting every robin key y by the same amount, else it hovers.
- Continuity: snap differences <0.6 m silently at the cut; walk longer ones (speed ~0.9 m/s); walking 0.25 m looks like shuffling.

## Where Is Santa? V7 stage (ep 42, Santa9.js, 6 Dec 2026)
- A window sill of 0.56 m hides a 1.02 m girl's arm from a level camera: raise the eye (y 1.3) and look down so the sill ledge does not occlude the hand (shot 11).
- The v6 SPREAD offsets are hard steps at cuts; V7 blocking windows (exits, hug and gifts) switch them off (`NO_SPREAD` in Santa9.js) so hand-placed marks are literal.
- Optional builders' modules are loaded with `import.meta.glob` so the client builds even before they exist.

## Ep 42 V7 set (santa9 flag), 6 Dec 2026
- Merge the whole set by material class (matte/glossy/snow/gold/lit/leaf/far): 9 houses + home + 5 tree species + plaza stay at ~+5-20% frame time in real shot cameras (960x540), +55-80% only in wide establishing views (draw calls 1000 -> 2200).
- Toon-skinned adults work on the Mommy skeleton (dressToon with a new TOONS id); head width must be set per id (headW 0.19-0.21) or heads look oversized.
- Tree tiers: use petal-scalloped periodic grids with a closed core cone; per-vertex hash noise (not index noise) avoids seam holes.
- Footprint check by script (SAT boxes + circles vs cast marks) caught tree/house overlaps; run it before stills.
- Headless harness: a fresh no-watch vite on another port avoids page reloads from HMR while the other session edits.

## Ep 5 v5 (7 Dec 2026): staging
- Window moments: film from outside looking in, so faces show; keep the lens near the window axis (a side lens hides the person behind the frame) and put the bird at the sill edge, turned to the lens.
- Looking down from a railing: bend only about 8 degrees and aim the gaze out and gently down, or the camera sees only hair.
- Background families walk in separate pairs and opposite directions; drop any walker within 2.6 m of the lens path.

## Ep 43 v2 (7 Dec 2026): user feedback on the toy shop
- Bystanders with prams or carts never share the children walking line or a bridge; gate it by distance (0.9 m).
- A red blink at a door was coplanar faces: move jambs 1 cm into the opening, split base strips around the door, line the reveals.
- Hats are fitted from the measured head vertices, never from a guessed radius; check a seated baby hat against the pram hood.
- Trees stay off every lens-to-cast line; centre the landmark tree on the cast axis.
- Painted lathe bells: the outer surface is the back face (use DoubleSide) and the brass inner shell hides the paint.
- Garment shell over a character: skinned copy, hem cut in the shader (clean edges), hair excluded by texture colour or locks turn into cloth.
- Toys read as toys by silhouette (teddy, doll, train, duck), not coloured boxes.

## Where Is Santa V8 (ep 42, user's v2 feedback, 7 Dec 2026)
- A character must never be unhidden, hidden or jumped while on screen inside a shot: gate `projects/ep33-where-is-santa/v8/probe/gates.js` (0 pops). Entrances are walks that start outside the frame.
- Legs and hands through props are found by ray test (pelvis to feet, neck to hands against set meshes: `v8/probe/pierce.js`), not by collider lists: old set bushes had no collider and stood on the walking paths.
- A hug: the one with open arms faces the lens; the children walk in from the front between the arms, turn, and then the arms close. Never walk anyone through spread arms.
- After turning an actor, re-check every world-anchored hand cue (glass, rail): the girl reached behind her back for the shop window.
- Remove background people rather than show them popping in and out (user).

## Ep 42 final (7 Dec 2026)
- Imagination frame: soft cloud puffs (Santa11Fx.js) were what the user asked for in place of a frost oval.
- A glow in front of the tree-top star hides its shape: put the blaze BEHIND the star and enlarge the gold star itself.
- Thumbnail frame: render the engine canvas directly (no captions or watermarks to crop) and pick a time with every eye open.

## Ep 5 4K v2 (7 Dec 2026, feedback on the first 4K)
- **"The floor shatters" = two floors at the same height** (cabin floor and deck both top y 2.40, overlapping in the doorway). Probe overlapping surfaces by height; opt-in `oak6house.floor9` drops the deck 5 mm.
- **"All orange" was stacked warmth:** warm sun, hemisphere, rim, grade temp +0.28 AND honey-orange plank paint. Fix both layers: near-white lights, temp 0, and paler paint (`pale9`). Compare each new film with a recent approved one side by side before delivery.
- **A perch must be probed:** the robin's key height 2.68 was inside the side table (top 2.985). Check perch points against the surfaces under and above them.
- **A ribbon that wraps itself reads as magic,** and a 10 cm bow disappears in a fir. Use a ready-tied, large prop that is carried, handed over and placed by hand (`oak6bow {v9, carry9, place9}`).
- **Carried flat props:** a side-on holder's arms go through a camera-facing prop. Offset the prop from the hands toward the camera (`carry9.off`), keep both hand targets behind it, and check the near/far hand is not swapped. `check-hand-world.js` finds this; stills do not.

## White light (ep 43 preview 5, 7 Dec 2026; after the same complaint on ep 5)
- User: "make the entire video white light, now its dull or bit orangish". Second film with this complaint, so near-white is the default, not a per-film choice. A story's time of day is told by the SKY colour (day blue, evening lavender, dusk deep blue with stars), not by tinting the light or the horizon orange.
- Measured on engine stills: red/blue 1.35-3.04 before, 0.84-1.29 after (neutral = 1.0). 3.0 was the toy shop (cream walls, honey floor, three orange pendants). No frame clipped to white.
- Orange comes from stacked layers; fix ALL of them: shot sun/sky fill/rim colours; grade temp and highlight tint; practical point lights (pendants, stove, windows, tree); snow emissive (a brown #3a2a24 greys the snow); sky dome horizons; sun disc and halo; environment reflection map; additive glow sprites; lit window texture; cream/honey paint and floor boards.
- Changing only the shot lighting is not enough. Opt-in recipe: client/src/engine/Bells6White.js (camera.bells6.white) with v4/direction-v4.mjs (hemi #F0F4FF, sun #FFFAF5, rim #EAF0FF, temp 0, highlights #ffffff, exposure 1.06, sat 1.12).
- For a new set: build it with near-white lamps and neutral snow from the start; "warm late afternoon / golden / sunset light" in a direction plan means soft shadows and sky colour only.

## White light, ep 42 final v2 (user, 7 Dec 2026)
- "White light" = shot lights AND grade AND in-world point lamps AND reflections AND warm paint (vertex colours and textures) AND skies; reference ep 5 4K v2. `Santa11White.js`.
- With white lights, drop exposure to about 1.0 or snow washes out.
- THIRD film in one day with the same note: make white, neutral light the DEFAULT for every new film.
- Measured on the delivered ep 42 v2 (48 frames, one every 3 s): red/blue median 1.01, range 0.61-1.61, 14 outside 0.85-1.3. Low values go with wide blue-sky frames and high ones with red-filled frames (inference from the content, not checked frame by frame), so read the ratio together with what is in the picture, and run it BEFORE the 4K.
- Warm paint can be paled without repainting a set: remap hue 0.045-0.125 in vertex colours and picture textures on the SET group only (skin lives outside it).

## Ep 39 v7: continuity of standing places (user, 7 Dec 2026)
- User: a shot ends with a character here and the next starts somewhere else. Rule: name 2-3 standing places per film, keep them across cuts, and show every change of place as a walk inside a shot. Moving props (train) start the next shot near where they ended. A few jumps are fine only where the direction needs them (kitten inserts, getting on the train).
- Walks: check the line against props (Mommy walked through the basket; clearance caught it) and look at stills every 0.5 s for a child hidden behind the adult.
- The user prefers the felt tree model of versions 1-4 (item 117, with `treelights` baubles) over the code-built bough tree.
- Warm-white on ep 39: median red/blue 1.34 -> about 1.24, frames at 1.5+ 16 of 39 -> 1. Opt-in `white: true` on xroom5 and treelights.
- A big armchair at the side of a set hides a character as soon as the staging moves near it: check the corner on stills before writing the rest of the act.

## Ep 44 Jingle Bells (7 Dec 2026): one stage, a moving sleigh, our own cast
- **Seats must suit short legs.** A bench higher than the character's leg length reads as standing. Seat top above the floor must be well under hip height minus ankle (adult 1.55 m: 0.20; toddler: 0.12). Judge from the front as well as the side.
- **Climbing out of a tipped vehicle:** keep the lean until the person has stepped out; switching to upright at the first frame jumped the head 0.4 m (12.8 m/s). Walk headings are smoothed round path corners, or the hands snap there.
- **Reins and straps run low** (below the children's chins) or they draw lines across faces in every front shot.
- **Camera planning for a moving vehicle:** sleigh-frame cameras (position and heading, never roll) kept every shot list usable; world-frame shots needed re-aiming where the build's curved road differed from the plan.
- **Shared checks that look at `shot.actors` or `g.group` measure nothing on a one-stage film.** Write stage versions (`projects/ep44-jingle-bells/checks/`: motion, vis, obstruct, light, lips-contacts) and say which shared checks did not apply.
- A feeding or giving beat reads only when the faces can be seen: place the person on the side that turns their face to the lens, and bring the watching adult close enough that one medium frame holds all three.

## A varied world, built in code (ep 45 v2, 8 Dec 2026)
- User: "not all the trees look same, not all the houses should look same... redefine the props". Give every building its own material, shape, roof pitch and detail, and every foreground tree its own species or growth; do not clone one with a different colour.
- Set window sills and fence rails from the shortest character (sill 0.56 m and top rail 0.72 m for a 1.04 m child); place fence posts between the standing marks, not on a fixed spacing.
- Distant mountains: one continuous ridge mesh with a ragged snow line; separate cones read as paper triangles.
- Night water: a reflective standard material picks up the white studio environment and turns grey. Use a flat dark material plus a drawn moon path.
- Keep the stage opt-in (`setting.hill`) so the retained version 1 (`setting.roof`) still renders from its own shot script.

## Toddler framing and dressing (ep 44 version 3, 8 Dec 2026)
- Camera at the children's eye height, mid lens close to the face (close-up fov 28-31 at 1.5-1.9 m, group fov 33 at about 3 m) instead of long lenses from above; horse shots become head close-ups with the eye.
- Saturated materials (not grade saturation) and Christmas dressing along the whole route (canes, lanterns, decorated trees, snowmen, garlands, bows, a goal tree that lights up) removed the empty white frames.
- A prop at face height near the lens (the dash lantern) covers faces once the camera comes close: shrink or lower it. A gaze target behind the lens side shows the back of a head: aim the gaze at the camera on arrival shots.

## Sweet spot between a natural film and the toddler films (ep 45 v3, 8 Dec 2026)
- What moved it most for little cost: saturated paint on the same set (red house, green shutters, yellow and teal neighbours), a lavender blue-hour sky instead of night, coloured bulb strings, a round ringed rug, big-eyed animals with bigger heads, one landing place instead of two.
- Keep bulb strings off any fence a character acts across: they read as floating dots in front of faces.
- Copy the stage files (`Toy45*.js`, opt-in `setting.toy`) so the earlier versions render as delivered.

## A Christmas room and a fuller yard (ep 45 v4)
- What made the room read as Christmas: a frieze, garlands and bulbs on beams and walls, a lit brick hearth in pale stone with five stockings, a big tree with coloured bulbs and presents, a check tablecloth with candles, a star rug. Warmth from colour; lamps stay near white (bright surfaces red/blue median 0.91).
- Dark granite on a hearth or chimney reads as a black hole; use pale stone or red brick.
- A lamp within about 1 m of a character gives a coloured glare: raise and dim it.
- Short cast: tables hide a 0.9 m child. Shoot indoor action along the table front, not across it; check every shot after a recast.

## Filling an empty snow valley (ep 44 v4, user feedback)
- User: ground "very much empty", wants pond, well, pink trees, autumn vibe, more children and pets. Done with instanced code-built props (Jingle4World.js): trees by species at least 6 m from the road, leaf litter, grass, bushes, mushrooms, pumpkins, pond with ducks, well, falling leaves. Light stays near-white; colour comes from materials.

## A roof must read as a roof (ep 45 v5, user feedback 8 Dec 2026)
- User: Santa "is actually landing into the floor, not the top of the house". A flat white snow deck against a white hill reads as ground.
- Rule: show the pitch. Slate rows below a partial snow cap, white bargeboards, a gable wall with a window, bulbs along the eave, a dark backdrop (spruce wood) behind, and a low enough camera that the eave and a wall are in the frame. Confirm in stills.
- After moving props or cameras, look for a post, building or snowman right in front of the lens: the head-cut and hidden-face audit does not report scenery.

## Ep 52 Jolly Old Saint Nicholas (9 Dec 2026)
- **Cameras for a stage with a seated crowd:** children who stand/sit in a row facing the lens give backs of heads from every camera on the far side. Place cameras on the side the performers face (or the north hearth firebox for an actor facing the hearth). A camera inside the firebox at z -2.9 (fov 60, y 0.7) shows an actor at the hearth from the front and passes under the mantel stockings (bottoms >= 1.16 m).
- **Close fov next to the nest/bolster:** a 0.42 m bolster and the first child of a row fill the lens at <1.5 m. Keep >= 1.5 m, fov >= 40, and view from the end where faces turn toward the lens.
- **Same-framing gate:** the quality check flags consecutive shots with the same framing; vary position, not only fov.
- **Stills first:** 54 stills (about 15 s) per round found 15 bad cameras before any render; a full draft is only 3 minutes at 640x360, so draft early.
- **Cast builder:** glasses rings need uniform tubes (`cone(... taper=1.0)`); bows need offset/lift/scale options for curly or quiff hair; a bob with fringe is its own hair style (`bobfringe`).
- **Song analysis:** the voice can end long before the song (here 85 s of 179.6 s); whisper hallucinates text ("Thank you for watching") over instrumentals. Check loudness and word times before planning acts. The lip-sync envelope from the full mix gives correlation median 0.87.
- **Parallel sessions:** episode ids collide (two sessions took 50); claim the id with a message first, test on a private build/server (CLIENT_DIST + PORT) and keep client/dist untouched.

## Ep 50 Deck the Halls (9 Dec 2026)
- Count the refrains in the heard timing before planning: the brief said seven fa-la lines, the song has nine. Plan from timing.json, not from the lyric sheet.
- Check walking time between marks (speed limits: adult 1.0, child 0.6-0.8 m/s) BEFORE building the set; it moved the chest and hooks to the other side of the barn.
- A parallel-built set and shot list disagree on camera positions: first stills found cameras behind fence rails and behind characters' heads. Run a stills sweep every ~8 s before any draft render.
- A model with a baked-in accessory (Teddy's red hat) cannot also receive that prop from a chest; plan props from the spec, not only the story.

## Ep 50 Deck the Halls v2 (collisions, roles, village, pets) - 9 Dec 2026
- **Measure collisions, do not eyeball them.** v1 had 47 body-in-solid / body-in-body events and 41 windows with a hand behind the shoulder line (user: "walking through the gate, bushes, each other"). Fix = a collision map (`Hall50Nav.js`), a time-aware A* planner that routes every walk around solids and the other children's swept paths (`Hall50Routes2.js`), and `placed(t)`, a final pass that pushes overlapping bodies apart. Checker: `node tools/checks/hall50-nav.mjs Hall50Routes2.js` (v2 result: 0 bodies in solids, 0 in each other, 0 pushes over 20 cm). Hands: `tools/checks/hall50-hands.mjs` (v2: OK) plus a guard that keeps a hand at least 3% of the height in front of the shoulder line.
- **A planner needs declared contacts.** Legit touches (kneel at the hearth, sitting on the bench, hugging, hand-holding, leaving the cottage) go in `ALLOW`; everything else is a solid. Pair windows that switch off abruptly cause one-frame jumps: end them where the bodies are already apart.
- **Start the plan at the door jump point**, not inside the cottage, or the planner has "no free way".
- **Give every child their own job.** A roles plan (who rolls the door, lifts the chest lid, pushes the log, plays the harp, opens the box, pulls the rope, who sings which line) removed the "Auntie carries everything" look. Plan it before staging, then give each their own mark.
- **A world needs life far away**: a village (shops, houses with chores, church clock, car, cyclist, zebra crossing, ducks) built as its own module (`Hall50Village.js`) with its own colliders and night ramp, added at the origin and updated per frame.
- **Pets and people were rebuilt with painted vertex colours** (`export_vertex_color='ACTIVE'` is needed or the GLB loses them); textured meshes need UVs or the texture silently drops; a rounded cuff end swallows the hand unless it is a flattened drum; normal maps on dark hair turn it grey. Hair is still the weakest part.
- **Parallel builds disagree on coordinates**: the village layout, the roles plan marks and the set coordinates differed; one measured map (the collision file) must be the single source.
- **A script that re-posts shots overwrites the episode's shot list**; the delivered preview file stays, but keep each version's `direction.mjs`.

## Ep 52 v2 (Jolly Old Saint Nicholas, user feedback round, 9 Dec 2026)
- **Measure collisions before the user does.** A capsule-vs-obstacle gate (`projects/ep52-jolly-old-saint-nicholas/v2/check-clearance.mjs`, `--v2` uses the set's own `OBSTACLES` list) found 240 on-camera passes-through on the "fine" v1 (floor sinks 19 cm, armchair 28 cm, tree 31 cm, hearth lintel 43 cm, heads inside heads 25-33 cm). Every set module must export `OBSTACLES` (box/cyl, world metres) so the gate and the route planner use the same truth; the user notices every one of them.
- **Plan routes with real clearance first.** Run a pure-JS route self-test (`v2/kids-selftest.mjs`: 0.40 m to furniture, 0.60 m walker-walker, 0.45 m to a still body, seats declared as contacts) BEFORE choreographing: plan timings such as a 4-second run across the room broke the speed limit (R8, R11 needed 2-3x the time). Row marks for four people need >= 0.5 m spacing (v1 had 0.40 m: heads touched).
- **"Everyone has a job" is a layout rule, not a script rule.** Give each character a room or station (kitchen, hall/porch, bedroom, nest) and the village its own lives (shop keeper, post lady with a bike, mother and baby in a lit window, grandpa with a car, snowmen). Background people must be real rigged characters walking footfalls, not statues; vehicles roll by distance (wheels turn = distance / radius).
- **Held baby / props: the origin is the feet.** A 0.52 m baby placed at chest height covered Rose's face; place held bundles by `y = chest - height`.
- **Stills first, every camera.** In the v2 sweep 9 of 63 cameras sat inside walls or the hearth, faced backs or foreheads, or were blocked by chimneys/shops. Cameras inside a partition show a flat colour: step the camera into the room, away from the wall plane (check wall inner faces, e.g. front wall z 3.07). Camera inside the firebox (z -2.85, y 0.95, fov 62) is the way to see the face of a character who works at the hearth.
- **A plan beat that touches many timed props needs the whole block shifted.** Santa's kitchen/bedroom tour (PLAN-V2 R9) was not built because gift, sack, hand-key and camera times are all hard-coded to the v1 timeline: put every beat's times in one table next time so a tour can be inserted.

## Ep 50 Deck the Halls v3 (user feedback on v2, 9 Dec 2026)
- **Seated = a 3-D contact check, not a 2-D one.** The planner only kept body CENTRES out of props; the bench (seat top 0.22 m) was fine in 2-D but the shared Toy5 seat pose put the hips at a fixed 0.47 m, so adults hovered and small children's legs ended above the floor and inside the bench front. v3: hips at seat top + 0.05 (0.27 m) for everyone, feet on the ground, and hand keys written in the standing frame must follow the lowered hips (`A.seatDrop`). Any new seat: check a side-on still of every sitter (knee over the front edge, shoes on the ground).
- **Carried things are gripped, not placed near hands.** The star floated 0.22-0.3 m above Auntie's hand and the harp sat at a hip offset. v3: the carried object has one carry pose in front of the chest (`carryPos`), both hands are keyed to its left and right edges (`starHand`), the object follows the carry pose, and only then moves to its hook. Hold the object's rotation to the carrier's heading.
- **Cameras are solved, not guessed.** `tools/checks/hall50-cam.mjs` lists, per shot at 4 times, who is in frame and whether their body faces away from the lens or they are seen across the fence rails; `tools/checks/hall50-cam-solve.mjs` rotates each camera set-up rigidly around its look point to the angle that shows faces (front 1.1, profile 0.75, back 0), keeps the lens out of solids and the sight line free of walls/fences, and prefers small moves. Iterate audit -> solve until nothing moves (3 rounds); `v3/cam-solve.json` is applied by `direction.mjs`. Gate and fence scenes: put the lens on the line through the gate gap so both children are visible.
- **A body-facing test over-reports in songs** (singers turn their heads to the lens on refrains); treat the audit as a list of shots to LOOK at, then look.
- **Different bodies, not different clothes**: five builds (adult soft/wide, lanky 7-year-old, petite 5-year-old, chubby toddler, sturdy 4-year-old) plus measured head boxes (`.head.json`) so hats, headbands and crowns sit on the head, not on a guessed offset. Teddy's hat is baked into the model: never add a second hat.
- **Campfire**: stones with mortar and soot, a dished ash bed, big bark logs below and sticks above, coals that brighten with the level, layered flames, sparks and a thin smoke wisp; cold unburnt wood before ignition.
- **Greenery near the main set** (holly with berries, flower beds, window box, ivy and roses, oak branches, birches) must keep the collision footprint of the plain version; detail goes around the core.
- **Pets and birds**: fur clumps (3-6 triangles each, skinned like the body) cost about 0.4 MB per 1000 clumps; birds are checked for feet on the perch over the whole film.
- **Version gating**: v3 got its own stage (`Hall50v3.js`), routes and nav files so delivered v1/v2 render the same; new detail is behind options (`buildHall({detail: 3})`, `buildVillage({detail: 3})`).

## Ep 50 Deck the Halls v4 (user feedback on v3, 10 Dec 2026)
- **Hands through their own body** (the user's v3 complaint) was never measured: the old hands check only looked for hands BEHIND the shoulder line. New `tools/checks/hall50-body.mjs` tests each hand (wrist) against the torso ellipse (shoulder width x belly depth) and the head sphere. Guard in `Hall50v4.js person()`: the hand target is pushed out of the torso ellipse and the head sphere (max(headband, head half-width)*1.04+1.5 cm) and clamped to 97% of arm reach. With the new cast the check dropped from 26 windows to 4 short ones (hands resting on a hat/crown while dressing up, 0.5 s).
- **Turning looked robotic** because the feet never moved while the body heading rotated. `standFeet()` plans foot steps for a standing person: a foot stays planted until the body has turned/moved 15 cm away from its place, then steps (0.36 s, lifted 6 cm), the other follows 0.13 s later. Deterministic (re-simulated from the end of the last walk), so renders are repeatable.
- **Objects that fly**: a prop that moves between two places must be CARRIED. Crown/antlers now ride the midpoint of the wearer's palms from the chest to the head (`fromHands`), the Pia -> Noor crown is lifted off Pia's head with both hands, carried and set on Noor's head (`crownTarget`, `crownTarget()` is also what the hand keys aim at). A straight lerp between two points always reads as flying.
- **Pets that "should meet"**: two pets only read as meeting if they stand 0.5 m apart, face each other and look at each other's head for several seconds (stations 101.6 s, `look` at the other's head). Meeting stations were 0.9 m apart before.
- **Camera solver can put the camera outside a wall**: shot 11 had a solver rotation of -170 deg that put the camera behind the barn wall (a full-screen red wall). Always look at a still for every solved shot; remove the rotation when the hand-written camera was already inside.
- **Kneeling at a ring of stones**: Auntie's kneel spot must be OUTSIDE the stone ring (1.6 m from the fire centre), not at the hearth radius; the log stack and stones are wider than the nav solid.
- Key lists for hand targets must be in time order (an out-of-order key left a hand stuck on an old target); `hands()` now sorts them.

## Ep 50 Deck the Halls v5 (user: v4 was among the worst movement we made; revert and improve)
- **Swapping the whole cast in one round broke the movement**: v4 replaced all five people (MPFB A-pose rig, different arm/head proportions) AND the walking/turning code together; the user judged walking, dance and worn props "the worst we have made". The motion check (`tools/checks/motion.mjs`) passed with 0 flags, so it does not catch what the user sees; it measures slip and snaps, not how a rig with a different rest pose looks in the shared dance and walk keys.
- Rule: never change the cast model and the movement system in the same version. The delivered movement the user accepted (v3 cast + v3 locomotion) is the baseline; each round changes one thing and is looked at in stills of the dance, walk and prop moments before delivery.
- v5 = v3 stage and cast again, plus only: carried crown/antlers (hands), pets meet (v4 pets kept, same rig), Auntie kneels outside the ring, hand guard, time-ordered hand keys, shot 11 camera, holly band lowered into her hair (it hovered above the afro). The foot-stepping turn code (`standFeet`) was NOT carried over because it was not validated.
- Open: the realistic-cast direction needs its own rig-matched retargeting and a dance/walk test sheet before it is used in a film.

## Ep 52 v3 (user feedback on v2, 10 Dec 2026)
- Check leg length vs seat height before animating: v2 Santa's whole leg (0.41 m) was shorter than the 0.44 m chair seat, so he "lost his legs" inside the chair. Seat top and hip height must match (model hipRatio and chair were both changed). Split seats into cushion / arm rolls / back for the gate; one solid box can never pass a seated gate.
- `Actor.dir()` returns a UNIT vector: scaled offsets float or sink (cat floated 0.9 m, a 7 cm hand offset was 1 m). Use `A.local(x,y,z).sub(A.local(0,0,0))`.
- "Frozen" characters need fixed-in-space gaze, breathing factor 1 and every planned reaction as an explicit track; hand keys that read another actor's bones are stale (pose order).
- Lying characters: place the lowest SKINNED vertex on the surface, not the bones. Fix step length per walk and blend foot targets 0.4 s around walks (snaps of 22-37 cm). Chibi legs: lift <= 3-6 cm, reach <= 0.8 leg.
- Beard/rigid parts sink into the chest unless their lowest part stands forward of the chest front.
- Extend a house by opening one wall (pier + header) and keeping all existing coordinates; check yard mounds/props in the new footprint.
- Framing: indoor cameras closer than ~1.5 m cut heads; pull back 1.25-1.45x, widen fov +4, clamp inside the room; walls/piers block cameras (old east pier at x 4.5 z<-1.2). Do not repeat the same camera for five shots (check-all "same framing").

## Ep 50 Deck the Halls v6 (user feedback on v5)
- **"Legs through the centre median" when leaving the house** was the barn's 24 cm base board (`rbx ... [10.0, 0.24, 0.05]` at z -4.98) running straight across the open door: every exit stepped through it. Found only by looking at stills from a low debug camera at the door (`DEBUGCAMS`), not by the nav check (it is decoration, not a solid). v6 stops the board at the door posts (`buildHall({doorSill:false})`). Check every doorway for ground-level trim.
- **Feet in the fire props**: the nav solid for the fire was the stone CENTRES (r 1.12); the stone ring plus its dirt skirt reaches 1.3 m and a kneeling person leans forward. Solid is now r 1.34 and Auntie kneels at 1.9 m from the centre. Rule: model the outer edge of every visible prop, not its centre line.
- **The star must be in frame**: the camera solver had rotated the star-rise shots so the pole top was cut by the frame edge. Hand-set cameras from the south now show the whole pole (top y 3.9) and the burst. Never let the solver rotate a shot whose subject is a tall object.
- **Organised dance**: refrain 7 now puts Teddy and Pia side by side 0.7 m apart facing the lens. Rows of kids facing the lens at 0.6-0.7 m spacing (as already at refrain 9) read as 'together'; scatter reads as chaos. Only some refrains are organised on purpose (all would look robotic). Not yet done: re-spacing every circle and group scene shot by shot.

## Ep 50 Deck the Halls v7 (user: ribbon/wall hiding the lens, hidden shop names, log, bench props, star, goodbye)
- **A camera inside something hides the shot**: shot 6 (13 s) was rotated by the camera solver INTO the green shed wall; shot 13 (31 s) sat 0.2 m from the maypole so a ribbon filled the lens. `v7/camcheck.mjs` (cameras versus the nav solids and 2 m around the pole) must run after every solve; it also flags solids inside the fire ring (fine, camera above the logs) and bushes. Still looked at after the check: a camera in a holly bush (shot 42) passes no check, only the still showed it.
- **Shop names**: the upper window sills, the wreath and the window box of the Hall50Village shop fronts crossed the sign (BAKERY read 'BARERY', FLOWERS 'FLEWERS'). `buildVillage({cleanSigns:true})` drops the sill, wreath, box and hanger rods in front of the sign. Always look at lettering straight-on (debug camera 8 m in front) for every sign.
- **Props on the bench**: the treasure box sat at the very END of the 1.3 m seat (half off it) and the harp rested 0.24 m above it. Now box fully on the seat (`benchProps:true`) and harp at seat height. Rule: a prop resting on furniture needs its footprint inside the surface and its origin at the surface height; check with a close-up camera.
- **Star**: the golden star prop is 0.15 m, invisible from the yard at 3.5 m height. It grows with its rise (1 + 1.8 x rise).
- **Joyful pushing**: the log scene now has the face joy pulse and a bounce on every pusher (48.6-56.4 s).
- **Thumbnail frame**: one static goodbye shot: five people in a row 0.9 m apart, facing the lens, waving, flag post and star behind, spaced so nobody hides another from the camera line (0.55 m spacing at a south-east camera hid Teddy behind Pia).

## Ep 50 Deck the Halls v8 (user: mid-quality review render, Bo's missing hand, star carried, rope hauling, barn door)
- **Who does the job must have the hands on it**: the barn-door handle key sat in AUNTIE's hand list while Teddy rolled the door, so Auntie's arm reached 2.5 m across the yard (read as "hands on the stomach / clapping"). Keys moved to Teddy (both hands on the handle 13-16 s, lean into the pull). Always check the hand keys sit in the block of the person whose station is at that prop.
- **A held prop is held all the way**: the star left Auntie's hands 1.8 s before the pole and flew. She now walks to the pole (station 2.55,-1.75) and carries it to its hanging point in both hands; hands release after it hangs.
- **Waving**: every wave key must exist for BOTH hands of the small cast when the group waves: Bo's left hand (outer end of the row) had no key, so it hung out of view. Bo and Noor wave with both hands.
- **Hand-over-hand haul**: the rope hands alternate +-0.22 m at 1.1 s period around y 1.0 (before: +-0.1 m at knee height, invisible), and the rope runs straight from the pole top to the hands.
- **Goodbye row**: order the five by where they stand when the star lands (smallest moves) so no walk is faster than 1.1 m/s; the speed warnings the route planner prints at import are the check.
- **Mid-size review render**: `preview.mjs 50 --review-size --size 1280x720` (the tool allows it only with that flag; 4K gate untouched).

## Ep 52 v4 (user feedback on v3, 10 Dec 2026)
- Trees: cone-based trees give flat-shaded shards (non-indexed Three geometries keep flat normals after computeVertexNormals: merge vertices first). Build every tree from 4-7 lathe-like tiers with a rounded drooping rim, smooth normals and a matching smooth snow cap that stops before the rim; merge all trees into a few vertex-coloured meshes and instance baubles/bulbs/leaves (draw calls fell by 2100). Snow cap coverage is by radius, not height. Check the INDOOR tree too: a helper rebuilt only the outdoor trees and the living-room tree stayed spiky until I looked at close stills.
- Thinning a busy opening frame: remove the secondary props near the opening camera (bench, 4th blossom, gnome, duck, lamp, pumpkins) instead of scaling everything; ~20% fewer props made the house and path read.
- Own bedrooms: when children go to sleep, each needs a real room, door route, bed whose mattress top/pillow/side mark are written to a data file (v4/beds.json). Add the wing by cutting one wall opening, move yard trees out of the new footprint (crowns grow through walls), give skins on both faces a door hole, offset stripe decals by skin thickness. Remove props of the old sleeping place (the living-room nest looked like a giant bolster in foreground shots).
- Beds higher than the hip need a hop-up sequence: face outward, crouch, hop, sit, swing legs up on world foot targets, lie, blanket. Measure lowest skinned vertex.
- A baby is held horizontally on the forearms below the chin (upright covers the face); measure hand-to-baby-vertex distance.
- Santa from another film: rebuild the existing builder with changed spec (head ratio, hipRatio, coatDrop, beardFwd) instead of hand modelling; lengthening hips pushes the belly into the beard, so add a coat drop and push the beard forward, then check a side view.
- Cameras: five shots in a row with the same camera are flagged by check-all; vary side/height. Characters facing the hearth are seen from behind; use 3/4 side cameras.

## Ep 50 Deck the Halls v9 (user: hands through belly, bare barn, exits together, log without hands, houses = sky, bench legs, missing hands, flying star)
- **Missing hands were a bug in the keys, not the rig**: the hand-holding row at 127-136 s chained each hand to a neighbour's MOVING hand, one to ITSELF (Noor's right hand targeted `AC.noor.pos('RightHand')`), and Bo's left hand to the wrong side. Rule: for a hand-hold, both people key the SAME world point between their hips (`MIDH(a, b)`), left hand east / right hand west when facing south, never a hand that follows a hand. Hug keys must target the nearer shoulder (`LeftArm`/`RightArm`), not `Spine2`: a target in the middle of the torso hides the hand and crosses the arms. Check every 'missing hand' report by reading the keys at that time first.
- **A prop pushed by kids needs hands where the kids can reach**: Teddy's, Pia's and Bo's hand keys were on the log's centre line (Bo had none), and the nav detoured the west pusher around the bench so he stood 2 m away ('moving the wood without touching it'). Now they stand 1.05 m behind the log's centre, side by side, hands on its back end (`LOGB`), and the log path moved 0.35 m east. Always print `placed()` positions of the pushers at three moments before looking at stills (`projects/ep50-deck-the-halls/v9/pos.mjs`).
- **A station on a solid's end point is inside it**: Pia's bench station was the capsule's end, so her legs were inside the seat for 9 s (the user reported it three rounds in a row). A 'touch' station on furniture needs a seat track (`seat`) or a standing place 0.6 m in front of it.
- **Hand height of a clap**: frac() y 0.6 puts the palms at the belly and the front depth 0.18 inside a round tummy. Claps at y 0.82, depth 0.26.
- **Stagger entrances** (one at a time, 1.2 s apart) when the film wants the kids to follow individuals; three kids leaving together = nobody highlighted.
- **Sky-coloured houses vanish**: pale blue / lavender walls and slate roofs against a #9fc4f0 sky. The village palette now has honey, terracotta, sage and brick (`palette2`); check house walls against the sky colour, not just the lighting.
- **A cold room is an empty room**: barn dressed with a decorated tree and presents, wreaths, bunting, fairy lights, stockings, shelf of jars, rug, paper stars (`barnDecor`). Snowman cycle (grow, decorate, melt) hid a half-built snowman at 123 s: `fullSnowman` keeps it finished. Pine trees: six tiers, snow caps, tinsel rings, baubles, a gold top (`richTrees`).
- **The star**: one fixed size (the growth with height read as 'how did it become bigger'), on the SOUTH face of the pole with a gold collar so it is clipped on and never hidden by the pole.
- **Faces**: a fixed smile reads as 'no expression'. `calm()` now adds slow brow lifts, a look of wonder, asymmetric grins, dimples and a beat bounce on the cheeks for everybody.
- **White light**: all light colours mixed 30% toward white, hemisphere +8%, sun +5%, exposure +0.03 (not the sky or the grade).
- **Wide lunge in the ribbon circle**: the walk style `width`/`out` are scaled by 0.4 during 141-153.6 s; not measured, only seen in stills.

## Ep 50 v10 (user: "if I say 1:15 that is 1 minute 15 seconds"; bench legs, harp through body, bent-knee walk)
- **Read the user's times as m:ss, always.** In v9 feedback "111", "124", "130", "142" meant 1:11, 1:24, 1:30, 1:42 (71, 84, 90, 102 s), while "22,23,24" and "46-49" were plain seconds. I had looked at 111 s, 124 s and 142 s (the wrong places) for a whole round. Rule: write each reported time as seconds in the register first (3-digit numbers whose last two digits are < 60 are m:ss), and take stills at THAT moment before changing anything.
- **Adult on a 0.22 m bench**: hip joint at 0.27 m sank the thighs into the seat board (board visible between thighs and shins). Hip joint for adults now 0.335 m, children 0.285 m (`seatDrop` in Hall50v10.js); checked with a low front camera at 73-78 s: thighs on the seat, shins down, shoes on grass.
- **A prop held 'in the lap' must be put down when the person stands**: the harp stayed at Auntie's hip height until 92.5 s while she stood and walked, i.e. inside her body (1:23-1:24 report). Prop leaves the lap when the seat track ends (79.6 s).
- **Star carried in front of the face**: carry point 0.97 m up hid her face; now 0.82 m up, 0.36 m forward, hands on the star's rim (±0.2 m).
- **Slow walk = bent-knee crawl**: a 2.4 m walk spread over 8 s (0.3 m/s) plays the full stride cycle and reads as a deep-knee lunge (1:42); a 0.4 m shuffle at 25 s reads as a robotic step. Rule: either stand still and walk at 0.7+ m/s, never creep, and never script sub-0.5 m steps.
- Not measured: leg/furniture contact is still judged by stills; a limb-vs-furniture check does not exist yet (nav tests body centres only).

## Ep 52 v5 (user feedback on v4, 10 Dec 2026)
- A fireplace of grey cobble + orange brick looks artificial: use smooth painted plaster with rounded firebox, a trim ring, a few glossy colour tiles, chunky rounded mantel, low stylised fire; keep the cavity/flue marks identical so Santa's tracks still work. Put a firebox back lining 4-5 cm in front of wall panelling and make the breast deep enough (0.3 m) to hide a waiting character.
- "Simple but beautiful but colourful": cut decorations ~50% indoors and ~25% outdoors (garlands, extra wreaths, shelves, toy corner, piano, lamps); the room reads better with large colour fields and few bold props. Remove OBSTACLES with every removed prop.
- Bedrooms: 3.4 x 3.2 m rooms, each with its own palette (wallpaper + wainscot, curtains, big patterned rug, 5-8 well-made props), beds with rounded head/footboards, puffy quilts under the child's blanket (peaks 3 mm under bedTop), car bed/canopy/cot variants; count triangles per room (<= 60k).
- Cameras written for a seated Santa crop his head when he is still walking: re-check every shot after changing a character's timeline.

## Ep 50 v11 (user: bunched entrance, creeping/robotic walks, hidden people, bench legs, flying light, star)
- **ROOT CAUSE of 'missing hand', 'hand flies sideways', 'star beside her, not in her hands', 'crown hand-over flying' (v1-v10): `Actor.dir(x,y,z)` returns a UNIT vector.** Hall50 hand targets used `A.dir(0.2, -0.1, 0)` as a 20 cm offset; it was 1 m. Use `off(A, x, y, z)` = `dir(...)` times `hypot(x,y,z)`. Also the carry point was in holder-local units (scaled by body size) so the star hung 0.5 m in front of the face; carry points are now metres from the Hips bone. Rule: any 'hand/prop is off to the side' report -> check the helper's units before touching keys.
- **Creeping walks read as robotic / bent-knee / 'baby too fast'**: 31 route segments moved 0.5-2.5 m over 4-8 s (0.2-0.5 m/s), and others took 1.5 m/s. Routes now go through a normaliser (`PACE` per person, Bo 0.62 m/s): a creep waits, then walks at pace; a hurry leaves earlier. A person should be either still or walking, never gliding in a stride.
- **Entrances**: four people appearing together = a bunch. Different starting bearings (W, SW, NW, S), different arrival times (7.0, 9.2, 10.6, 12.0 s) and a far, wide camera. An empty meadow is not 'one group at one bush'.
- **A prop animated by a lerp between two far places flies**: the lantern lerped 8 m from Auntie's hand to the barn hook while she walked off. Set it down next to the fire instead.
- **Camera cache rotations (cam-solve.json) are tied to the facing at the time**: if a person's heading changes, drop the cached rotation for that shot (`v.cam = ...` explicit) or the solver shows their back.
- **Cameras**: checked each reported time on a still; fixes: Teddy in the barn opening not behind the jamb, Noor's window seen from above the pickets, hearth approach from the west so the legs are not behind stones, gate shots from the side where the post doesn't cover Noor, all four characters + Auntie in 31/32, Auntie visible in 38.
- **Bench**: Pia stood on the end leg post (shins inside the post). Stations on a bench must be 0.3 m in from the end posts; Teddy at the 1:15 harp shot stands where the camera sees his face.
- **Dance circle** radius 0.4 -> 0.9 m (2 bars = 4.2 s, so the loop is a jog of 1.35 m/s: a longer loop needs a longer time).
- Not solved: peaks of 1.5-1.7 m/s in the checker, limb-vs-furniture contact is still judged by stills.

## Ep 50 v12 (user: 'only a few of my feedbacks were corrected; compare frame by frame')
- **Verify against the RENDERED files, not the debug stills**: v11 was checked on engine stills with my own cameras; the delivered v11 video still showed Auntie's legs hidden behind the log at 56-57 s (the west camera put the hearth between her and the lens), Teddy still at the right edge at 1:15, the backs of three characters at 1:26-1:41 and the cat clipped by the window post at 14 s. Rule: after the render, cut the SAME timestamps from the previous and the new file, put them side by side and write one verdict per reported point before reporting.
- **'Fixed' needs the change to be visible in that frame**: moving a station by 0.2 m without changing the facing is no fix. Heading convention: dir = (sin h, cos h), h 0 = south = toward the lens; face the camera = point at it.
- **Windows with a cat and a child**: keep both inside the pane, on different sides of the mullion; a body half behind a frame bar reads as 'going through the window'.
- Camera for a kneeling person who walks around a fire: look from the side the ring is NOT on.

## Ep 52 v6 (user feedback on v5, 10 Dec 2026)
- Ornaments hand-placed on a tree must use the SAME surface function as the tier geometry or they float; a flat ShapeGeometry star vanishes edge-on (use crossed extruded stars); measure tree+star height against the BEAM underside (2.255 m), not the ceiling (the v5 star top was 2.44 m, through the 2.40 m ceiling).
- A closed chimney cap means nothing can emerge: make the roof chimney an open dark flue with a rim and put the character inside the stack footprint (zero vertices outside below the rim); a hidden climb needs a cut at a shot boundary plus a trapezoid ease (<= 0.8 m/s). Probe every Santa vertex against the plaster fronts (face visible through the chimney breast = vertices through the front plane).
- Footprints must be derived from the SAME planted-foot events as the feet (one print per real footfall, yaw = mid-stance heading + toe-out); the probe error went from "random spots" to 0.0 cm / <= 7 deg.
- A prop the hand enters (sack) needs the opening ring AND the body ellipsoid in the clearance probe, and the elbow pole decides whether the forearm enters from above; put the sack on a low box beside the stand.
- "Through the window" shots: cross bars can belong to the NEIGHBOURING window on the camera axis (Susy's west window); put the fill light on the camera side of the faces.
- Cuteness: every look change behind an opt-in spec key whose default equals the old value; move eyes, nose, mouth, cheeks and blush together; head ratio and eyeSize compound (~+20% absolute).
- Bed sequences cannot be seen in full from four cuts of ~2.4 s: speed them up (1.5x here), start the children earlier, or give the bedtime more screen time.

## Ep 52 v7 (user feedback on v6)
- Dark house: a per-shot `cine` preset applies hemi/sun/rim scene-wide, so "lights out, Santa in a pool of light" needs BOTH a dark preset (DARK_LR / DARK_BED, still readable, mean luminance 64-85, never crushed) and a stage-side near-white point light (intensity 3.5, range 3 m, no wider: 5 m flooded the room) that follows Santa; per-room glow materials let one bedroom switch off alone; in-shot changes use `lighting.keys`.
- Check the real gift timing in the code (GIFTS t0 values), not the shot titles: titles went stale. The best view of Santa placing a gift on the hearthstone is from inside the fireplace opening; the east pier makes cameras at x>=4.3 useless; indoor cameras that were already pulled back must bypass back() (`raw: true`).
- Pet gifts must sit by the animal that gets them and stay visible to the end (biscuits were 10 cm and floating, the cat had no gift); hold an item at chest height for ~1 s before setting it down.
- A kneeling Santa fills the frame: pet-shot cameras need fov 62-66 from the SW so the hat is not cut.

## Ep 52 final 4K review (user, 10 Dec 2026): Santa half hidden when coming out of the chimney
- What the user saw in the 4K: when Santa climbs out of the roof chimney (about 146-149.6 s, roof shot 'Out of the chimney onto the roof'), the lower half of his body is hidden behind the chimney top (the rim / roof block): he looks cut in half, standing "inside the floor". The user accepted it for this film ("you do not need to correct it anymore") but wants it written down.
- Cause (found by reading my own work): the climb was built as a real hollow flue with Santa inside the stack footprint below the rim (zero vertices outside, which was the check I measured, and the rim is a solid opaque wall). From the roof camera the front wall of the stack hides everything below the rim, so the viewer sees only the part above it; the step-out onto block A at 148.3-149.6 s is short, so for most of the shot his legs and belt are never visible. My checks measured penetration (vertices outside the stack) and the face being hidden in the chimney BREAST, not what the camera sees of the rising body.
- Rule: for a character emerging from an opening, judge the shot from the real camera: the body must be visibly 'standing on something' (feet or a belly-high sill) or visibly rising out of a gap wide enough to show the full torso; use a camera that sees INTO the opening from above/in front (or a lower rim, a wider/open-front chimney top with a visible step), and give the step-out onto the roof enough time (>= 1.5 s with the legs in frame). A hidden-flue climb that is 'clean' by vertex tests can still read as a half-body in the floor.
- Check to add to every emerge-from-hole shot: still frames every 0.25 s through the whole climb from the actual shot camera; ask 'can I see the waist and both legs by the end?' If not, change the geometry or camera, not only the timing.
- Related earlier lessons: the open flue and visible emergence (ep 52 v6); 'check every tree and close-up' and 'frames audited per shot' (ep 52 v4/v7); the face-hidden-in-chimney-breast probe (v6).

## Ep 54 My Little Home (new direction, 11 Dec 2026): Home54 stage, first full build
- **Every animated prop is reassigned every frame.** The engine pre-renders shots out of order, so a prop only moved "when something is happening" keeps the last pose from another shot: the TV remote (dark navy) stayed at Mommy's old hand position and read as a headband on her face in unrelated shots. Fix: `_props` always sets `ex.remote` and overrides it only inside its own time window. Check: hide the suspect prop and see the artefact vanish.
- **Cameras on the wrong side of a single-sided wall or inside a door leaf/frame, a TV or a counter fill the frame with one flat colour.** Measure by stills of the start, middle and end of every shot, then move the lens into the room (between the door leaves, above the sofa back).
- **Camera behind the north wall (dollhouse view) works for the sofa climb and the bed** because the walls are single-sided; use it only where the performers face north.
- **Faces to the lens decide the headings, not the other way round.** With the camera on the south side every performer's heading must be south/east/west with gaze to the object, never the north wall; I first rotated everyone toward their object and got 25 shots of the back of a head. `tools/checks/home54-check.mjs` measures head-forward vs direction to the lens per shot (18 of 48 shots still have short back-of-head moments: walking away, the fridge interior shot).
- **Walk and turn limits belong in the planner wrapper** (`slow()` in Home54.js): walks start earlier so no leg exceeds 0.58 m/s and a face key lasts at least |d|/60 deg/s; the shared Journey clamp (95 deg/s average) peaks at about 1.5x that with its smoothstep, so ask for 60.
- **Frame red/blue is dominated by object colour** (a coral sofa or a blue ceiling filling the frame gives 1.4 or 0.82 with white light). Neutralise cream walls, boards and the grade saturation first (1.52 to 1.40); judge the light itself from the rig, not only the frame.
- **Dry-run imports must roll back** (the transaction is rolled back when `DRY`), see the execution log of ep 54.

## Ep 54 v2 (user: "apply all the learnings which is there in the learning file", 11 Dec 2026)
- **Hand-made cameras fail the learnings; solve them.** v1 had 18 shots with a back of a head and 15+ with a head cut by the frame, although CAM-01 and the framing rule already existed. `projects/ep54-my-little-home-new/cam-solve.mjs` searches static cameras per shot (room grid and the door gap, 4 heights, 5 fovs) over the 0.1 s actor samples: both heads inside 0.82/0.92 of the frame, head-forward within 65 deg of the lens (singers weigh double), no solid between lens and head or chest, face 10-50% of the frame height, plus a penalty for repeating the shot before. Result: back-of-head shots 18 -> 9, cut heads 15+ -> 2 (0.1 s each), frame red/blue max 1.42 -> 1.35.
- **The solver must read the DESIGN cameras, not the database.** I first fed it the cameras already in the DB (the previous solution) and it "kept" them, then direction.mjs fell back to the old hand cameras: results went back to v1. direction.mjs now writes cams-orig.json and applies cams-solved.json.
- **Door frames and posts are solids for the lens**: a camera in the doorway looking at people beside the post shows a white pillar; put the posts and open leaves in the solver's box list. `check-camera-obstruction.js`, `check-framing.js`, `check-lipsync-scene.js` and `check-hand-body.js` only know glow/other stages (they return 0 checked or crash on `A.girl`); they pass an unknown stage silently, so read "nothing to report" as "not measured" and use `tools/checks/home54-check.mjs` (framing, faces to the lens, walks, collisions, lips, hands, light).
- A gate that only checks that the applied file has a line per rule does not prove the rule was applied: write the measurement and the number, or "not measured: why".

## Ep 54 v3 (user feedback on v2, 11 Dec 2026): what the user keeps correcting, in every episode
The user's v2 words: legs through floor/sofa/bed/table, bad walking, minimal house, artificial sofa sit, plain TV, robotic and unexpressive bodies, no fingers, bad cameras, people not looking at the fridge, cup flying, hands going backward, nothing rhythmic to the lyric. These are the SAME corrections as in other episodes; I had not applied them because the brief lists rules but I treated measuring as optional. Rules, each with how it was measured:
- **Fingers**: build the cast with the five-finger hand (`v2hands` in the cartoon spec, `v2_hand` in build_cartoon.py). A mitten hand is a defect. v1/v2 shipped mittens; checked by a close still of each hand (19.5 s) next to ep 52.
- **Furniture is built, not boxed**: legs, rolled arms, cushions, pillows, throw; TV with unit, shelves, bezel, speaker, buttons, antenna, figurine; bed with legs, headboard, quilt; fridge with handles, magnets, calendar, food. `Home54Detail.js`. A set of plain boxes reads as "minimal" and "not detailed" to the user. Fill every wall, window and surface (curtains, art, shelf, bunting, rugs, plants).
- **Body in furniture is measured in 3-D**, not only the root point: `Home54Solids.js` + `home54-check.mjs` "BODY IN FURNITURE" (joint depth in cm per solid; soft seats may take 6 cm). v2 had 18 parts inside furniture (legs in the mattress, feet in the sofa base, hips buried in the sofa). v3: 1 (Leo's toe, 6 cm, in the stool).
- **Sitting and climbing are staged**: a step stool in front of the sofa, feet on the stool top, hips lifted to the cushion top, then turn and sit; `seatReach` past the cushion front edge so the thighs lie on the seat, and the hips y relative to the cushion top (never a negative clamped term: `CUSHION-0.44` clamped to 0 buried the child).
- **A person who talks about an object faces it** (3/4 to the lens): fridge shots keep both actors turned toward the fridge, the solver tolerates 100 deg there; back-of-head is only for walking away.
- **A cup is gripped by both hands and the cup follows the hands**: lift hands to the mouth on each sip (`sipK`) and tilt the cup; never animate the cup on its own path.
- **Hug hands go around the other person's back/shoulders** in the other person's frame (`other.local(...)`), never behind the actor's own body.
- **Rhythm and emotion**: every singing line gets talking hands that lift and open on each word (alternating), a small bounce on the beat (tempo from `beats.json`, standing still only), nods on the words, head tilt and look-around that grow with the joy. Static hanging arms on a singer are "robotic".
- **Blanket on a lying body is a draped group** (top slab plus side and foot drapes), scaled in from the foot; not a flat box.
- The brief must be followed as a checklist at the BUILD stage, not read once: before building any shot run `home54-check.mjs` style measurements per shot, not after the full preview.

## Ep 54 v4 (user: "look into our previous Christmas works ... not even close to 10% of such quality", 11 Dec 2026)
Cause: v1-v3 were built from plain boxes and flat colours; the Christmas films (ep 50-52, Nick12) have 6000+ lines of set code against our 1000, grained textures on every surface, bespoke knit outfits and wide framing. BEFORE building a film, put a contact sheet of the best previous preview next to the first draft and close the gap, surface by surface.
- **Cast: use the V2 outfit path, not the plain builder.** `v2: {kind: <name>}` in the spec and an `outfit_<name>()` in `cast/v2outfit.py` give knit cell fabric (stitches, cable ribs, stripes), ribbed cuffs/hem/collar, button plackets, stitched pockets, felt hearts, denim with turn-ups and topstitch, laced sneakers with soles, hair locks and curls. Mommy and Leo were built without it: flat-colour cardigans. Template: `outfit_johnny` (ep 52).
- **Hair covers the back of the head**: the hair table's last rows must reach q -0.8 at the back (angle pi); with -0.6 the nape was bare skin in every back-of-head shot. Curls are ~170 small balls at P 1.035 and radius 0.16*hx (sparse balls at P 1.075 float).
- **Walls, floor, ceiling are textured**: wallpaper with a pattern, wainscot with beadboard, chair rail, baseboard and crown in one canvas tile (`Home54Detail2.js wallTile`), oak planks with staggered joints, knots and grain (`plankTex`), ceiling beams. Flat '#f7f2ea' walls read as an empty room.
- **Wide framing**: the face is 7-26% of the frame height (solver band), cameras may stand OUTSIDE the one-sided south wall (it is invisible from outside) to show the whole room with both characters; close-ups only on hero words. v3 had faces at 30-50% against bare walls.
- Furniture additions that read as "lived in": window seat with cushions and a plush, floor lamp with a glowing shade, big leafy plant, rainbow and clouds over the bed, pennant bunting, hanging planter, pendant lamps, wall clock.

## Ep 54 v5 (user: "follow what the Opus director said, with the learnings", 11 Dec 2026)
The Opus director compared v4 with the Christmas sheets and found causes in OUR code; each is now a rule:
- **A solver is only as good as its units**: `cam-solve.mjs` sized every head as 0.3 m (real: Mommy 0.57, Leo 0.42), so "26% max" was ~45-50%. Use per-actor head heights, face <= 17% of frame height (close-up whitelist 30%), camera >= 2.2 m away, fov 32-44, hips of both actors in frame, near solids (door leaves, coat rail) penalised when they enter the frame. Cameras may stand outside the single-sided walls; stay >= 0.6 m from real walls (window frames protrude).
- **Keep camera moves**: the solver wrote static cameras (45 of 48 shots static). Output `to` (6% push-in) and `look2` (pair at the end of the shot) and apply them in direction.mjs.
- **Walk limits are a property of the rig timing, not the target**: Journey.at eases in/out so peak speed = average / (1 - e); plan walks with `needFor(len)` so the PEAK is <= 0.58 m/s and extend the arrival time instead of clamping the start. Journey's own walk turn (110 deg/s, 1.3 s cap) peaks at 145 deg/s: turn STANDING (<= 55 deg/s average, peak 1.5x) before each walk (key at tangent-start) and after it (key at tangent-end), never stack turn keys, smooth polyline corners with extra waypoints. Sit-down / stand-up root moves count too: stretch them to 2 s.
- **Talking hands must travel 0.45*arm** (0.2 was invisible at preview size); a LISTENER's hands rise with the other one's words; brows lift on stressed words; resting smile 0.68.
- **Proportions**: adult headRatio 0.28 (36% made Mommy a giant toddler next to Leo at 0.46).
- Dark wood beams and grade contrast 1.1 fix the foggy pastel look; red/blue stayed 1.11-1.27.
- NOT done in v5 (director items 5 and half of 2): the staged lie (sit, lean on elbow, legs swing up) and recline sofa pose, and a key pose per lyric line with anticipation/settle.

## Ep 55 We Three Kings (12 Dec 2026)
- On animal faces check a front still: nostrils, smile and a ring noseband read as a second face that hides the eyes; deer-style catchlights poke through closed lids.
- An instanced blade built 1 m long with a bend must scale the bend (z) with the length (y); scaling y alone turned 10 cm straw into 45 cm spikes.
- A headless esbuild + node run of a one-stage film with the real GLBs finds gaze spins, walker crossings and out-of-frame givers before any GPU job. Cross-fade gaze as yaw and pitch, not as a quaternion between near-opposite directions.

## Ep 55 v7: a more colourful world (12 Dec 2026)
User on v6: "Perfect.. can you now make the world more colourful". The ivory sand, grey wood, stone and pale plaster read as washed out. Fix (opt-in `kings1World: 'colour'`, `buildKings1({ colour })`): golden sand, purple mountains, saturated sky keys, green plants, turquoise water, warm wood and straw, pastel houses with bright doors, flowers in seven colours. Colour comes from the surfaces; lights stay white (frame R/B 0.99).

## Ep 56 v6: shelter, trees, devotional set (user, 2026-12-13)
- A sleeping baby is never shown in open sun: give the place a period-fitting shelter (cloth tent on posts), soft bedding (fleece, linen pillow, woven cloth), lamps and a soft halo.
- Distant trees are not one repeated shape: mostly round many-coloured crowns, a few pines.
- A roof or garland hides heads and fills the lens from high or back-side cameras: keep such cameras below the back edge (`v6/direction6.mjs`) and run the hidden-head check after adding any structure.
- A garland strung behind the family crossed the cradle in views from the other side: check every camera side before adding set pieces between posts.

## Ep 55 carried back from ep 56 (13 Dec 2026)
- Ep 55 v7 "more colourful" held up as the base for ep 56, but ep 56 still needed two more rounds: repeated cone trees read as plain, and a baby in the open read as unprotected. Plan both from the start: varied coloured trees, and shelter, bedding and lamps around a nativity baby.

## Ep 57 v1: group scenes and Christmas set (13 Dec 2026)
- The plan's marks for 8 people in a glade read as a clump from the camera (adults hid the children). Mark a group as an open arc to the lens, children in front, adults behind, and check it from the shot camera before keying the acting.
- A large animal standing near the hero fills the foreground: keep it back and walk it in only for its action.
- In this three.js version ConeGeometry with more than one height segment and zero top radius leaves holes: use CylinderGeometry with a tiny top radius.

## Ep 57 v2: the named star, walking, hand-over framing (user feedback on v1, 14 Dec 2026)
- "Stars shining above" was framed under the canopy. A low angle past the raised cookie still showed no star against houses. Fix: a sky shot from outside the pavilion with a large star over the rooftops.
- Single-file walks hide the second and third faces: walk in pairs side by side, camera in front.
- A cut made while the walkers jump to a new place reads as a bad transition: cut where the new formation starts, on the bar.
- An unused prop left on the table (the basket) blocked faces in seven shots: remove or park props the action no longer uses.

## Ep 58 v1: a night stable (Away in a Manger, 16 Dec 2026)
- **Straw is orange in white light.** Straw `#DCD3B8` already has red/blue 1.67, so a stable interior filled with straw, thatch and sandstone gave frame red/blue 1.38 median and 15 of 48 frames at 1.5+ (worst 2.12) although every light was near white. Fix: pure white key, lantern reach cut from 3.8 to 2.4 m, straw `#C8B688`-ish, greyer thatch, paler stone, interior saturation 1.10 to 1.02: median 1.23, 1 frame at 1.5. A first pass to `#D9D6C4` went grey and cold; stop partway. Future: choose pale, low-saturation straw and thatch when building the set, and measure red/blue on interior frames before the first draft.
- **Over-the-shoulder cameras show the back of a head.** When two adults face different ways (here Joseph south, Mary north-east) no lens sees both faces. Choose the lens for the singer's face and frame the other out or let him walk away from it. Future: put the non-singer's facing into the plan before the camera plan.
- **The Star of Bethlehem is the one big star** on the star words, with the beam over the stable: lens low, open sky, nothing over it (shots 8, 15, 18, 22, 31, 38, 51, 59, 63).

## Ep 60 v1: a spring rose garden (Ringa Ringa Little Roses, 17 Dec 2026)
- **A lens placed from marks can land in a bush or behind a person.** First draft: Bea's yellow jumpsuit filled the lens in 4 shots; shot 11 sat behind the pair (backs, no faces); the repaired shot 11 then had the lens inside a rose bush (white blooms across the frame). Future: after placing a lens, render 3 stills of every shot from the draft and look before the second draft; put the lens on the side of the pair opposite the third person.
- **A 130 s ring film needs a readable beat shot.** The jump, spins, squat and sit were small at 4-5 m: place beat lenses 2.6-3.3 m out at fov 34 so the children are 45-50 % of the frame height and feet and raised arms are in frame.
- **A top shot of a ring is tiny.** At 3.6 m and fov 36 the ring was 3.5 % of the frame. Rise from y 3.6 to 5.2 with fov 36 to 34 for a 20-35 % ring, and watch a butterfly passing near the lens at the start.
- **The shot label line.** The studio draws a "shot N: ..." line at the top of every preview frame (checked on ep 58's delivered preview-v1 too, so it is the preview's review overlay, same for every film); lyric captions are at the bottom.

## Ep 61 v2 pass (17 Dec 2026)
Validation stream: what to declare in the film data so the new V1 validation (`tools/checks/v1-validation/README.md`) can check a scene.
- **Declare intent, or it cannot be checked.** Look targets (who looks at what, when), touches (rim, baby, stroke, tuck), held objects and singers are what gaze, contact, attachment and lip-sync are measured against. -> Fix: every new stage exposes them per frame (as Manger61 does: lookOf, used[side], giftT.state, the singer map) and gets a V1 validation adapter.
- **New films (episode >= 62) must pass the V1 validation**, declared like humanMotion (`"v1Validation": true` in v1-validation.json / motion-qa.json / a shot setting; opt-out only with a reason). Older films are advisory; a film a validation adapter can pose needs a current report before a delivered preview.
- **Animals need a breath channel, per-paw ground contact and occasional reactions in the stage data** so they can be measured (user item 6: "realistic ground contact, breathing, head movement and occasional subtle reactions"). v1: no measurable dog breathing, the kitten's head turned 135 deg from its body for most of the film. A check reads only the channels the adapter samples: the first sampler read only chest pitch and swaddle scale, so it missed the pets' ribcage widening and the v2 baby's vertex breathing and reported them as absent, so a new breathing method needs a sampler line too.
- **Validate the "before" too.** `v1-validation.mjs <ep> --stage-root <tree> --shots <shots.json> --out <dir>` poses a backup of the stage code (junction node_modules, storage/media, the motion library) so a correction pass has measured before and after numbers.

## Ep 61 draft-11 (17 Dec 2026)
Flora stream (user: "the trees and the bushes ... should be detailed ... maybe a different set of trees").
- **Lumpy balls on one cylinder read as toy trees.** A tree reads as real from three things: a branched, tapering bark skeleton (trunk -> limbs -> branches -> twigs, root flares into the ground), a crown of many small alpha-cut leaf cards (thousands, instanced, one draw call per species) with the species' leaf shape drawn on canvas, and value variation (lighter sunlit top, darker underside/inside). -> Fix: `Manger61Flora.js` buildTrees (v2b-flora): grow() skeleton + clumpGeo() cards + leafCardTex()/barkTex() in Manger61Tex.js; bend card normals outward from the clump centre and do not flip them on back faces, or half the cards go dark.
- **A new crown must be fitted to the old silhouette before it ships.** The first grown crowns were up to 1.6 m taller and 0.6 m wider than draft-10, and leaves hung to 0.8 m in the yard (walkers' heads), which would have moved the doves' roof, the Star sky and framed shots. -> Fix: measure draft-10 reach/top/lowest-crown per tree in node (flora-measure.mjs) and fit each new tree inside them (scale + crown floor), keep the obstacle table byte-identical, give new random placements their own seed so grass/flowers/reeds keep their places.
- **Leaf motion must run on song time**, never wall-clock: a shared uTime uniform set from S.update(t) (frame-exact renders, repeatable strips).

## Ep 64 v1 (Twinkle Twinkle, 18 Dec 2026)
- **Read the singer from words.json, not the pitch tracker.** A toddler's first word in each line has low whisper confidence; pitch at the tracker ceiling in no-word sections is the instrument, not the child. Pass A/B/C conclusions must cite word-aligned times.
- **Weeping willow / drooping crowns: keep them 3+ m from every lens line.** Their hanging strands sit at lens height and wiped out six Act-3 shots until the trees were moved east. A still per shot on the FIRST build catches this (CAM-01).
- **Face + sky in one frame for a child singer:** put the star/moon behind the singer, use look-backs; a toddler must not walk alone to water or an open gate at night.
- **Flush beds:** a toddler's 0.21 m leg makes even a 0.12 m bed a climb; build beds and nests flush.
- **Do not fix clipping by lifting a seated character** (ep 64 Granny's pelvis +0.19 m made her read standing for 150 s); move bench/seat geometry or marks, then look at a still of the sitter.

## Ep 64 v2 (Twinkle Twinkle night town, 18 Dec 2026)
- A night film needs a dark navy dome, screen-space star Points scaled by render height, and practical lamp/lantern lights; a "day" preset with a blue sky reads as day. Colour comes from house and lantern surfaces, never from coloured key lights.
- Gate dark connected masses (luma < 28 over more than 3% of a still) on every shot; a dark willow mass was v1's "black shatter".
- When copying a stage for a rework, delete the old contact/touch rows: v1 lap-rest rows averaged with the new pole job and pulled Granny's arm into a T-pose.

## Ep 62 draft 5 (18 Dec 2026): camera for a handover
- Ice-cream handover was filmed from behind the children (lens north of them, fence posts in front), so the cones were not visible. Rule: for any give / hand-over / serve action put the lens at the SIDE or FRONT of the giver at street level, beside the action (here east, 3.4 m away, fov 32), so the object and both faces are seen; never behind the receivers.

## Ep 63 draft-3 feedback (18 Dec 2026): camera near props
- A camera within 1 m of a prop (the hat-stand beam) puts the prop over the face: keep lenses >= 1.5 m from props the actor leans on, or cut earlier. When a route changes, re-dump positions and retune every lens that watched it.

## Ep 64 draft-3 feedback (18 Dec 2026): world look, sky lyrics, entrances (user; register v4/USER-FEEDBACK-draft3.md)
- **World looks artificial -> reuse the liked episode's world.** Sphere-blob trees, candy-saturated box houses with a flat emissive lift, one-colour lawn planes ("marble tile" grass) and sphere-blob flowers all read as fake. Fix: take trees (hero bark+leaf clumps, far trees), instanced grass blades, flower heads (daisy, clover, cornflower, buttercup, lilac) and textured plaster/tile/chimney houses from ep 63 draft 3 (`Sheep63Flora.js`, `Sheep63Set.js`, read-only, copied into new files). A night film keeps the same assets: night comes from light, not neon surfaces. Check close stills beside the reference video.
- **A song about the sky must show the sky.** On any lyric naming star, moon, cloud, night, light, sky or sparkle: the object is fully in frame on its word, the singer LOOKS at it (gaze within 10 deg), his face stays readable (head yaw <= 115 deg on sung words; pair an over-shoulder shot with a face shot with matched eyeline). Cameras at eye height or lower, never 2.5-9 m looking down at a lane. Count sky-in-frame shots before delivery.
- **Characters never pop in or out.** Draft 3 switched Ama/Pip visible by time windows mid-shot. Every side character needs a shown entrance and exit (door swing + lit hall, lane edge) and may change visibility only while hidden; otherwise remove them. Check stills 0.2 s either side of each switch.
- **A passage with nothing to do still moves.** Standing figures in a path shot: replace with a tracking walk under the sky with a small event (shooting star, point).
- **A flag must do what its name says.** `HOLD_ON=false` still held hands (inverted); test on/off flags with a frame.

## Ep 64 camera angles for toddlers (user, 19 Dec 2026)
- Videos are for babies and toddlers: cameras stay at least ~2.8 m from the subjects (no face filling the frame, no cheek close-ups), look no more than ~22 degrees up, fov 44-60, faces or clear profiles visible, slow moves. Pulling a lens back mechanically can put it inside a wall, planter or blossom (ep 64 shots 5, 7, 31, 39, 43): view one still per changed shot and reuse a framing already seen to be clean. Granny directly between the lens and Teo hides him: move the lens to the side.
- Ep 63 v2: a camera re-frame must be checked in a real render of that shot before it is stored as done: four hand-placed cameras (shots 6, 39, 40, 46) rendered as an empty pastel field with no stage and were reverted. After any camera edit compare the final `from` with the OBSTACLES boxes (props <= 1 m ahead or across the sight line to the face need a reframe; stay >= 0.8 m from rail boxes, off the near side of poles); for a beam in the foreground pull the camera back and up so it is a thin bar.


## Ep 62 v2 camera (user, 19 Dec 2026)
Shot 9 lens sat inside a 1.5 m corn shock. Cause: direction.mjs blocked() treated every low:true prop as see-through (corn shocks, scarecrow, bales, pig hut, cart, reeds), ignored the hill surface and animal bodies, and allowed lenses inside solids. Rule: count anything taller than 0.7 m as solid, add hill height and animal boxes, keep the lens 0.6 m from walls. Kids and animals both get straight or 3/4-front angles (faces visible); rear views only when the lyric needs them. Fix applied as LENS3 in direction.mjs (28 shots).

Ep 62 v3: shots 45 / 46 (kids at the stall) had a lens 1.5 m from the kids' eyes; a wide street-side lens 3-4 m away shows the handover.

## Ep 64 preview-v3 feedback (user, 19 Dec 2026)
- On a line about an object (the bunny), the singer must look at it: head AND eyes, and the look table must hold the object's real position for the whole line.
- A character that appears and leaves (Ama at her door) must be visible for the whole door-open interval; walk out and back inside it, turn the flag off only behind a closed door.
- A seated scene longer than ~30 s needs a close-up cut about every 6 s (face, hands, bunny) so it never feels like one camera.
- A bunny bed must be a real basket/burrow with a rim; the bunny's belly sits below the rim.
- A prop between lens and face (the tin cup) is removed or moved for close-ups.
- Ep 63 v3: count shots need one stand object per counted word (red, 2 blue, 3 yellow = 6 hooks ~27 cm apart, alternating heights): a hat that is worn elsewhere cannot also be the one on the stand. In the direction table a {walk: T} mark is the START time of a walk; use `by` for arrival.

Ep 62 v4: sunflowers on the garden row blocked the lens in the shots near the puppy (shots 35-38). Rule: move the object, not only the camera: five sunflowers moved along the north and east rows, the three puppy cameras sit on the street side to the west.

## Ep 64 v4 feedback: every character takes part (user, 19 Dec 2026)
- User liked v4 ("a great job"), then asked: every character takes part in the whole rhyme. A supporting adult must not be only a prop for the child: give the elders their own moment (Granny and Grandpa hold hands, look at each other) and let them react to the lyrics (look where the child looks, look at the child's joy, nod).
- The child leads the walk in front; the couple follow, hand in hand. Reactions are head/eye turns and nods only (adults stay simple).

## Ep 64 v5 feedback: camera variety, sky coverage, supporting cast (user, 19 Dec 2026)
- Never stay on one camera position across several shots: a visibly different angle every shot, or at least every second shot. Ten different places in the first ten shots.
- A song about the sky needs cut-away shots OF the sky: close-ups/POVs for the star, the moon, the clouds, the shooting star, the wish star, not only the singer looking up.
- A line that refers to "the sight" ("what a lovely sight to see") needs a shot that shows that sight (reverse POV or a wide of the lit lane and sky), not the faces.
- Every supporting character (Ama, elders) must have planned shots and a job in the lyric: look at the child or the sky, wave, nod. Appearing and leaving without a job is not allowed.
- Do not frame only the faces of the group: mix profile, over-the-shoulder, low, wide and POV.
- Remove unexplained floor objects (the pastel bolster pile): a prop on the floor must be clearly something or be removed.
- World props: 80% density is the user's preference for this film (trees, bushes, flowers).

Ep 62 v5: teaching films show a round animal picture with its name, top right, during that animal verse (Farm62.js BADGES, render_badges.py + make_badges.py). A gate must be open before anything walks through it.
- Ep 63 v5 (user): counting/colour lyrics teach children: show a corner badge with the number in the OBJECT'S colour and a "ONE · RED" label while the word is sung (look.number_cues + HAT_COLORS63 in captions.js; server cues stay [t0,t1,n]); keep the label inside the frame. The preview tool (tools/render/preview.mjs) now draws the badge too; before v5 previews never showed it. No 0.35 m camera on a staged shot.

Ep 62 v6: name badges use CC0 / public-domain photos (storage/media/episode-62-cast/badge/CREDITS.txt, chars/make_photo_badges.py) and are drawn after the lens blur (glow.hud) so they stay sharp.

Ep 62 v6: E-I-E-I-O in capitals across the top, colourful blink, the sung letter larger, whenever the line is sung (Farm62.js EIEIO, user 19 Dec 2026).

## Ep 62: water wakes
Longer continuous swimming made the wake planes fan into thin white lines. Keep wakes small (mother duck only) and check water effects on 4K-size frames after any speed change.

## Ep 65 camera solving, 20 Dec 2026

- Star sightlines must be tested against the real roof and tree meshes, not the crest line.
- A stage adds its actors inside the set group, so a camera ray test must skip actor, baby and animal meshes or every head reads as blocked. Re-posing the stage per camera candidate made the solver take over 9 minutes; pose once per sample and ray-test only the best candidates.

## Ep 65 v1 feedback, 20 Dec 2026

What went wrong (user): the donkey stood between lens and family in many shots; 0:00 to 1:27 was three people in one spot singing; characters did not look to the camera; the puppy did nothing; shots 41-42 and 64 were from behind; the cave bed looked artificial and hay was in blocks.
Why our checks passed: the camera solver ray-tested only the set and skipped every skinned and animal mesh, the facing score covered only the singer, and no check asked whether a shot shows any action.
What the user liked: shots 24-25 (walking, doing something, a wide composed frame).
Fix: animals and people are occluders; every shot has a visible action; natural loose hay and soft haze; a designed cradle.

## Ep 66: the ground that was never drawn (20 Dec 2026)

Preview v1 looked like blue water with grass in it. Cause: the terrain grid was wound face-down and drawn front-side only, so it was invisible and the sky showed through. 42/42 rules, setcheck and check-all all passed. Measure: cast a ray straight down at several open points and require a hit on the terrain mesh with its normal pointing up. Run it on every new set before the first draft.

## Ep 65 v2 plan stations vs lenses and paths, 20 Dec 2026

Before building, check every planned animal station, tree and bench in node against every planned lens, walking lane and standing mark: several PLAN marks sat on a lens, on a face line, on a path or out of reach. For a kept shot, keep its walkers on the old path in the old distance coordinate so planted feet stay identical after a changed lead-in.

## Ep 65 v2 staging before cameras, 20 Dec 2026

Run the camera solver against the staging before the performance is frozen: with the v2 staging it passed 3 of 69 shots, because faces turned away, heads 0.4 m apart or one person behind another cannot be fixed by any lens. Performance checks (gaps, soles, lean) do not see this; facing and sight lines belong in the stage check.

## Ep 66 rework framing (20 Dec 2026)

Fixed lenses at fov 44-50 left people small against empty floor and wall. A short tool that aims and zooms from the named subjects' head positions (projects/ep66-silent-night/frame.mjs) gave real close-ups in one pass.

## Ep 66 v3: night, colour, angels, cave (user, 20 Dec 2026)

User: it must look like night, with 10-15% more colour; angels need an introduction from a beautiful other world and colours besides white; a cave must look like natural rock with farm hay; lullaby mood. v2 mean luma 0.47 read as day; v3 0.31.

## Ep 65 v2 feedback: cut away to what the lyric says (user, 20 Dec 2026)

The walking opening was liked but stayed on the same three people. Rule: films are edited like cinema, not as one followed timeline. In the opening especially, about every 3rd or 4th shot cuts to the other thread (here mother, father and baby), and a lyric that names something (a birth, a child, a star, angels) shows that thing. Plan this in the shot list from v1. Check: no run of more than 3 shots on the same people in the first 100 s; every named thing on screen on its words.

Cutaways to a second place need that place lit and alive at those times (ep 65 v3: cradle fill was 0, baby face-up and no rocking before 118 s).

## Ep 65 v3 build: making a second story thread cuttable, 20 Dec 2026

- A thread that will be cut to must be alive from 0 s. In v2 the cradle light ramped from 118 s, rocking from 100 s, Mary's rim hand from 100 s and the baby rolled to the lens side from 123 s, so an early cutaway would have shown a dark still corner. Measured in v3: rim palm gap 0.30 cm worst, baby face 7-9 of 9 points clear in every cutaway.
- Lane actions the song thread did during a cutaway slot are unseen: move them into the next lane shot (wave, yawns, share looks).
- Check planned cutaway slots against the real shot table and every lens: 6 of 9 planned lenses needed a small change (rim over the face, a parent cut by the edge), and the walk-in shots after 239.56 had no clean lens in their new slot.

## Ep 65 v3 feedback: no long stretch of one all-in-frame camera (user, 20 Dec 2026)
- Problem: the last 50 s (256-297 s) were 7 wide/group shots of 3-7 s each, all the same everyone-in-frame view while they sing; the user said kids get bored and asked for close-ups of the kings and the baby slowly falling asleep, ending on the sleeping baby.
- Rule: a wide/group shot of the whole cast holds at most about 3.5 s; between wides cut to a king close-up or a baby cutaway (the baby gets drowsier each time: lids heavy, longer blinks). Measure: list shot lengths per family; no two wides in a row and no wide over 3.6 s outside the opening and ending.
- How: v4/direction.mjs retimed six wides and added six cutaways (solver rules as before); the baby's drowsiness starts at 262 s (opt-in setting.holy65v4). When children stand near the lens, use a tight baby lens or a Mary/Joseph two-shot.

## Ep 66 4K: staging the angel so children follow her (20 Dec 2026)
A lead angel who only walks is easy to lose among nine characters. Float her (wings open) for the song moments, keep her on the lens side of the crowd on a slow arc round the cradle, never between the lens and the baby, and walk her the rest of the film. Check both: baby visibility (all bodies as blockers) and her own presence in frame.

## Ep 68 v2 (user feedback on preview v1, 21 Dec 2026)
- Opening 10 s: character interaction (star, bunny), readable reactions, a sparkle payoff; the board lights are the second payoff.
- Star chart: children stand 3/4 to the lens, presser at arm reach of the square (toddler arm 0.24 m: board centre at 0.64 m, not 0.92), the others in a row going away from the lens, never on the sightline to filled squares; vary camera side, distance, and the press action (tiptoe, hop, squat) so repeats differ.
- Dining: measure the cast first (Teo hips 0.23 m, knee 0.11 m): seat top 0.15, table top 0.32, plates and cups at the near table edge; a 0.26 m seat sank the hips to 0.05 m. Apples start on a plate (not 1 m away), go to the mouth on the bite words, back to the plate.
- Foreground flowers on the action lawn are capped at 0.17 m so they never cover feet or hands.

## Ep 68 v3 (user: "a small box of house", unreadable board, bathroom reach)
- A home reads as a home only with rooms, not one box: bedroom, bathroom, kitchen/dining, living room with fireplace, porch, then brick compound wall, picket fence with gate, path, flower and vegetable beds, tree, swing. Build them as grouped boxes/cylinders from one Layout file; the south side stays open (dollhouse) and a per-shot hide list removes a wall that blocks the lens.
- A star board or chart the story reads from faces the lens, carries day names, icons, tasks and star slots on one canvas texture, and each sung day word gets its own close-up cut on the board (seven in this film). Sunrise and sunset get their own light presets when days are named (Mon-Thu).
- A "mirror" shot is a see-through point of view (hideBox removes walls/decor between lens and children), not a reflection; say so in the report.
- Fences and walls: add a canvas draw-path check (dbg8: fake 2D context that throws on unknown methods) because the node stage has no canvas and texture code otherwise never runs before the render.

## Ep 67 v3 framing (21 Dec 2026, the user's external review of preview v2)
- Auto-framing by a bounding box with a pad factor (v2) gave inconsistent results: crops of faces, too much grass and sky, children too small in the wide shots. Frame by target instead: close-up = whole head with forehead and chin; medium = character 65-80% of the frame height; group = children 55-75%; every shot keeps 5-10% margins. Compute the real height share from the projected points and adjust the distance until it lands in the band; stars or props that must be in the frame can lower the share, say so in the report.
- Foreground decoration is placed AFTER the cameras: project every lamp pole, gate post, trunk and basket handle through each shot's start and end camera and move any object whose screen position lies within about 10% of the frame width of a face, hand or star. A latch post standing in front of the gate handle (z in front of the hand) hid Ama's hand; front-row lanterns stood in front of the children: delete or move to the back row.
- A yellow star in front of yellow sunflowers vanishes: shoot it from slightly below so its background is the dark sky, and give each star a halo in its own colour (separation from the scenery, not only brightness).
- Counted stars need an individual response on each number: glow up, 15-20% scale pulse, small tip, settle to a soft glow, one star per word time (not one block of events).
- A sunrise that is only a colour mix is not read as a sunrise: the sun disc must clear the horizon line of the dome at the planned time (181.25 s) and the horizon needs an orange band before it; keep the disc at least 4 degrees above the horizon in the shot that names it.
- Held objects follow the hand, not a fixed anchor: during a carry set the object position from the palm joint(s) holding it and blend to the rest point only at put-down; two-hand hand-offs average the two palms.
- The last shot is a hold, not a pullback: kids together, stars as an arc just above the heads, sunrise village, flowers in both lower corners placed from the final camera, nothing between lens and faces, the callback blink (Red, Teo) inside the hold.

## Ep 67 v4 camera visibility (21 Dec 2026, user review of preview v3): the check must see ALL decor
- Root cause: the v3 obstruction check projected only a hand-listed set (lamps, gate posts, trunks) and framed by bounding boxes; the dense decorative layers (instanced tulips and daisies, grass, hedges, sunflowers, reeds, willow, planter flowers, gazebo rail) were never tested, so they covered faces, hands and stars in about a dozen shots, and the countdown shot showed pergola, trees and flowers behind the stars.
- Rule of work: every decorative object is REGISTERED when it is built (position, radius). Per shot, once (five camera samples), project every registered item against the subjects (head, chest, waist/hands, active stars, held toys) and hide the items that overlap a subject or sit in the foreground (< 1.1 m from the lens); the set is fixed for the whole shot, so nothing pops. A pure module (Stars67RVis.js) plus a report script (vis-report.mjs) give the deterministic check: hidden count per shot.
- A counting/sky shot is sky-only: hide ALL scenery (terrain, trees, flowers, structures) and keep dome, stars, moon.
- Subjects turned away from the lens (a "pt" facing key toward a flower) give back-of-head shots: set the facing to 3/4 toward the lens for close-ups; a star placed at hand height beside a face overlaps it: put it 0.5 m to the side and above the head.
- Overlapping children in a close shot come from lane spacing: keep >= 0.45 m of x between faces in a frontal shot.

## Ep 67 v5 (21 Dec 2026): a crowded set competes with the performers; assets must read as real objects
- Density: V4 hid items per shot but the set itself was still crowded (flowers in the foreground, round hedges, many lamps, tall sunflowers). Thin the SET first (about 20% fewer decor items overall, 60-75% fewer foreground flowers, clusters instead of rows, hedges as 2-3 irregular smaller blobs, lamps every second position, sunflowers behind the children and fewer), then hide what still overlaps a subject. Count registered decor before and after (ep 67: 1768 -> 1203).
- Primitive flowers read as sticks with balls: bend the stem (vertex shear), add leaves, give tulips a lathe cup, sunflowers a seed disc and two petal rings with random head tilt and curved multi-segment stems.
- A toy that is two boxes and a cone does not read as a toy: build a house (rounded base, door, two windows, extruded pink roof with trim and chimney), keep the basket low with a side handle, and make it the only toy of the scene.
- Held objects must also clear the body: push the object centre out horizontally to torso radius + toy half size every frame (continuous); camera changes cannot fix a roof inside a torso.
- Stars are screen-space citizens: move any star whose disc overlaps a head disc away on the screen by the overlap only (continuous, up-biased); a countdown with outer stars needs the radius at the largest pulse inside 5-8% margins.
- Counting pulses must end before the next event (no abrupt multiplier cut) and follow the user's onset times, not the aligner's, when the aligner has two words 0.08 s apart.
- A shared client folder may fail to build because another session is mid-edit: build a private copy of client/src (node_modules junction, the other stage's import removed in the copy only) instead of waiting or touching their files.

## Ep 67 v6 (21 Dec 2026): shared geometry first, then cameras
- Blinking blanket: root cause = the blanket sheet and the path ribbon were both exactly 0.012 above the terrain (coincident surfaces, z-fighting that changes with the camera). Never put two surfaces at the same height: one opaque sheet 3.5 cm above the path (polygon offset as a safety), fixed UVs, stitched edge painted in the texture, stones removed under it, and the floor function (knees, feet, toys) includes the sheet height.
- Broken bridge: root cause = the floor function carried a bump of the bridge height, so the TERRAIN rose under the deck (planks z-fought with soil) and the rails were registered as per-shot hideable decor (rails/posts vanished). Keep terrain, deck and blanket as separate functions; the terrain gets a channel under the span; structural parts are never in the hide list; build planks, beams, uprights and rails from ONE deck function so every joint is shared.
- A hand-off must have exactly one owner per frame: blend the object's position between the two palms only while BOTH hand jobs are active (the giver's job must outlast the blend), then trace every frame (max one-frame jump 0.345 -> 0.035 m).
- Arms "swept behind": a hand goal that is not in front of the body's facing is reached through the back. Face the person toward the target first (or choose goals in the facing frame); trace the hand/elbow dot facing for the shot (0 frames behind after the fix).
- Learning labels as cues: the server keeps look.number_cues as [t0, t1, n] only; add the label table client-side keyed by title (n = table entry) and decide the corner (top-right / top-left) per cue by projecting faces, hands and stars into both corner boxes (label-check.mjs).

## Ep 67 v7 (22 Dec 2026): one wrong line order hid nothing
- **Shot 57 yellow shape and pink strip:** cause measured with a 24x14 ray grid from the shot camera (`projects/ep67-five-little-stars/probe-v7.mjs`): 185 cells hit one white vertex-coloured sphere (a hedge blob) 0.25 m from the lens, although the per-shot hide list contained it. `applyVis` hid the listed items and THEN ran `for (o of scenery) o.visible = !skyOnly`, which made every hidden direct child of the set visible again. Rule: apply the blanket switch first, the per-shot hide list last; and a hidden instance gets a full zero matrix (zeroing only the diagonal leaves a rotated instance as a long sliver).
- **Ray grid over the shot, any object, not only registered decor** (`probe-v7b.mjs`): lists what is nearer than 2.5-2.8 m. A shot where the camera sits low among flowers (62) gets `near: 2.8` in the hide pass and a higher camera.
- **Backward arms between hand jobs:** when one job fades out while the next fades in, both weights are low together and the arm drops to the clip pose (behind the body when kneeling). Overlap the jobs so the next is in before the last is out, and give kneeling children a lap-rest default job. Measured: Teo hand/elbow behind the hips 27 -> 0 of 65 frames in shot 54.
- **Star off faces after the gaze:** the push ran before the heads turned, so it used the old head position (red star -0.27 face radii over Teo at 196 s). Run it after gaze, twice, with the halo core (0.75 x scale): worst gap +0.43 face radii at the four user times.
- **A carried piece stays in the frame it is shown in:** lift only just over what it goes onto (roof 0.36 m over the base, was 0.62).

## Ep 67 director playbook (22 Dec 2026): what the Creative Director plans so v1 passes (ep 67 needed 7 versions)
Read at the PLAN stage for every counting, colour or learning song with a toy, a bridge or a walk. Write each item into PLAN.md as a line the builder can check.
1. **Ground features are separate height functions at least 3 cm apart** (terrain, path, blanket, bridge deck). Two surfaces at the same height flicker; a deck that raises the terrain under it breaks the bridge. Plan: stream channel under the span, landings flush, rails and posts never in the hide list.
2. **Scenery budget, foreground first.** About 80% of the usual decor, foreground flowers and hedges cut by 70-80%, small natural clusters, no oversized sunflowers, a clear lane for the performers, softer scenery colour but vibrant subjects. Plan the clear lane before the set.
3. **Learning pattern per verse, the same every verse:** introduce the star or object, discover (child notices and reacts), demonstrate, others imitate with small timing offsets, repeat as the lyric repeats, the star rewards (glow, bounce, blink), transition. One gesture per learning item (clap, wave, smile, thank, share) and no unrelated gestures for variety.
4. **Counting:** every counted star pulses on the sung word's start time (take times from the user's label file when given, not from the aligner), 0.45 s, finished before the cut; the countdown shots are their own sky-only composition (no scenery, no wood, no flowers). Corner labels (numeral plus word, colour swatch plus name), about 15% larger for phones, placed per cue in the clear corner, away from stars, faces and lyrics.
5. **Cameras for learning actions:** medium or medium-close, full face and both hands in frame, stable during the action; no aerial pullbacks or distant landscapes during lyrics; never behind a head; a bridge shot is raised or offset so rails sit low; the final shot is static, all three faces clear, the star arc above them, flowers framing the lower corners, nothing between lens and faces, one callback blink.
6. **Stars never cross faces:** plan star positions beside or above the child with a margin of face radius + star radius + halo (about 1.25 x the star body); the stage pushes stars off faces after the head turns, so plan the gaze too.
7. **Hand-offs are written as a chain:** look, reach, contact, grip, lift, transfer, release, react, with who gives and who takes; the piece is lifted only as high as it must go and stays in the frame it is shown in; kneeling children rest hands on their laps between gestures (no arm may fall behind the body); one child faces the object, then the audience for the reaction.
8. **Toys read as toys:** a rounded base, door, windows, thick roof, ridge and chimney, a woven basket; never bare boxes. Plan the toy's size against the children's hands before the build.

## Ep 69 director playbook (22 Dec 2026): what the Fable Creative Director plans so v1 passes (ep 69 needed v1 -> v4; the user called v4 "Perfect")
- Permanent learnings EP69-L01..L15 (user, 22 Dec 2026), one home each: story.md "Ep 69 permanent learnings" (L01 objects visible, L03 full demonstrations, L11 sequenced stations, L12 learning pictures, L13 payoff), scenes.md below (L05 camera first, L06 natural world, L07 hero assets), movement.md (L02 lips and palm targets, L04 performance areas, L08 object owner, L09 furniture from the cast, L10 sleeping), export.md (L14), Motion Lab backlog MOTION-NEEDS.md (L15).
Read at the PLAN stage for every daily-routine, habit or learning song with children, furniture and held objects. Write each item into PLAN.md as a line the builder can check; the user's V1, V2 and V4 feedback is in projects/ep69-a-little-better-every-day-fable/.
1. **Size the world from the MEASURED cast, not from "child height".** The toon children have big heads and short bodies (standing Teo: hips 0.21, elbow 0.44, shoulder 0.53, chin 0.48, lips 0.55 m; Ama elbow 0.58; Nico 0.54). Plan every surface from these: basin rim = elbow - 0.08, table top under the seated elbow, bed and footboard low (footboard at most 6 cm over the mattress), seats per child with a footrest for the smallest. Ask the builder for the numbers before the plan fixes heights.
2. **Every face action names its target as the real lips.** Brushing, eating, drinking: the object reaches the lips (brush head within 2 cm, cup rim within 4 cm, food touching), the hand is at mouth height, never at the chest; small strokes top to bottom; the brusher does not sing; a proud smile after. Plan "grip, bend elbow, raise to lips, contact, strokes, withdraw, smile" per child.
3. **Every held object has a chain and a support:** rest -> approach -> look -> reach -> contact -> grip -> lift -> carry -> place -> release -> withdraw, with who and when; it never moves before a hand reaches it, never opens or moves by itself (a lid has an opener standing there from the first frame), and rests on something when let go (teddy ON the comforter, toys inside the chest). Deposits happen one child at a time; the others wait, watch or fetch.
4. **Nothing stands between the lens and a face:** taps, levers, water, signs, butterflies, flowers, lamps. Taps go BESIDE the basin with a low spout (water falls into the basin onto the hands, faces stay above the washing area); flying things pass under or beside a sign, never across it; flower heads stay below the sign's lower edge.
5. **Children face the camera side of the object.** A child facing a chest, table or board shows the back to a camera on the room side: plan the camera on the far side of the object or have the child stand beside it reaching sideways (front-side angle, three-quarter faces); "showing" shots turn the bodies toward the lens and only the heads toward the thing shown.
6. **Spacing from measured reach:** performers about 1.05 m apart (arm reach 0.34-0.45 m each); walking groups in a shallow diagonal, never single file toward the lens; routes that cross get staggered starts.
7. **Payoff shots over a low row (flowers, boards) are raised:** lens height h so the sight line to the row clears the heads (y = h - (h - row)(D - d)/D over a child d m in front of the row), or tall children stand in the gaps between items; gentle push in; all seven items in order and in frame. No sky-filled framings: children are in the middle third, not at the bottom edge.
8. **Demonstrations are complete and full-body:** a stretch is arms rising from the sides to straight overhead with open fingers, held, then lowered, feet to fingertips in frame; washing is wet -> soap -> rub palms -> scrub fingers -> rinse -> show clean palms; a ball rolls with rotation and bounces lower each time, hands touching it before it moves.
9. **Bedtime is built for the camera:** low rounded footboard, visible mattress and pillow, a soft comforter that follows the legs and hips (no tent, edge below the shoulders, hands and teddy visible), the child sits against the pillow then reclines with shoulders, torso and head together; helpers stand clear at the sides and leave by their own paths; no camera behind the footboard.
10. **The hero asset of the song (here the seven-day flower bed) is built like a real garden bed:** plants grow from soil inside stone or terracotta edging, curved stems, attached leaves, layered petals, centres, contact shadows; the mature heads read at group distance (about 30% larger than a first guess); the last item of the series gets extra contrast (the white bloom glows against a pale board). Protect the bloom animation the user liked once it exists.
11. **Plan the checks with the plan:** the builder measures lens-in-geometry (6-ray probe), child-child and child-furniture clearance over the whole song, hand-to-object gaps at every grab and release, projected prop-over-face overlap in the real shot cameras, lips distances, blank frames; a full preview after any engine change is rendered with --force (never from a cache stamped by a diagnostic clip).

## Ep 69 v2 (22 Dec 2026, user consolidated feedback on Fable v1): blank shot, flower bed, cameras
- Blank shot 13: the lens sat inside the kitchen partition. A 6-ray probe (3+ rays hit within 0.25 m, or a mesh within 0.3 m straight ahead) on every shot at start, middle and end now runs before render (v2check.mjs check 1); then an ffmpeg signalstats luma-range scan of the rendered clip (blank = range < 20).
- Flowers on a wooden plank read as fake: plants need soil (domed, varied browns), stone or terracotta edging, leaves at the base, curved stems and layered petals; keep the user-liked bloom timing untouched when rebuilding the bed around it.
- A camera on the far side of the performers or level with a head shows backs of heads: put group cameras on the lawn side at 0.75-1.2 m, az within 15 deg of the line the children face, and payoff shots slightly elevated (1.4-1.75 m) so the boards and flowers read above the children.

## Ep 69 v4 (22 Dec 2026, user V4 corrections): heights from the measured cast, things between lens and face, payoff framing
- Measure the cast before sizing furniture: these toon children have big heads and short bodies (standing Teo: hips 0.21, elbow 0.44, shoulder 0.53, chin ~0.48 m). The v3 wash basins (0.40-0.52) were at their shoulders and the goose-neck taps rose between the lens and the faces (2-9% of every face box in shots 17-19). Basin rim = elbow - 0.08; taps beside the basin, spout 7.5 cm over the rim; check the projected overlap of every prop with every face box in the real shot camera (0 now).
- A child at a chest or table facing it shows the back to any camera on the room side: put the camera on the far side of the object, or let the child stand beside it reaching sideways; the opener stands at the chest from the first frame (a lid never opens on its own); one deposit at a time (Nico 119.7-120.5, Teo 120.95-121.25).
- Children in front of a low row (flowers 0.52 m, boards 0.62-0.96 m): from a lens at height h and distance D from the row, the sight line to the row passes y = h - (h - 0.52)(D - d)/D over a child d metres in front; raise h until that clears the heads, or stand the tall children in the gaps between blooms (shot 49: h 2.7, Ama and Nico in the gaps, Teo under the line).

## Ep 69 permanent learnings: camera, world and hero assets (user, 22 Dec 2026, permanent learning update after ep 69 V4 "Perfect"; canonical text: other files point here)
Tags: plan, assets, build, check.
- **EP69-L05 Camera first, then scenery.** Fix the performance positions and camera paths before placing decor. Check visibility over the WHOLE shot (not the first frame) against other characters, flowers, bushes, trees, furniture, railings, doors, foreground decor and held objects. Faces, hands and the teaching action come first. No large empty sky or ground, no backs to the lens, no accidental extreme close-ups. Tool: the sightline check and CAM-04.
- **EP69-L06 Natural world, Bunny Meadow colours.** About 40-50% naturalistic environment styling where it fits, with the bright palette kept: flowers grow out of soil, plants have stems, leaves, petals that are attached; no spheres for trees or bushes, no repeated primitive shapes; decor density controlled, the performance area clear. The ep 69 flower bloom (bud to layered bloom, timed to the habit) is the reusable reference for growth moments.
- **EP69-L07 Hero assets get hero quality.** Rank assets by story role. Hero assets (teddy, toys, balls, flowers, toothbrushes, watering cans, food, cups, learning boards) need a recognisable silhouette, detail, right proportions, believable material and stable interaction; distant decor can stay simple. Plan: list the hero assets; assets: build and check them before animating (CAST-05).

## Ep 71 sample (22 Dec 2026)
- **EP71-L01 A lens square to a building shows only wall.** An 11.7 m facade 6.9 m behind the group filled the whole frame (no sky, trees or snow). Rule: for an outdoor group shot compute the angle from the lens to the building's corner; keep it inside the frame's edge by turning the lens 20-40 deg.
- **EP71-L02 A turned head with a bob hides the face.** Gaze targets at a neighbour turned heads 57-103 deg from the lens. Rule: give glances as body-relative angles so the face stays within 45 deg of the lens (about 70 only for a short hand-over); measure with a probe before rendering.
- **EP71-L03 Hanging ropes near a ceiling throw stray shadows on the wall.** Turn castShadow off for decor above the frame.
- **EP71-L04 A puppy with missing legs was a NaN, not a bad model.** `Farm62Animal.js` pose62 asks `ground(x, z)` for each lifted foot without a z; on a real ground function that is NaN, all lower leg and paw bones become NaN and vanish (a flat test ground `() => 0` hides it). Rule: wrap `ground` before `poseDog` (Deck71.js Pup, Auld70Tam.js), and before any sample check that every bone of every animal is finite on the film's own ground, over the whole song, plus paw-to-floor gap (`projects/ep71-deck-the-halls-new-year/pawgap.mjs`). Sitting also needed the body 3.3 cm lower (front legs out of reach).
- **EP71-L05 Rich house look (user asked for it for this film).** Built in code: striped damask, ivory panels with gold beading, parquet, marble hearth, large carpet, chandeliers, dressed tree, velvet and gold clothes; outside pale stone mansion, columns, lit windows, red carpet, fountain, sleigh. One shared gold material (metalness 0.62, roughness 0.27, small warm emissive) keeps gold bright under white light. Pattern scale: one wallpaper tile about 0.95 m; at 2 m it read as single big leaves.

## Ep 70 sample feedback (user, 22 Dec 2026)
Tags: assets, build.
- A hedge beside a gate reads as an unfinished fence: a home gets one unbroken picket fence, wall to gate to corner, with a finished end. A daisy is separate petals with a raised button, never a disc; no round clover balls on a lawn. A path carries the whole walking group (1.5 m or more). Distant life (one kiosk, two shops, a small park, 17 m away) is welcome at about 5% more, not a fuller frame.
- Same round: "a great work" for petalled daisies; the user wants that level for EVERY plant and surface in frame. If one flower kind has real petals, all kinds need them (also window boxes), with leafed stems; grass is thin bent blades with light tips, not cones; paving is irregular worn stones with earth joints, not a ring pattern of polygons.
- Fix shared faults across sessions at once: when two running films use the same asset, send the cause and the fix to the other session (user, 22 Dec 2026).

## Ep 71 (Deck the Halls, New Year Edition), 22 Dec 2026
- **People watching a fire at the back wall turn their backs to the lens** (measured 100-129 degrees). Fan them out, put the lens beside the fire, and let them look at a point in front of it: 20-60 degrees.
- **A chest that opens needs a clear side**: nobody sits between it and the lens; one kneels at the side, one sits opposite, one stands behind.
- **A ray test also hits walls that are only hidden for the camera**: check `visible` before moving a camera.
- **Midnight must be seen outside (user, v1 feedback)**: an indoor clock at 12 is not enough. One clear night picture (moon, stars, lit windows) right after the count, the moon sets, then the SAME frame at sunrise; start the sun hidden behind the hills.
- **The greeting of the day also belongs on a framed card** that somebody shows (user, v1 feedback).
- **A star field from golden-ratio steps in both directions makes visible lines**: use hashed positions.

## Ep 70 v2: clearance over the whole film (22 Dec 2026)
- The gate leaf (shot 7) and a bench added after the sample (shot 34) stood in walking paths that had been fine before. After ANY new set piece run a scan of bodies, knees and hands against every fence, leaf, bench, pole and table over the whole song (projects/ep70-auld-lang-syne/clear.mjs, 4 parts in parallel, under 2 minutes).
- A fence seen from one side only "disappears" when the lens turns: build a garden fence on all sides that any lens can see.
- Look behind the heads for far props in a strong colour (an orange slide behind the puppy's head read as a fault of the dog).
- Run the lens-near scan before the preview render: a lamp 10 cm in front of the lens covered a corner of shot 23; the body, hand and face checks did not see it (projects/ep70-auld-lang-syne/block.mjs, under a minute in 4 parts).

## Ep 70 director lessons (22 Dec 2026, from the feedback on v1; the film is not approved yet)
Tags: plan. Write each into the plan as a checkable line.
1. **One acting table for the whole film:** person by shot, with action, hands, look, start time. No two equal cells in a column, except a dance, toast or joined line. (User: "a general movement should be unique to each other, because that's how the human nature is".)
2. **Views list:** place, lens side, people, action per shot. A view that returns needs a new angle or a new event. Shots 9, 16, 19, 40 and 41 all showed the group behind the table; the user named 41 as repetitive.
3. **Use a prop in a new way when its scene returns:** not the cup handed over again, but the pot carried to someone and tea poured.
4. **Opening with guests:** the hosts notice them from far down the lane, wave, and the guests wave back.
5. **One heard voice, one singing mouth,** choruses too; every listener gets an own reaction.
6. **Nobody half hidden** behind a gate, fence or another person: give each person in the group a free column of the picture, also while walking.
7. **Set list before routes:** benches, lamps and gate leaves are placed in the plan with the routes and lenses drawn around them. A bench added later stood in a path; a lamp stood at a lens.

## Ep 71 v3: a lively, colourful, realistic winter world (user on v2, 22 Dec 2026: "the outer world is very calm and silent ... make the tree more colorful ... more realistic")
- v2 had one cone-tier fir, flat snow, box houses and nobody outside. v3 (`Deck71World.js`): alpha-cut fir boughs with snow painted in the texture (channel G) and a colour per tree, golden / red / pink / lilac crowns, lights and baubles, photo snow normal map, cottages with smoke, two ponds with skaters, horse sleigh, sledge, balloons, birds, mountains without fog, noise clouds.
- Too much snow on the boughs reads as grey-white: about 30 % of the snow patches is enough for a clear green.
- Mountains in scene fog take the horizon colour and look like pale spikes: fog off, own blue haze, broad ridges.
- Keep the path of sun and moon free of tall trees and towers. Cameras that look at the house see little of the village: give the free shots a side angle.
- `Animal62` calls `ground(x)` without z for lifted feet: always guard (NaN = missing legs; puppy in sample 2, horse here).
- Verdict of the user: open.
- `still.mjs` switches depth of field off, the film does not (`camera.dof` 0.6): the new village came out soft in the wide shots of preview v3. Rule: set dof 0 on shots whose subject is the landscape, and take the last stills with the film's own dof.

## Ep 70 director playbook (user, 22 Dec 2026: "great job", v3 approved for 4K)
Tags: plan. 4 samples, then 3 previews. What the rounds corrected, as plan items; the detail is in "Ep 70 director lessons" above.
1. Acting table: one row per person, one cell per section, no equal cells in a column except in a dance or a toast.
2. The singer map follows the voices of the song: one voice, one singing mouth, in the choruses too.
3. Views list sorted by place: no view returns without a new angle or a new event (the teapot carried and poured replaced a repeated table shot).
4. Arrival: the hosts see the guests from afar, wave and welcome them.
5. Object ledger: for every cup, flower or pot, who holds it in every shot, in WHICH hand, where it is put down. The hand that holds a friend never holds a prop.
6. Farewell: a wave, a lean, a hand on the heart, then a fade of the picture while the song ends.
7. First and last shot leave a free top corner for the title and the greeting.
8. Pets: complete body, short legs in proportion, shown close in the sample.
9. Liked, keep as the default: natural daisies with real petals, thin bent grass, worn stones, closed white fence, small far shops, day turning to lantern evening.
