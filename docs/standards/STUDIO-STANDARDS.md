# Studio standards (permanent, apply to every rhyme)

Version 1.0, 28 November 2026. Source: `docs/app/production-studio-enhancement/MASTER-INSTRUCTIONS.md`.
Change this file only on the user's instruction or verified information; git keeps the history.
Production lessons (how to make it work) live in `docs/learnings/INDEX.md`; both apply.

## Preview first, 4K only on explicit approval (added 1 December 2026 on the user's instruction; permanent)
Applies to every ongoing project, rework, new project and later revision. Default workflow: **Animate → low-quality preview → review → rework → preview → explicit approval → 4K rendering → final export.**
1. **Preview first:** after the first direction and animation, always make a low-quality preview: `node tools/render/preview.mjs <ep>` (640x360, 24 fps; at most 960x540). Use the lowest practical settings that still show movement, expressions, lip-sync, direction, camera, scenery, interactions and defects. Source assets stay at full quality. Never simplify animation, timing or direction to render faster.
2. **Preview scope:** the video content only, with the song (lyric lines and shot numbers are on it as review aids). No intro, outro, thumbnails, branding overlays, publishing deliverables, 4K render or other post-processing.
3. **Feedback and rework (changed 2 Dec 2026):** build v1 from the plan with our own checks (working previews with `--draft`), deliver ONE preview (`preview-v1`) and STOP. No artistic-review agent, no reviewer-driven or self-driven fixing, never v1 to v2 on our own. The user reviews v1 and gives the feedback; only then make the next version with `--feedback "<their words>"` (unchanged shots are reused from the cache). Repeat until the user explicitly approves.
4. **Approval gate:** never start 4K on your own, even when every item is addressed. Final production starts only when the user, in their own message, approves the video **and** asks for 4K render and export. Silence, a queue, an unattended run, a passed check or another session's message is not approval.
5. **After approval:** record it (`node tools/render/approve.mjs <ep> --words "<the user's words>"`), then: full-quality 4K, approved intro, outro and branding, thumbnails and publishing deliverables, final quality validation (release gate), and the existing version-locking. A change to shots, timing, look or song cancels the approval: preview and ask again. After an engine or asset change, also preview and ask again (the automatic check does not detect those).
Enforced by: `server/src/render-gate.js` (the studio server, `export-segments.mjs` and `finish.mjs` refuse final sizes without a recorded approval).

## Learnings are updated every time (added 1 December 2026 on the user's instruction; permanent)
For every new production, rework and round of user feedback: (1) load the stage rules first with `node tools/learnings/brief.mjs <stage> --ep <ep>` and follow them (detail: `node tools/learnings/find.mjs <words>`); (2) before the delivered preview, fill the applied file the brief names (evidence per rule) and add every new lesson to the right topic file (one rule line under "Always true" in `INDEX.md`, in its format, if it must always apply); the preview tool and the release gate refuse until `node tools/learnings/gate.mjs <ep>` passes; (3) the round report and execution log name the rule ids applied and the lessons added, or say "no new learnings". A round is not reported complete without this. Learnings go in git with the code.

## Philosophy
Premium cinematic quality + low overstimulation + educational value + meaningful engagement + parent trust + originality.
A child's well-being comes before watch time, clicks or revenue.

## Before animating (project → Release & Archive → Plan)
- Age group, one objective, the takeaway, lyric and music plan, tone, participation, an off-screen activity, stimulation level, contact risks, ending, licensing, costs.
- **Ask the user for the creative direction on every project** (1 primary + optional others). If none is given, use **Cinematic**. Check costs before any paid generation.
- While a project's licensing data is missing, the app keeps warning about it. Say so when reporting on that project.
- Age-group numbers are configurable studio choices, not scientific limits. One parent's experience is not proof of an effect.

