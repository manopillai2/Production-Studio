# Ep 63 motion notes (MOTION builder, 18 Dec 2026)

All new clips are baked by `motion/build_s63.mjs` from CMU sources that were already retargeted (`tools/motion/build/retarget/*.json`), through `bake_clip.mjs` (foot plant, root extraction, limits): no Blender run, no new download. Licence as every CMU clip (free for commercial use, no resale). Backups: `tools/motion/library/library.backup-2026-12-18-before-s63.json` and `storage/media/motion-library/library.backup-2026-12-18-before-s63.json`. Only `s63_*` rows were added (library 128 -> 132 clips, mirror too, clip files in both `clips/` folders). No time-scaling beyond the two `stretch` clips (tempo only, amplitude unchanged); no damping anywhere. EVERY new clip: untested in the Lab; v1 is its first review. 12 fps front/side strips were NOT watched (no render/GPU allowed in this pass); only `validate.mjs` numbers exist (all 4 PASS: stance 0.0 cm, no limit breach). Numbers are not proof (MOVE-15).

Speeds below are in leg lengths per second; multiply by the measured toddler leg (about 0.38-0.40 m for 0.90 m, take it from CHARACTERS' CAST.md) for m/s.

## New clips (s63_*)
| Clip | Source | Frames (30 fps) | Speed | Arm swing / amplitude | Root motion | PLAN-B action |
|---|---|---|---|---|---|---|
| `s63_toddle_quick` | CMU 142_14 "Rushed", 9.97-11.5 s, loop (2 strides, L foot) | 46 (1.53 s) | 1.02 leg/s (about 0.40 m/s; play 1.1x = 0.44) | rushed-walk arms, elbow 21-104 deg; raw amplitude played 1.0 | straight, 1.57 leg units per loop | toddle-run 112.72-116.44 (alternative to `m61_toddler_walk`, see below) |
| `s63_wave_sleepy` | CMU 111_37 wave, 0.1-2.6 s stretched 1.7x in time | 128 (4.27 s) | in place | wave arm, elbow 29-132 deg; raw 1.0 | none | 149.34-152.04 goodnight, 2 slow cycles |
| `s63_yawn_slow` | CMU 141_13 stretch+yawn, stretched 1.4x | 122 (4.07 s) | in place | arms up and out, elbow 21-150 deg; raw 1.0 | none | 144.78-148.36 stretch peak 147.18; silent yawn 171.6-173.4 (use the head-back part only, mouth by PERFORMANCE) |
| `s63_tap_reach` | CMU 80_27 shelf reach, 1.2-3.4 s | 66 (2.2 s) | in place | arm reaches to chest height and back, elbow 31-112 deg | none | hat taps 56.5, 60.7, 62.3, 65.06, 66.24, 66.96 and 118.94 trunk touch (hand-on-surface by arm IK) |

## Reused clips (no new clip needed)
| Need (PLAN 2.12) | Use | Note |
|---|---|---|
| Toddler walk, start, stop | `m61_toddler_walk` (3.16 steps/s, 1.48 leg/s about 0.57 m/s), `m61_toddler_walk_start_stop`, `walk_childish`, `walk_shy` (child B), `walk_happy` (child A), `start_walk_b`, `stop_walk_b` | `m61_toddler_walk` already meets the toddle-run gate (0.5-0.6 m/s, 2.6-3.0+ steps/s): try it first at 0.9-1.1x |
| Turns | `m64_turn_90_quick_R/L`, `m64_turn_170_R/L`, `turn_in_place_90_R/L`; head, then chest, then feet | |
| Two-footed hop (at most 5 cm) | `r60_hop_happy` (loop), `r60_jump_land`, `r60_jump_forward_small` (18.2 "meadow") | adult clearance is larger: PERFORMANCE scales the vertical hip travel by the measured leg ratio, never lowers the crouch depth (crouch flexion >= 50 deg) |
| Floor sit, lean back, get up | `r60_sit_down_wide`, `r60_sit_floor_wide`, `sit_floor_idle`, `r60_get_up_wide` | lean back on the lamb: see "No mocap" |
| Clap, wiggle, twirl, knee bounce | `r60_clap_beat`, `r60_wiggle_bottom`, `r60_twirl_wide_R/L`, `happy_bounce` | |
| Wave shy to big | `wave_hello`, `wave_short`, `wave_big` | |
| Give hat / receive | `m61_give_object_L/R`, `m61_receive_object(_L)` | grip points by IK on the hat brim |
| Hat on head, pat | `f62_hand_on_hat`, `f62_hat_tip` | |
| Crouch / squat / kneel | `m61_crouch_to_child` (Granny), `m61_crouch_greet`, `r60_squat_rise`, `kneel_inspect_ground`, `kneel_down` | |
| Point, spot the bunny | `point_direction` | |
| Cheer, arms-wide invite | `f62_cheer_arms_out_up`, `f62_open_arms_welcome` | |
| Peekaboo | `peek_a_boo` | |
| Granny seated | `sit_chair_idle(_b)`, `sit_stool_idle`, `talk_listen_idle` | |
| Idle | `idle_stand_a/b`, `idle_hands_on_hips` | desync at three levels (rate, offset, alternate) |
| Hold close (hug teddy) | `hold_baby_idle` (79_89, hands at chest) | |

## No mocap exists: closest clip plus the layered correction PERFORMANCE must use
Layers are additive offsets on top of the undamped clip, never a reduction of it. Each is untested in the Lab.
- **Toddler run / high-guard arms:** no toddler run mocap (CMU has only adult runs at about 3 leg/s, far over the 0.6 m/s gate). Closest `m61_toddler_walk` or `s63_toddle_quick`. Layer: shoulders abducted about +30 deg, elbows 90-110 deg, hands at chest height out to the side; bounce +1 cm on each step.
- **Wobbly stop / stagger after the twirl:** no clip. Closest `m61_toddler_walk_start_stop` end (or `stop_walk_b`, CMU 133_11 baby-styled stop). Layer: pelvis roll sway of 4-6 deg decaying over 0.6 s, one small catch step by foot IK on the beat. (A trial bake of the 56_07 "halt" window failed: bad root heading, dropped.)
- **Two-footed hop at toddler scale:** above; clearance 2-6 cm needs hip travel rescaled, see table.
- **Lean and backward steps (lean back from the lamb, step back):** none. Closest `r60_sit_floor_wide` (hands-behind lean) for the seat; for the standing lean-back use `idle_stand_b` plus a trunk pitch layer (0 to 55 deg over the hold 155.5-157.3, keep the hips on the lamb's fleece contact). Backward steps: not needed by PLAN 2.12; if a shot needs one, use `r60_sidestep_R/L` turned 90 deg or restage.
- **Pull up to standing on the lamb's fleece (40.46-44.4), drape over the lamb's back (33.4-35.5):** no mocap. Closest `r60_get_up_wide` (pull-up path) and `lean_pick_up` / `bend_pick_up` (forward lean); layer: both palms on the fleece surface within 1.5 cm by arm IK, trunk lean at most 30 deg (drape).
- **Hug teddy:** CMU has no hug trial (INDEX.md). Closest `hold_baby_idle`; layer: both palms to the teddy grip points, hands side by side never crossing (MOVE-13).
- **Blanket flap / spread and lay over:** none. Closest `carry_box_idle` (two hands at chest) for the held-spread pose plus a 2 Hz hand-height wobble layer of 3 cm (small, small amplitude, not damping) for the flap; laying over by Granny: `m61_place_on_shelf` forward-reach part, hands on blanket corners.
- **Lie down and settle:** none in PLAN 2.12 (the toddler leans on the lamb, no full lie-down). If wanted: time-reversed CMU 140_08 get-up-from-lying-on-back (the baker has no reverse option; not built).
- **Rub eyes:** none. Closest `peek_a_boo` (hands to face) for the hand path; at most 0.5 s, hands within 1.5 cm of the face surface.
- **Silent yawn:** `s63_yawn_slow` head-back part only; mouth by PERFORMANCE.
- **Animals:** sheep walk, trot, leap, pronk, prance, lie-down, head lift and bunny hop are procedural in PERFORMANCE (contract); no mocap used.

## Dropped trials
`142_06` Elated (cadence 1.26, near-zero speed after loop pick), `142_09` Joy (2.0 steps/s too slow for the toddle-run), `56_07` halt (root heading broke).

## Rule ids applied
MOVE-15 (Lab baseline, lively clips, nothing damped, strips owed), MOVE-11 (strips owed, listed), MOVE-02 (cadence/stride from leg length, play 0.9-1.1x, foot plant 0.0 cm), MOVE-04/13/14/16 (hand targets by IK on grip points, palm gaps in PERFORMANCE), MOVE-05 (blends), PROC-03 (notes), PROC-05 (no server, no GPU, no Blender), CAST-05 n/a (no new character).
