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
