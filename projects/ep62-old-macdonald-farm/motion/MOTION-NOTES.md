# Ep 62 MOTION notes (human clips for "Gate to Gate")

Status: ALL new clips below are "untested in the Lab; v1 is its first review". I did not render or watch 12 fps strips (contract: no Blender/GPU); checks were numeric only (listed per clip). Rules applied: MOVE-15 / MOTION-RULES 1-3 (no damping, lively clips, report amplitude), MOVE-02 (age-right playback 0.9-1.1x, never speed-scaled), MOVE-11 (strip review still owed), CAST-05 n/a here.

Build: `node projects/ep62-old-macdonald-farm/motion/build_f62.mjs [--bake-only] [ids]` (re-bakes from the already retargeted `tools/motion/build/retarget/*.json`; merges only `f62_` rows into `tools/motion/library/library.json` and `storage/media/motion-library/library.json`; dated backups `library.backup-<date>-before-f62.json`). All 7 clips are mirrored in `storage/media/motion-library/clips/`. No new CMU files were downloaded and no Blender ran. Credit line for the description: "Some motion data from mocap.cs.cmu.edu".

## New clips (7, all `inplace`, root displacement 0, 30 fps)

| Clip | Source (CMU) | Frames / s | Root | What it does | Numeric check | PLAN-B / PLAN.md use |
|---|---|---|---|---|---|---|
| `f62_elbow_flap` | 18_15 chicken dance 7.6-9.0 s, stretched 1.5x (x2.2 flaps/s), loop | 63 / 2.1 | 0 | elbows out at shoulder height pump up/down, hands at chin, 4 flaps; loopable | raw vs baked identical (no limiter fired); loop seam 14 deg vs max step 11 deg | T3 duck flaps (48.12-57.6, 54.30 mother-duck flap; children bigger), "Flapping wings". Hands-on-hips contact is NOT in the clip: PERFORMANCE adds a wrist offset layer to the hips. Stretch is the source's, not a runtime speed scale. |
| `f62_cheer_arms_up` | 79_69 very happy 2.9-4.6 s | 51 / 1.7 | 0 | both arms up into a V (wrists ~0.29 leg-lengths above the head), ~0.7 s hold, lower | wrist lateral raw 1.43/1.11 vs baked 1.47/1.09 leg (ratio 1.0); hips y 0.90-0.97 | V5 130.34 "children cheer with arms up", E3 "arms up on O" (36.92, 62.52 etc.), final chorus. Left toe reset by the shared anatomy clamp (calibration artefact, no motion lost). |
| `f62_cheer_arms_out_up` | 79_69 0.8-2.1 s | 39 / 1.3 | 0 | arms fling out wide at shoulder height then up over the head and drop | same source/pipeline as above | "big O" arms, final "Happy animals everywhere" 179.28; the arms-out part is the closest we have to the V5 "arms spread into the breeze". |
| `f62_open_arms_welcome` | 143_36 airplane 0.2-1.0 s | 24 / 0.8 | 0 | arms open wide to the sides from rest (wrists ~1.3 / 1.15 leg out) | raw vs baked wrist spread 1.33/1.15 vs 1.32/1.14 (ratio 0.99); right shoulder clamped to 40 deg on 24 frames (shared anatomy clamp, spread not reduced) | MacDonald's open-arms welcome (intro 2.0-3.6, C6 167.74 gather everyone, O5 beckon). Short: the source then breaks into a jog. Play as a one-shot then hold with an idle; stance foot lift up to 0.3 leg-lengths at the end (step), so cut the clip before 0.7 s for a planted welcome or let PERFORMANCE lock feet per stance. |
| `f62_hat_tip` | 80_27 5.2-7.6 s | 72 / 2.4 | 0 | right hand rises to forehead/hat-brim height (wrist at head height, forward of the face), ~1 s hold, lowers | wrist-above-head 0.02 leg raw = baked; left foot clamp 6 frames | T17 hat tip (202.5) and the 192-198 farewell. Hand-to-brim contact (0-1.5 cm) is a PERFORMANCE layer: wrist IK to the hat brim, hat attached to the head bone and handed to the hand during the tip (PLAN.md interaction 11). |
| `f62_hand_on_hat` | 40_10 19.2-22.0 s | 84 / 2.8 | 0 | right hand to the top of the head (wrist ~0.2 leg above the head, elbow out and up ~0.7 leg lateral), ~1.5 s, then drops | no limiter fired | "hand clamped on his hat" in the gust 136.9-139.5. Needs IK to the hat top; `armClear` for the round body, the elbow flares wide. |
| `f62_belly_laugh` | 79_70 laugh 1.2-4.6 s | 102 / 3.4 | 0 | bent forward, both hands low at the belly, then up with the head back | left hand clamped 1 frame; hips y dips to 0.82 | C3 belly laugh (84.6, 3 bounce cycles, farmer), TODDLER's first big laugh (84.25), V4/V5 laughs. Library `laugh` (5.9 s) is the longer version of the same source. |

