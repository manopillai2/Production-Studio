# ep54 My Little Home: pass C (camera, light, render tier). Opus creative director, 10 Dec 2026
Status: received; pass A (concept, set) wins conflicts; pass B (performance) pending. Summary of the reply (full detail below is the compact form).

## Direction chosen: "Name, Echo, Do" (+ toddler-eye height arc + motivated word-lights)
Each verse = NAME (Mommy says the object, presenter shot, object fully in frame, camera settles 0.15 s before the noun) -> ECHO (Leo says it 3x, camera LOCKED, no cut inside) -> DO (both do the verb, move matches the verb, lands on last strong word).
Lens arc: opening chorus = question at Leo's eye height; verses shift frame lead Mommy -> Leo; ending chorus "now I know" = mirror of L1 at shared eye height; the one big crane rise is on "hooray" (140.54 s).

## Song map (timing.json, 164.64 s, beat 0.673 s)
S0 intro 0-5.8 | S1 chorus 5.8-16.19 | S2 sofa 16.6-28.43 | S3 TV 29.32-42.25 | S4 bed 42.74-55.25 | S5 fan 56.93-68.91 | S6 bridge 68.91-91.54 (music only, walk to kitchen) | S7 fridge 91.54-103.73 | S8 cup 104.88-117.65 | S9 ending chorus 119.26-143.39 | S10 outro 143.39-164.64.

## Camera families
K1 home wide (fov 44-50, <=12%) | K2 toddler eye (default, ~35%, Leo eye height +-0.10, Mommy kneels/sits) | K3 presenter (all NAME lines, object >=15% frame height) | K4 face (fov 28-31, 1.5-1.9 m, <=12%) | K5 wonder low (fan, fridge only, tilt <=20 deg, never before 56.9 s) | K6 two-shot (all DO lines) | K7 lead (bridge/room changes, walker pace <=0.6 m/s) | K8 POV (max one, bridge, fridge).
Moves: LOCK, PUSH, PULL, CRANE, TILT, ARC, GLIDE, LEAD; smootherstep, >=2.5 s, <=8 deg/s (<=2 deg/s near nouns); no roll/spin. Plain cuts only (`camera.transition: 'cut'`), on beat grid, never within 0.4 s of a noun or inside an echo/count; shots >=1.6 s; ~40-50 shots.

## Progression matrix
V1 sofa: NAME K3 yaw -25 settled 18.57 | ECHO K2 yaw +20 | DO K6 crane down 0.3 m lands "side" 27.34.
V2 TV: K3 yaw +30 push x0.9 settled 31.35 | K2 from TV side | K6 arc 12 deg over 4.5 s lands "me" 40.64.
V3 bed: K3 bed side-on (footboard hid child in ep 18) settled 44.83 | K2 low mattress height | K6 from 1.2 m looking down, pull x1.2, HUSH light, lands "sleep" 54.18.
V4 fan: K5/K2 tilt up settled 58.51 | K2 Leo pointing | LOCK wide 64.58-68.91 (no camera motion on a spin).
V5 fridge: K5 tilt up 12 deg settled 93.55 | K2 yaw +40 hinge side | fridge-cam LOCK inside open fridge looking out, L17 99.88-103.73 (declare in obstruction check).
V6 cup: K3 table height cup >=8% settled 107.13 | K4 Leo close | LOCK K6 for five sips.
S0: K1 wide, Leo in frame by 3.0 s, push into K2 by ~5.2 s, faces out of upper-middle title zone 0.8-3.4 s.
S1: L1 K2 on Leo with Mommy listening; L2 cut 11.22 to K4 push x0.9; Mommy kneels in by 15.04.
S6 bridge: 4-5 shots: K7 lead out of fan room, doorway through centre, K1 kitchen reveal (brightest frame), K5 look up + one K8 POV up at fridge ending >=0.3 s before 91.54. Room changes ONLY inside DO lines or bridge.
S9: L21 mirror of L1, push x0.88 to two-face close at "know" 123.42; L22-23 max 2 shots split 127.22, word-lights + pointing, crane up 0.2 m on "can" 130.02; L24 widest bright frame, crane up + pull x1.4 landing "day" 136.58; L25 lock through 3 "hip"s, "hooray" 140.54 crane rise 0.4 m over 2.6 s.
S10: goodbye two-shot ~6 s, slow pull to K1 ~8 s, hold 5-7 s heads below frame middle (end-card room).
Hard rules: CAM-01 lens on performers' face side, no back of head/jamb within 1.5 m; CAM-03 everyone visible; heads inside 0.96 frame; captions keep bottom 30% free; climbs full-figure; hand-over/hug both faces visible.

## Light
Base white rig (hemi #F0F4FF, key #FFFAF5, rim #EAF0FF, fill 0.45-0.55, floor bounce 15-20%), grade temp 0, shadows #1E1E24, sat 1.10, exposure ~1.05, eye emissive 0.32. Colour on materials only; time of day via sky colour in steps >=3 s (SCENE-02).
Word-lights: motivated local swell +12-18% on the named object only (never skin), 80% at word start, peak on word, 0.4-0.6 s fall; whole-frame luminance change <=4%/frame. Sofa lamp coral, TV screen sky-blue, bed nightlight lavender, fan sun patch mint, fridge interior cool white, cup window glint yellow. Practicals stay softly on after their verse.
Cues: Q2 TV on at 31.50; Q4 HUSH 51.06-56.93 exposure to 0.94 (mean luma >=85/255); Q5 fan starts 58.66 (<=1 rev/s); Q6 kitchen reveal brightest; Q7 fridge opens 93.70, cold words +8%, red/blue >=0.85; Q8 cup glint; Q9 glow, "hooray" 140.54 exposure 1.05->1.10 bloom 0.30->0.42 + sparkles <=40 behind heads; Q10 settle lavender sky 148-151.

## Render tier (look.hq)
`{ ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.30, env: true, envSize: 256, aniso: 16, maxPx: 16e6 }`; never raise ss/maxPx. Per-family AO/env/DOF/shaft table as in the reply (K4 env off unless envAt beside face; shaft only K1 wides + hooray rise, k<=0.35 near faces). Practicals <=4 point lights/shot, no castShadow, range <=3 m. Draft 640x360 24 fps: median <=40 ms/frame, whole-film draft <=5 min. Particles >=2.6 m from lens.

## Movement the camera depends on
Walk <=0.6 m/s, no creep <0.5 m/s; doors walked through centre; fan blade rate >=10 deg from a multiple of blade spacing at 24 AND 30 fps; Mommy seated/kneeling in K2 shared shots.

## Gates to run (measured, GATE-01)
check-framing, check-vis, check-camera-obstruction, check-actors-in-frame; red/blue 0.85-1.3 every 2 s; skin L* 55-85; frame luminance change <=4%/frame, cut jumps <=25%; clipped <=2%; hush floor; tier on/off face L* drop <=4; shaft <=3 L* in faces; determinism dE<1; blackdetect on draft. New small checks to write: object in frame noun..+1.0 s; word-light peak within 0.1 s of noun; fan alias at 24/30 fps.

## Open items from pass C
Room changes cannot sit in 0.5-1.7 s verse gaps (pass A to stage); bed = nap or night (sky only); recap objects visible from one spot; Leo eye height unmeasured (probe); VRAM/frame time unmeasured; singer labels never checked by ear; 0 Meshy credits needed (code-built fixtures only).
Rules named: PROC-01/02/05/06/07, STORY-01/02/03, CAST-01/04, CAM-01/02/03, SCENE-01/02/05, MOVE-01..06, FACE-02/03, GATE-01.