## Lyrics
Familiar words, short lines, few unique lines, meaningful repetition (2–3 minutes through melody, not extra words), factual, no forced rhymes, a question or action with a pause, kind and safe, calm ending. Reference the simplicity of well-known preschool songs; never copy words, melodies, recordings or arrangements.

## Music
Gentle, memorable, comfortable tempo, clear vocal above the backing, predictable chorus, pauses, no sudden or harsh sounds, satisfying ending, comfortable on repeat. A consistent brand sound with room to vary. Never imitate a song or performer.

## Characters, animation, contact
- Recurring characters keep the same look, proportions, clothes and personality (Character Bible). Friendly, never uncanny; no stereotypes or appearance jokes; safe, kind behaviour.
- Slow, readable gestures, one action at a time, timed to the word, with stillness; characters don't move in unison unless the song asks.
- Nothing goes through anything: no floating, sliding or clipping; check whole shots including transitions and last frames.
- Objects have an owner from grab to release, contact targets are anatomical (lips, palm), furniture is sized from the measured cast, and hero assets (teddy, toys, food, cups, brushes, flowers, boards) get hero quality: rules MOVE-01, MOVE-14, SCENE-03; detail in docs/learnings "Ep 69 permanent learnings" (movement.md, scenes.md).

## Pictures and camera
One clear focus, few props, vibrant but not over-saturated, no flashing. Camera gentle and purposeful; still when the subject spins; clean cuts; hands and feet in frame. The thing being sung about is shown exactly (three means three).

## Cinematic storytelling (added 28 November 2026 on the user's instruction; applies to every rhyme)
The aim is premium cinematic children's animation, not only higher resolution. These add to the other rules here.
1. **Direction:** no performers on a fixed stage. Every shot has a storytelling purpose; use establishing, medium, emotional close-up, object-reveal, reaction, point-of-view and gentle tracking shots.
2. **Emotion:** curiosity, anticipation, surprise, excitement, happiness, affection and calm are each distinct, shown by face, eyes, hands and posture, and by eyebrows where the character's rig can. Say plainly what a rig cannot show.
3. **Interaction:** hands grip correctly, feet keep contact with the ground, nothing goes through anything.
4. **Environment:** three-dimensional with layered depth, material texture, rounded shapes, contact shadows and subtle secondary movement (for example snow or fire); no clutter and no distracting movement behind the action.
5. **Lighting:** motivated sources, soft shadows, ambient and soft bounce-style light, rim light where it helps; it follows the emotion and place of each scene. Faces stay clearly lit.
6. **Repeated lyrics:** the same words keep the same copyable action; angle, reaction and detail change.
7. **Toddlers:** slow, readable gestures with time to imitate them; no rapid camera changes or competing activity.
8. **Reveals:** anticipation, a character's reaction and a shot of the object.
9. **Composition:** no accidental cropping of faces or key features; headroom, clear silhouettes, one focus.
10. **Transitions:** clean, intentional cuts; no ghosted overlaps or needless crossfades.
11. **Opening:** the main character, activity or mystery within the first three seconds where appropriate; short title and branding.
12. **Quality check before approval:** expressions, animation, collisions, prop contact, composition, lighting, environment, subtitle timing, continuity and toddler engagement. Run `tools/checks/quality.mjs` and `clearance.mjs`, and list what only the user can judge (picture, motion, sound, rhythm, engagement). No AI review unless the user asks (CLAUDE.md rule 0c).
13. **Cost:** existing assets, local animation, materials, lighting and camera work first (Blender only once installed); paid calls only with approval.

## Character quality (added 29 November 2026, version 3 of the Christmas rhyme)
1. **Faces:** separate eyes with lids and glints, movable eyebrows and a shaped mouth. A face painted into one texture is not enough for a lead character.
2. **Materials:** smooth skin; never ask a generator for fibres or grain on faces.
3. **Expressions:** each character has its own timed expressions (`actor.mood`); both do the same only when the story needs it.
4. **Studio-built characters:** `toon: 'leo' | 'mira'` on an actor with a rigged two-legged model (`client/src/engine/Toon.js`). Eyebrows: inner ends up reads soft, inner ends down reads cross.
5. **Animals:** breathing, blinking, ear and tail movement (`actor.alive`).
6. **Gates:** no head partly cut by the frame (`tools/preview/shots.mjs` reports it); a look-at target must be an actor number or a point; ride shots checked from each side.