Amplitude: no baked clip is damped; baked/raw wrist spread and reach ratio 0.99-1.02 on all clips measured (cheer, welcome, hat tip). The only shared-pipeline edits are the anatomy clamps shown above (toe calibration resets, one hand frame, 24 right-shoulder frames) and the foot plant (stance drift 0.8-4.7 cm in the source -> 0 after plant). This builder added no smoothing.

## Reuse from the library (no new clip needed)

| Need (PLAN.md MOVEMENT REQUIREMENTS) | Library clip(s) | Note |
|---|---|---|
| walk, stop, turn | `walk_childish`, `walk_happy`, `walk_shy`, `walk_hand_hold`, `walk_brisk`, `walk_normal`, `m61_toddler_walk`, `start_walk`, `stop_walk`, `turn_in_place_90_*`, `walk_turn_smooth_90_*` | children: age-right clips at 0.9-1.1x; TODDLER `m61_toddler_walk` (0.63 s loop, 0.94 leg/s). Speeds per PLAN-B gates: toddler <= 0.45 m/s. |
| crouch and pick up | `squat_pick_up`, `squat_place_down`, `m61_lean_pick_low`, `r60_squat_rise`, `lean_pick_up` | grass tuft 23.2-24.2, ball 158.6 |
| crouch to an animal / child | `m61_crouch_to_child`, `m61_crouch_greet`, `kneel_inspect_ground`, `crouch_inspect_ground_b`, `kneel_down` | knees >= 50 deg; farmer crouch to TODDLER 32.2-33.0 |
| small two-foot jump | `r60_jump_land`, `r60_jump_forward_small`, `r60_hop_happy` (loop 1.6 s), `r60_jump_big` | |
| bottom wiggle | `r60_wiggle_bottom` | T5, 79.88-81.58 |
| clap on the beat | `r60_clap_beat` (2.0 s, ~120 bpm; song is 150 bpm: beat 0.40 s = 2 claps per 0.8 s, play at 1.0x of two clip claps per bar or loop 1.25x only inside 0.9-1.1x, check) | T14 claps 172.6-177.64 |
| wave | `wave_big`, `wave_short`, `wave_hello` | T15 |
| point | `point_direction` (point at 4.5-5.4 s) | |
| side-steps | `r60_sidestep_R/L` | E-I-E-I-O side-steps, V5/V6 |
| staged sit on the rock and rise | `r60_sit_ground_down`, `sit_chair_down` / `stand_up_chair` etc. | rock height needs a check per MOVE-03 |
| arms-out "wind" with travel | `airplane_play` (walking, 0.56 m/s, ~99 deg turn, arms out and banking) | for the stationary sway see Missing |
| hold / comfort / pat | `comfort_hands_on_shoulders` (22_05), `shelter_child` (22_10), `handshake` | hand on shoulder = T2; pat |
| laugh (long) | `laugh` | |
| give / receive | `m61_give_object_*`, `m61_receive_object*` | tuft onto palm, ball |

## Missing (no mocap; closest clip and the layered correction PERFORMANCE must use; nothing damped or invented here)

