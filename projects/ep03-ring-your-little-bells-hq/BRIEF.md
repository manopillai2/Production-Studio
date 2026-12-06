# Brief: "Ring Your Little Bells" Version 4, Studio Quality (episode 3) - 6 Dec 2026

## What the user asked (own words, 6 Dec 2026)
"Ring Your Little Bells - rebuild this from scratch - this is new pc, i want you to utilize that - completely use the learning and myworld and how we build this studio.."

## Interpretation (user, 6 Dec 2026: "what i meant is design it from scratch" / "i wanted to see how good this pc configuration is to build everything advanced")
- COMPLETE NEW WORK, direction mode: a brand-new film DESIGN for the same song and the same approved identities. New concept, world, story, places, cameras, choreography and performance. The earlier concept "The Bells That Wake the Lights" (village, bell stand, footbridge, star arch, tree finale) is NOT protected: its earlier approval does not apply to this design. Old frames and plans (`projects/ep34-ring-your-little-bells/v2/DIRECTION-PLAN.md`, `v3/review/`) are read only to move away from them; the first frame must not be mistakable for V1-V3.
- The user's purpose is a CAPABILITY TEST: how good can the studio get on the new machine (RTX 5060 Ti 16 GB, 21+ GB RAM) when everything is built advanced. Plan ambition accordingly in every area (set depth, materials, light, particles, camera, performance), but within kids-first rules and what the engine can really do. Use the opt-in tier `look.hq` (already enabled on episode 3): supersampling, MSAA 8, 4096 shadows, ambient occlusion, live reflections, light shafts, dense instanced particles, 16x anisotropy. Say per place what needs the tier.
- The user reviews ONE low-quality preview (max 960x540, song included). 4K only after they approve and ask. Working previews are `--draft`.

## Fixed (do not change)
- Song: the user's untouched mp3 (episode asset 319, `backup-from-old-laptop/songs/ep34/`), 139.68 s, ~95.7 bpm, 32 lyric lines (timing approved in the episode: first sung line 6.5 s, last line ends 134.28 s). Measured data in `music/` (beats, phrases, bells, singers, words). All four verses and six chorus passes; outro ~2.2 s of instruments.
- Cast (approved identities and rigs, NO new characters, no Meshy for characters): Glow Girl (left, high red bell), Little Leo (centre, middle teal bell), Glow Boy (right, low purple bell) - V2 personalities: Leo curious and quick (0.15 s reaction), Girl the singer and leader (0.25 s), Boy the shy observer (0.5 s). Rigs, walk/run clips and face-shape strengths exist in `Bells3Performer.js`, `Glow5.js`.
- Channel package (intro, brand lettering "Ring Your Little Bells" and "Merry Christmas!", watermarks, end card) is added at 4K only; the song keeps its opening tones and ending.
- Lyrics (sung order): Chorus (Ding-a-ling x2 / Hear our little bells all sing / Ding-a-dong x2 / Come and ring your bell along) x6 with Verse 1 "Little bell, so bright and small, can you hear its gentle call", Verse 2 "Ring it high, then ring it low, now be still and hear it go", Verse 3 "Ring it left and ring it right, see the Christmas stars shine bright", Verse 4 "Ring it softly, smile with me, by the twinkling Christmas tree", an instrumental break, and a final chorus. Educational payload: HIGH/LOW, BE STILL, LEFT/RIGHT, SOFTLY.

## What V3 left open (move past these; the director must plan the fix, not a polish)
- Houses, snow, bell stand/shop still code-built and simpler than hand-modelled assets; flat snow; bokeh behind the opening bell was weak.
- "Low" was only 3-4 cm below the hip line (a real 15 cm needs a squat or knee bend); "right" swing small (-0.1 m).
- Facial animation limits (painted mouths + built jaw/lip/cheek shapes only; no tongue, no true lip closure).
- Singer identity (Girl as lead) is an assumption (pitch cannot tell child from woman); solo windows ring on every heard onset (`SOLOS`).
- Not watched in motion with sound by a person; V3 reviewed on stills only. Singing mouths, grips and ring timing must be judged in motion on this build.
- The user asked in V3 feedback for ARTISTIC QUALITY over zero Meshy calls. No Meshy budget is approved for this rebuild: the director lists any asset where a generated model would clearly beat code (with exact call count and credit estimate) and the build session asks the user; everything else must be built beautifully in code.

## Free to reinvent
Everything except the song and the three identities: the concept and story, season and time of day, the place or places, how bells look and are used (and whether they are carried, found, hung or played), props, set dressing, camera plan, per-chorus purposes, performance beats per child, colour and light story, materials (brass, ribbon, wool, snow, wood, glass), particles and the render-tier features each place needs.

## Output wanted from the director
A buildable PLAN (like `projects/ep25-27-little-by-little/v5/DIRECTION-PLAN.md`): concept refresh and why it beats V3, story map with times, singer map, per-character arcs, set map with real dimensions, ALL shots (time, camera, one action, props, lyric-word cue), chorus choreography and purposes, educational gates with numbers (high/low/left/right/still/soft), bell-contact gates, light and material story, asset list (code-built unless a Meshy case is argued with call/credit numbers), the render-tier features each shot needs, risks, and a prioritised "what to cut first if time runs short". Name the learnings applied.