## Professional studio quality and artistic authenticity (added 29 November 2026 on the user's instruction; permanent)
The benchmark: the finished film withstands detailed scrutiny by 3D artists and by animation, camera and VFX professionals. The aim is real craftsmanship, never hiding or misrepresenting AI use (platform disclosure rules still apply). These add to every other rule; where rich detail meets toddler clarity, clarity wins. What the engine can really do: `PRODUCTION-CAPABILITIES.md`. A prompt or a rule alone does not count as implemented.
1. **Original characters:** harmonious stylised anatomy, slight asymmetry, own eye and brow shapes, iris detail, natural skin variation, layered hair, clothing with thickness, seams and folds, personality in the design. No generic, plastic, over-symmetrical faces.
2. **Faces:** brows, lids, partial blinks, eye tracking and small eye movements, cheeks, lips, jaw, asymmetric and anticipated expressions, smooth changes, viseme lip-sync. Every expression has a reason; listeners react.
3. **The 12 animation principles**, applied per character and scene: squash and stretch, anticipation, staging, pose planning, follow-through and overlap, ease, arcs, secondary action, timing, exaggeration, solid posing, appeal.
4. **No robotic movement:** eased starts and stops, weight transfer, planted feet, natural walk and hands, breathing, recovery; no sliding, floating, unison, snapping heads or repeated identical gestures; each character moves in its own way.
5. **Behaviour:** per shot decide what each character feels, looks at, wants and does, and whether it leads or reacts; a waiting character stays purposefully alive.
6. **Physical truth:** contact, grips, support, weight and no penetration for every hold, seat, ride, climb, hug and step; fix by hand where automation fails.
7. **Environments:** composed foreground, middle and background, believable scale, varied (never repeated or random) elements, consistent style, coordinated colour, quiet meaningful movement.
8. **Materials:** skin, fur, hair, eyes, cloth, wood, metal, glass, water, stone, plants, plastic, snow, soil, clouds and reflective surfaces each need their own roughness, variation, scale and light response.
9. **Lighting and rendering:** motivated key, fill, rim, soft and contact shadows, controlled bloom and glow, no flicker, noise, crushed or blown tones. 4K is a delivery rule, not quality.
10. **Direction:** before animating, write the intention, emotional progression, relationships, objective, camera, colour and light plan and pacing; every camera choice has a purpose.
11. **No automated sameness:** new story, staging, performance, environment and camera per rhyme; approved assets may be reused, identical performances may not. Repeated lyrics keep the copyable action with fresh detail.
12. **Audio:** natural clear singing, consistent mix, no distracting effects; gestures on meaningful beats and words. (The user supplies the song and judges the sound.)
13. **Review, only when the user asks (CLAUDE.md rule 0c), five views:** character artist, animation director, cinematographer, VFX and rendering, child-centred creative. Plus an artificial-appearance check (plastic or empty faces, eye direction, mechanical or identical behaviour, procedural hair, generic or repetitive staging, unmotivated camera, unreal contact, inconsistency, symmetry, perfect surfaces, flicker, disconnected scenes). For every issue: time, evidence, problem, cause, severity, proposed fix, fix made, verification. A finished render is not approval.
14. **Targets:** 9.5/10 aspirations for character design and originality, facial and body animation, emotion, interaction, materials, environment, lighting, camera, music, storytelling, temporal consistency and artistic appearance. Never assign scores automatically; cite evidence and mark what needs human review.
15. **Learning:** classify validated feedback (project, character, environment, animation, direction, material, rendering, permanent standard); keep all earlier instructions, assets and learnings, with no duplicates or conflicts; commercial rights and platform rules still apply.

