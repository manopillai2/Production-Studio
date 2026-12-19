# Ep 59 Human Motion Test: validation (16 Dec 2026)

Latest draft: `storage/media/previews/episode-59/draft-7.mp4` (640x360, 24 fps, 152.5 s, 13 shots). Seven low-res drafts were
rendered. Frame strips: `strips/final/s01-s12.png`. Nothing in 4K, nothing published.

How the numbers were measured (node only, all frames at 30 Hz unless said):
- `check59.mjs`: planted-foot speed (heel, ball and toe points within 6 mm of the ground in both frames), slide episodes (a planted
  point faster than 5 cm/s), cadence, both elbows under 8 deg while standing, head yaw rate, pose pops (a core bone turning more than
  25 deg in one frame), knees bending backwards, hand-to-target miss (palm to its contact point while the contact weight is above 0.95),
  hip joints above the seat top, lay hips drop and trunk tilt.
- `meshscan59.mjs`: a clipping probe on the skinned vertices every 0.25 s (part vertices inside another surface, and inside the
  props as exact solids). It is not `check-clipping.mjs`, which was not run.
- motion-qa (`tools/checks/motion-qa.mjs 59`, new adapter `humantest59`): **0 critical, 1 high, 194 medium, 8 low**. The one high
  is Mary's right forearm turning 29.7 deg in one frame during the lay-down (scene 9, 110.97 s).

## Scenes: what is shown, numbers, what the frames show

| # | Scene (s) | Shown | Measured | Seen in the frames |
|---|---|---|---|---|
| 1 | Front walk (0-11) | Both walk toward the lens, camera dollies back 0.33 m/s, full body | planted p95 1/4 mm/s, slides 0/0, cadence 2.37/2.13 steps/s, head max 134/156 deg/s | good: heel-toe roll, arm swing, glance at each other. The two walk close together (1 m apart) |
| 2 | Side walk (11-22) | Side view, slow pan, Joseph on a lane behind | p95 1/0 mm/s, slides 0/0, cadence 2.40/2.16 | good. Mary's resting hands stay a little forward |
| 3 | Toward and away (22-37) | One take: walk in, stop, 180 deg pivot, walk away | p95 1/0 mm/s; Mary 1 one-frame toe scrape (see open problems); pops 0 | good: stop, pivot with real steps, backs to the lens |
| 4 | Start/stop (37-49) | Two starts and two stops each, side view | p95 1/0 mm/s; Mary 2 one-frame toe scrapes at her starts | good: weight shift before the first step, settling last step |
| 5 | Turns 90/180 (49-63) | 90 deg corner while walking, 180 deg on the spot, 3/4 high camera | p95 1/0 mm/s, slides 0/0, head max 154/289 deg/s | good: the corner is rounded, the pivot is stepped |
| 6 | Carry the baby (63-75) | Mary carries the baby (head on her arm, hand under him), Joseph beside | baby hand miss p95 0.0 cm, max 0.0 cm (720 frames); Mary 1 one-frame scrape 5.4 cm/s | good: both hands on the baby all the way, Mary looks down at him and up |
| 7 | Sit and stand (75-91) | Approach, turn to the seat, feet placed, hips back and down, contact, settle, hands to the lap, rise | hip joints 4.4-5.6 cm (Mary) / 5.2-6.5 cm (Joseph) above the seat top; thigh skin 1.6 / 0.8 cm above the top (cloth between); pops 0 | sitting reads now (box seats visible on both sides). Joseph sits with his knees apart |
| 8 | Pick up (91-103) | Walk up, look, bend (hips back), both hands on the basket / box, lift, recover, turn to the lens | hand miss p95 0.6 / 2.4 cm (max 2.0 / 4.3); trunk tilt 42 / 39 deg; probe: fingers 2-3 cm into the held box (grip), nothing else | good: the object leaves the crate after contact and is held in front of the belly |
| 9 | Lay in the manger (103-116.5) | The ep 58 lay (look, last step, bend, lower, contact, release, return) side-on, Joseph watching | baby hand miss p95 0.0 cm (max 1.6); hips drop 6.9 cm, trunk tilt 33 deg; one 29.7 deg forearm frame | good: hands under the baby until he lies down. Mary walks with her back to the lens for the first 3 s |
| 10 | Idle (116.5-127.5) | Standing: breathing, weight shifts, foot replant, blinks, habit changes, a look at each other | p95 0/0; Mary 1 one-frame replant scrape 5.3 cm/s; elbows < 8 deg 0% | good: arms now hang close to the body (see the fix below), small habits change |
| 11 | Interaction (127.5-140.5) | Joseph speaks (talking mouth, hand to his heart), Mary smiles, eyes then head, hand on hand. One cut: (a) favours Joseph, (b) favours Mary | hand-to-hand miss p95 0.6 / 0.2 cm; head max 131/160 deg/s; Mary 3 forearm pops 27-34 deg at the hold in/out | faces readable in (a); in (b) Mary's face is 3/4 (eye and smile visible), Joseph's head is big in the foreground |
| 12 | Long clothing (140.5-152.5) | Low side camera: robe, cloak and hems follow the legs | p95 2/0 mm/s, slides 0/0 | good: hems swing with the legs, no leg poking out |

