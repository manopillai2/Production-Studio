# What the studio can really do (audit against the professional standard, 29 November 2026)
Implemented = working in the engine. Partial = limited. Not supported = nothing does it today.
A prompt or a written rule never counts as implemented.

| Requirement | State | Detail / what it would take |
|---|---|---|
| Brows, upper and lower lids, blinks, eye tracking, cheeks, lips, expressions | Implemented (studio-built characters only) | `Toon.js`; asymmetry, iris fibres, small eye movements and partial blinks added 29 Nov |
| Facial control for generated (Meshy) characters and animals | Partial | blinks and painted mouth only; no brows or face bones. Needs modelled face shapes |
| Four-legged pet on an unnamed generated skeleton | Partial | joints mapped by skin weights per model (kitten: walk, sit, curl, sleep, look, blink, ear, tail; `GlowPet.js`); no jaw, whisker or fur motion |
| Viseme lip-sync | Partial | spelling-based syllables, no phoneme recognition |
| Jaw bone, nostrils | Not supported | |
| Character originality, sculpted anatomy, skin subsurface | Partial | code-built heads; no sculpting, no true subsurface scattering |
| Hair | Partial | modelled curls and strands; no simulation or secondary motion |
| Clothing folds, seams, deformation, cloth motion | Not supported (knit texture and skinning only) | needs modelled garments (Blender) |
| Fingers and grips | Partial | only rigs with full finger bones; other hands follow the forearm |
| 12 animation principles | Partial | spline keyframes (ease, arcs) and some anticipation; follow-through, squash and stretch are per move, not general |
| Weight transfer, centre of gravity, IK, foot locking | Partial | ground contact and arm reach only; no general foot locking |
| Walk quality | Partial | one walk clip per rig; sliding is measured, not corrected |
| Behaviour engine (thoughts, goals) | Not supported | directed by hand per shot (gaze, mood, actions) |
| Reactions and listening | Implemented | `listen`, `gaze`, `mood` |
| Foot slide, head speed, copied movement measurement | Implemented (new) | `tools/checks/motion.mjs` |
| Collision | Partial | `clearance.mjs` skips no-collide items (including every winter set piece): check those by eye |
| Material library | Partial | per-set materials; no shared library covering all listed classes |
| Ambient occlusion, live room reflections, light shafts, supersampling, 4096 shadows | Implemented, opt-in (`look.hq`, 6 Dec 2026, GPU PC) | `client/src/engine/EngineHq.js`; screen-space AO from the depth picture, cube-captured reflections, radial shafts |
| Global illumination (bounced light), area lights, true volumetrics, fur | Not supported | real-time browser renderer; Blender not installed |
| Key, fill, rim, soft shadows, contact patches, grade, bloom, depth of field | Implemented | `Cine.js`, per shot |
| Composition checks | Partial | head-in-frame and first appearance (`quality.mjs`) |
| Music creation, audio mixing, sound effects | Not supported | the user's finished song is used unchanged |
| Five-view review and artificial-appearance table | Manual | written per project; scores are never automatic |
| Approval and archive | Implemented | Release & Archive; only the user approves |

## Character movement (19 Dec 2026)
Sitting, carrying, eating, cycling, playground, emotions and more exist in the shared motion package: see `docs/animation/MOTION-CATALOGUE.md` (actions) and `MOTION-SYSTEM.md` (limits). This supersedes older rows above about walk and interaction support for projects that use the package. No episode has used the package yet.
