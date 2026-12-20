# Ep 66 build contract (Silent Night, "Glory's Lullaby"; interfaces between parallel builders and shot passes)
Root: `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` (never another copy). Episode id 66.
Plans: `PLAN.md` (pass A: concept, set map, marks, cast bible, movement; WINS conflicts), `PLAN-B-performance.md` (expressions, timeline, rig controls, gates), `PLAN-C-camera-light.md` (camera families, light presets, per-line table, render tier), `BRIEF.md`, `music/words.json`.

## MERGE RULINGS (where the passes disagree; binding)
1. Singer: GLORY only (all 18 lines). Nobody else mouths anything.
2. NO finger grasp (B's B6/G4): pass A's climax is Ama laying the fleece, then Mary's thanks. The baby's hand only peeks and opens/closes (no touch). Cut B's B6 and offer-finger.
3. NO finger-to-lips "hush" (B's D2/G1): Mary holds the baby with both arms. The learned-quiet idea is carried by the tiptoe mirror (Glory out in Act 1, Teo in at Act 4). B's E04 face may still be used without a hand.
4. Baby: eyes first half open 31.80, asleep by 39.18-45.5, FULLY open 114.3, first smile 123.0, asleep by 145 (A's times over B's).
5. Staging, places, marks and who does what: A section 1.4-1.6 and 2.1. B supplies the faces, gaze, blink, breath and timing for those beats; where B names a gesture A does not stage, keep the face and drop the gesture.
6. B's H6 eyeLookIn and H10 brow split are cut. Keep H1-H5, H7-H9, H11-H18, B1-B5, W1-W2, A1-A4.
7. Camera and light: C, with A's set coordinates. Portraits at >= 2.8 m, two catchlights per eye, near-white stage-owned eye light and skin lift. Preview v1 size 960x540.
8. Glory's halo: A's star-flower circlet, not a glowing ring (B's W2 halo is dropped).
9. Motion: `motionVersion: 'v2'` (emotion and object actions exist only there). Do not call lockFeet. v2 walking has an open toe-under-floor / slide defect: check visible walking feet and report it.

## RULES FOR BUILDERS
- Builders WRITE SOURCE AND ASSETS ONLY. Do NOT start or restart any studio server, run `vite build`, render, run previews/exports. The lead does builds and renders.
- Blender: ONE at a time across this whole machine. Before a Blender run take the lock `mkdir client/.blender-lock` (if it exists, wait and retry), `rmdir` after. Check `node tools/resources.mjs` first. Keep single commands short (split long jobs per character).
- No paid services, no Meshy (0 credits). No AI picture review (rule 0c): check by numbers.
- Never edit `registry/`, `client/dist*`, another project's folder, delivered engine files (`Manger61*`, `Manger58*`, `Sheep63*`, `Twinkle64*`, `Farm62*`): COPY them. Opt-in stage flag `setting.silent66`; delivered films must render unchanged.
- The ONLY existing engine file that may be touched is `client/src/engine/SceneEngine.js` (PERFORMANCE builder, registration lines only, exact-match edit right after re-reading; session "O Holy Night" edits it too).
- Another session owns the shared motion package right now: add NEW files only there; if an existing package file must change, stop and report it to the lead.
- Load learnings: `node tools/learnings/brief.mjs build --ep 66`, follow them, and name the rule ids applied.
- Never delete or overwrite work you did not create.

## Files and owners (edit only your own)
| Builder | Owns |
|---|---|
| CHARACTERS | `projects/ep66-silent-night/chars/**`, `storage/media/episode-66-cast/**` |
| SET | `client/src/engine/Silent66Set.js`, `Silent66Tex.js`, `Silent66Flora.js`, `Silent66Sky.js`, `Silent66Lights.js` |
| MOTION | new files only under `client/src/engine/motion/v2/skills/` and `motion/lab/scenes/` (names containing `66`), `projects/ep66-silent-night/motion/**` |
| PERFORMANCE | `client/src/engine/Silent66.js`, `Silent66Lab.js`, `Silent66Face.js`, `Silent66Gaze.js`, `Silent66Hands.js`, `Silent66Baby.js`, `Silent66Animals.js`, `Silent66Props.js`, `silent66-data.json`, the SceneEngine registration, `projects/ep66-silent-night/check.mjs` |
| SHOTS | `SHOTS-*.md`, later `direction.mjs`, `shots.json` (lead) |

## Interfaces
- Set: `export function buildSilent66()` returns `{ group, update(t), ground(x,z), OBSTACLES, props, marks, sky, lit(name,t) }`; coordinates exactly as PLAN.md 1.5 (metres, y up, +x east, +z south, heading 0 faces +z, 90 = +x). Lantern, basket, manger, awning loop, fleece and Ama's basket are props with named objects so hands can hold them.
- Characters: GLB per person in `storage/media/episode-66-cast/j/<id>.glb`, ids `glory hostA hostB hostC hostD mary joseph ama teo grandpa baby hazel`; lamb/ewes/biscuit/doves are reused from their episodes. Rig v3 bone names unchanged; wings add bones `Wing{L,R}1..3` under Spine2; face morph names as face57 plus `pupilBig`, `glintBig`. Baby eye-look and brow nodes documented in `chars/CAST.md` with MEASURED heights, head ratio, arm length, shoulder/eye/knee heights and every seat height that follows.
- Stage: same method surface as `Manger61Stage` (read `SceneEngine.js` to see it).

## Reply (each builder)
Short: files written, what was checked and how, what is not done or uncertain, rule ids applied. Mark every new movement "untested; v1 is its first review".

## SET BUILT (measured; binding for performance and shots)
- Files `client/src/engine/Silent66{Set,Tex,Flora,Sky,Lights}.js`; `buildSilent66(opts)`; check `projects/ep66-silent-night/setcheck.mjs`. About 80 draw calls, 0.86 M triangles (set alone).
- Stage must apply `lightingAt(t)` (cine, grade, bloom, fade; key direction stays per shot) and call `update(t, camera)` or `set.eye(camera)` after the camera is solved.
- `lantern`, `fleece`, `amaBasket`: set `userData.held = true` before moving them by hand (else `update` places them by time). Grip points: `userData.anchors`. Act 4 floor spots of these are placeholders. Seat heights are estimates until `chars/CAST.md`; pass measured values as `opts.seats`.
- Shots at the shelter: lens azimuth from due east no further south than +44 deg (the z=+3 wall cuts the manger arc); clear about -68..+44 at 2.8-3.2 m.
- Baby head: place 5 cm south of z 0.18 (it would overlap the basket's north rim).
- The rock hides the star from inside the shelter and from in front of the mouth (x 0.8, 3.2): do not plan a star view from there.
- Path slope is 9.5-9.9 deg (accepted).

## LEAD RULING: Act 4 marks (replaces PLAN 1.5 TK, AK, GK, JK, G4; reason: SHOTS-S2 showed "all faces visible" is impossible with visitors facing west)
The visitors walk in and go BEHIND the basket (its west side), so everyone faces east to the mouth and the lenses, like a nativity tableau. Mary stays on MB; basket MG stays.
- AK Ama (-2.62, 0, 0.68) heading 90 (lays the fleece from behind the basket)
- TK Teo (-2.55, 0, 1.12) heading 95
- GK Grandpa kneels (-3.05, 0, 1.00) heading 90, between and behind the two children
- G4 Glory (-2.75, 0, 1.95) heading 75 (wings open clear of Teo; she sits there at the end)
- JK Joseph stands (-2.60, 0, -1.10) heading 100
Builders: move a mark by <= 0.2 m if a measured reach or clearance needs it, and report it. Shots 106-117 keep their timing, subjects and actions; the lead recomputes their lenses from the EAST (azimuth <= +44 deg). The LB north-west lens is no longer needed.

## SHOT LISTS SAVED: SHOTS-S1.md (shots 1-22, 0-86.04), SHOTS-S2.md (101-117)
Lead rulings on S1: use its added marks J1 (1.40,0,-1.85 heading 170) and J2 (-2.35,0,-2.45 heading 170) and its moved action times (table "Movement" in S1); Glory walks G1->stool 26.9-31.4, sits 31.4-32.9. Singer-share shortfalls and repeated camp lens spots are accepted. Measured head heights are 0.36-0.41 m (not 0.22).