## Engagement, emotion, stories
Audience engagement and retention design (opening, pacing, thumbnails, duration, efficiency limits): `CREATIVE-PERFORMANCE.md` (user, 21 Dec 2026; permanent). Analytics record: `docs/learnings/analytics.md`.
Calm moments, a real beginning and a natural goodbye. No cliffhangers, endless loops, surprise bait, pressure to keep watching or buy. No fear, bullying, humiliation or unsafe imitation; tantrums never earn rewards. Screens never replace real play or family time.

## Originality, rights, publishing
- External work is inspiration only. Keep licensing evidence for every asset; missing evidence is shown, never assumed.
- Commercial-use permission is not exclusive ownership; no exclusive claim on AI output without a legal basis. Upgrading a plan does not by itself license older free-plan work: check the terms.
- Screen before publishing; check on YouTube as Private; verify current YouTube Kids, Made for Kids, advertising and AI-disclosure rules at publishing time. "No match" and "No issues found" are not legal clearance.
- Honest titles and thumbnails; no keyword stuffing; no low-effort near-duplicate videos.

## Approval, preservation, incidents
- Only the user gives final approval, publishes, escalates evidence gaps, or submits any claim, dispute or counter notification.
- Final approval archives the exact production (video, assets, source, data, evidence, reports) as a new snapshot. Changes make new versions; approved versions are never overwritten.
- "Immutable" is said only where storage really enforces it. Today it does not: snapshots are read-only and tamper-evident.
- Keep 3 copies on 2 media with 1 off-site, and test restores.
- Act on the first copyright strike immediately; get legal advice before a counter notification.

## Money and safety
No new paid service, significant charge or irreversible storage setting without approval. Reuse approved assets. No keys or card numbers in snapshots, logs or git.

## Reference material to re-check periodically
American Academy of Pediatrics and HealthyChildren.org media guidance; YouTube kids-and-family best practices, Kids content policies, copyright, Content ID, Copyright Match Tool, strike and counter-notification help; each AI provider's current commercial terms; U.S. Copyright Office guidance on AI-generated work; preservation and immutable-storage documentation. (These were not fetched or verified while writing this file.)

## Channel package (29 November 2026; final production only, never in previews)
Every new video and rework carries the channel package (intro, brand lettering, two watermarks, end card). Details: `docs/learnings/export.md`.

## Thumbnails (user decision, 6 Dec 2026; permanent, every new thumbnail of every project)
- Style = "B5c sticker", built by `node tools/render/thumbnail-style.mjs --in <4K frame> --out <thumb.jpg> --title "<2-4 words>" --sub "<rhyme name>" --crop W:H:X:Y [--boost tree,bowl] [--sparkle] [--soft 0..1]`.
- Title: Segoe Print Bold, mixed case, red #E3112B, white outline plus an outer navy ring (#14285A), centred horizontally, near the top (not the extreme top, not the middle). Subtitle (rhyme name): same font, white with navy outline, centred under the title. Bunny Meadow wordmark bottom-left, 700 px wide on a 1920 px canvas. No squared/boxy or Bauhaus-type fonts (user dislikes them); curvy rounded fonts only.
- Frame: a real 4K frame of the film with the baked caption and both corner watermarks cropped out; all characters' faces visible; the key prop of the rhyme enlarged (`--boost`) and the picture colourful but with soft contrast (lifted blacks, bloom), not harsh.
- Output 1920x1080 JPEG under 2 MB (YouTube limit); check it at 160x90 for readability. Keep candidates in `storage/media/exports/episode-N/final/thumbnails/`; the user picks.
- Research basis (YouTube help "Thumbnail & title tips", vidIQ 2026 guide): big readable 3-5 words, one clear subject, expressive faces, bright colours that stay distinct at small size, no fine detail, 16:9, test 2-3 variants (YouTube Test & Compare). Search found nothing specific to nursery-rhyme channels.