| Missing | Closest | Layer for PERFORMANCE |
|---|---|---|
| uphill / downhill walk (O4 hill 95.78-101.56, hill centre (3.6, 0, -7.6), slope up to ~25-30 deg by the cosine fall-off) | `walk_childish` / `walk_brisk` | no slope mocap exists in the pulled CMU set. Keep the walk as captured; pelvis y follows `ground(x,z)` under the stance feet, foot IK to the ground function, small trunk pitch lean (+/- 5 deg) as an added layer. Not a damp of the swing. If the slope exceeds the leg IK range the shot must change (CLAUDE.md rule 13). |
| stomp (Teo in the puddle, farmer boot stamps T7 88.6-90.5) | `r60_jump_land` (two-foot landing = stomp impact), `r60_hop_happy`, 49_02 has single-foot hops but no stamp | no stomp trial in the library. Farmer lift-and-place: `r60_sidestep` stance + Lab idle leg lift via leg IK (lift 0.10 m, place on the puddle surface, `ground()` y + puddle offset). Children: `r60_jump_land` played with the sole on the puddle plane at the landing frame. |
| arms-out sway with planted feet (wind, V5 121.2, 136.86) | `f62_cheer_arms_out_up` first 0.4 s then hold, `airplane_play` | The only arms-out source (143_36) is a jog; I baked it (`f62_arms_out_sway`) and REJECTED it because the feet step in place (lift 0.38 leg-lengths, floating). Use `f62_open_arms_welcome` frame 0.8 s held as a pose over a Lab idle (hips and spine sway from `idle_stand_*`), shoulders at +/- 90 deg abduction layered. |
| front hug (hug from the front at a crouch, final 204.3-208.3 arm round TODDLER) | `comfort_hands_on_shoulders` (22_05), `shelter_child` (22_10) | CMU has no hug. Use `shelter_child` for the crouch and arm wrap, hands side by side (MOVE-13), hand on his far shoulder gap <= 1.5 cm via arm IK. Needs a Mixamo/keyframed hug if the shelter clip fails the look. |
| stroke an animal (T1, T9, T13, wool 112.0-115.0) | `kneel_inspect_ground` / `m61_crouch_to_child` | palm path layer: two strokes of 0.12-0.20 m, snapped to the posed mesh at 0.4-1.0 cm; the body clip supplies the crouch/lean, the hand path is animation-layer (surfaceSnap). |
| pat (24.06 tummy pat, Ama on Biscuit 32.2-33.4) | `comfort_hands_on_shoulders` / `kneel_inspect_ground` | same hand-path layer, 2 short pats 0.04 m. |
| roll a ball (163.0) | `squat_pick_up` + `squat_place_down` | no roll trial; pick-up from the library, the roll is the release of the held ball with a forward hand sweep (layer on the right arm) and ball physics in PERFORMANCE. |
| gate push / pull (T12 147.6, 151.5-152.7, 193.0-195.0, 199.5-202.0) | `carry_heavy_box` (79_25 push-like two-hand forward reach), `point_direction` | no push/pull trial. Hand stays on the rail (gap <= 1.5 cm), the gate rotation follows the hand path (PLAN-B T12); body: lean/step from `start_walk` + a one-arm forward reach layer. |
| hand on heart (T16 188.82-190.5) | `talk_explain` / Lab idle | no clip; one-arm layer, hand 1-3 cm above the cloth. |
| hands on hips, hands on knees (duck flap base, snuffle bob) | `idle_hands_on_hips` (hands on hips), `crouch_inspect_ground_b` | contact declared in PERFORMANCE; elbow abduction 20-45 deg from `f62_elbow_flap`. |
| gallop in place (T10 131.12-140.66) | `r60_hop_happy` loop 1.6 s (not on the quarter note: want 2.8 Hz = 0.36 s per step) | `run_jog` (0.73 s loop, in place via `inplace` impossible: it travels) is the nearest; or hop loop at 1.0x with knee lift layer. Not solved here: needs a Lab test. Cut-first candidate. |
| cheer for children vs MacDonald | clips are adult-captured | same as every film: no child mocap exists. |

## Open items (honest)
- Nothing here has been watched as 12 fps strips. Strips of the 7 new clips and a Lab test with the real Ama/Pip/Teo/Nico rigs are the first review (MOVE-11, MOTION-RULES 4/6).
- `f62_open_arms_welcome` is 0.8 s; `f62_hand_on_hat` and `f62_hat_tip` need a wrist IK to the hat before they read as a tip.
- I did not run `tools/motion/scripts/validate.mjs` because it rewrites the shared `VALIDATION.md`; the lead can run `node tools/motion/scripts/validate.mjs f62_elbow_flap f62_cheer_arms_up f62_cheer_arms_out_up f62_open_arms_welcome f62_hat_tip f62_hand_on_hat f62_belly_laugh` when convenient (check the script first: it may overwrite the whole file).