Clipping probe (all scenes, `meshscan59-result.txt`; scene 8 scanned again after the crate fix): sleeves into the own torso 25
short findings, worst 4.2 cm (Mary, scene 11 while holding hands); hand-to-hand 2-5 cm during the hold; Mary's hand into the hay
5.1 cm and her sleeve 2.5 cm into the manger rim during the lay (the same allowances as ep 58); seated: the thigh skin pokes through
the robe at the hip crease (5-6 cm), and the robe and tunic panels hang up to 10 cm into the seat box (hidden by the box sides).

## Before / after (ep 58: delivered v1 vs the Human Motion System)

Clips (side by side, labelled with ffmpeg drawtext; left = delivered `preview-v1.mp4`, right = natural `draft-13.mp4`):
`compare/before-after-ep58-walk-shots1-3.mp4` (0-18 s), `...-lay-down-shot7.mp4` (26-32 s), `...-idle-hold-shots9-10.mp4`
(36.4-47.2 s), `...-lift-shot34.mp4` (150-156 s), `...-carry-shots35-37.mp4` (160-170 s).

| Measure (ep 58, whole film) | Mary before | Mary after | Joseph before | Joseph after |
|---|---|---|---|---|
| Cadence (steps/s) | 3.09 | 2.01 | 2.44 | 1.73 |
| Step length / leg | 0.34 | 0.55 | 0.35 | 0.52 |
| Planted-foot speed p95 (m/s) | 0.676 | 0.002 | 0.445 | 0.001 |
| Slide episodes (of 2+ frames) | 230 (45) | 20 (0) | 270 (37) | 32 (0) |
| Both elbows < 8 deg while standing | 61.2% | 0.0% | 88.6% | 0.0% |
| Head yaw > 300 deg/s frames (max deg/s) | 12 (893) | 0 (282) | 16 (989) | 0 (241) |
| Lay-down hips drop / trunk tilt | 2.5 cm / 15.9 deg | 7.2 cm / 32.6 deg | - | - |
| Palm-to-baby miss p95 | 5.8 cm | 0.0 cm | - | - |

motion-qa ep 58: before (v1) **97 critical, 128 high, 452 medium** (foot sliding 37+44, discontinuities 41+48, head rate 14+8, robotic
walk 16 high; report `compare/motion-qa-ep58-v1/`) -> after (natural) **0 critical, 0 high, 278 medium** (re-run today after the
ep 59 changes: still PASS; `check-natural.mjs --both` still GATES: PASS with the same numbers).

Not possible before (the v1 stage had no such motion): sitting down and standing up on a seat; bending to pick an object up and
carrying it; two people holding hands; a talking mouth outside singing; a 180 deg turn on the spot with real steps; a stepped
90 deg corner; idle foot replants and weight shifts; eyes-first-then-head looks.

## Changes made for ep 59 (all additive; ep 58 unchanged and re-checked)
- `human/Director.js`: actions `sit`, `pick`, `talk`, `hold`, `habitBlend` and their contact windows (backup `backups/Director.js.ep59-pre.2026-12-16`).
- `human/HumanBody.js`: seated pelvis (`sitPelvis`), robe back/front/side panels on the seat (only while seated), habit `lap`
  (`lapY`), opt-in `habitReach` (unused in the end), habit blend (backup `backups/HumanBody.js.ep59-pre.2026-12-16`).
- `SceneEngine.js`: one import, one opt-in branch (`setting.humanTest59`), the flag in the stage list (backup
  `backups/SceneEngine.js.ep59-pre.2026-12-16`; the ep 58 branch is byte-identical).
- motion-qa: adapter `humantest59` registered; `metrics.mjs` treats seated frames (adapter field `seat`/`sitting`) as seated: no
  standing balance check and hip abduction measured out of the sagittal plane (ep 58 sends no seated frames, its report is unchanged;
  backup `backups/motion-qa-metrics.mjs.ep59-pre.2026-12-16`).
- Arms too wide (both films): the forearm clearance pad (`0.105 x height/1.5 + padExtra`) pushed resting hands 30-55 cm out from
  the hips. Ep 59 sets `padExtra -0.05` per person (stage-local); hands now 12-43 cm out. Ep 58 still uses +0.02 and still shows the
  wide arms.

## Open problems (honest limits)
1. Mary's first step from standing scrapes the rear toe 7-8 mm backwards in the lift-off frame (0.23 m/s for one frame; FootLock
   toe blend on her short foot). Ep 58 has the same single-frame events (20/32 "slide episodes, 0 of 2+ frames").
2. Cloth cannot drape: seated, the robe panels hang through the seat (hidden inside the box seat) and the thighs push through the robe
   at the hip crease (5-6 cm). A skinned robe needs a seat-aware cloth or corrective shapes.
3. Mary's right forearm turns 29.7 deg in one frame during the lay (motion-qa high); scene 11 hold in/out 27-34 deg frames.
4. Resting arms are still pushed out by the forearm clearance on these round cartoon bodies (Joseph worst); ep 58 unchanged.
5. In scene 11 (b) Mary's face is 3/4 at best while she looks at Joseph (big veil); scene 9 starts with Mary's back to the lens.
6. Medium motion-qa findings (194): small discontinuities (89), eye-before-head (25), missing eye contact (22), joint limits (20).
