# Ep 61 MOTION notes (17 Dec 2026, MOTION builder)
Every clip below is **untested in the Lab; v1 is its first review** (rule 6 could not come first: the user asked for v1 without stopping). Nothing here was watched as moving frames yet (rule 4): only numbers. No previews, servers or builds were run.

## Files
- `manifest61.mjs`: the m61_ entries (the shared `tools/motion/scripts/manifest.mjs` was NOT edited). `bake61.mjs`: bakes them with the library's own `bake_clip.mjs` into `tools/motion/library/clips/m61_*.json` and writes `pending-entries.json`.
- `add-entries61.mjs`: added the 10 entries to `tools/motion/library/library.json` and its browser mirror `storage/media/motion-library/library.json` by an exact-match edit of the closing tail after a fresh read (101 -> 111 clips each; every existing byte checked unchanged). Dated backups: `library.backup-2026-12-17T05-15-29-before-m61.json` beside each file. Clip files copied to `storage/media/motion-library/clips/`.
- `measure61.mjs` + `measure61.json`: validation on the real rigs (the library's `validateClip`: foot slide, knee/elbow hyperextension, limits, seam) plus speed in m/s, arm swing, twist, head/pelvis bob. `survey61.mjs`: source survey. The Lab's own `projects/human-motion-lab/survey.mjs` was also run after the merge (it picks up the new loops).
- New raw CMU sources (GitHub mirror una-dinosauria/cmu-mocap, no login, CMU licence as `tools/motion/raw/cmu/INDEX.md`), copied to `tools/motion/raw/cmu/` and retargeted with `retarget_bvh.py --ids`: 136_27, 136_28 "Walk on Toes", 136_31 "Quail, quick little steps", 22_13 / 23_13 "A passes soda to B", 80_27 "setting glass of water", 80_07 "hanging picture" (136_28, 136_31, 80_07 surveyed, not used). `INDEX.md` (shared) not edited: the lead may add a "Round 3 (ep 61)" table.

## Units
Clip speed is in leg lengths (L) per second; m/s = L/s x the rig's leg length: Mary 0.465, Joseph 0.515, ama61 0.27, pip61 0.235, Teo 0.212 (ep 57 `teo.glb`: `teo61.glb` was not built yet). Arm swing = peak-to-peak sagittal upper-arm angle, deg (Lab survey metric; walk_brisk 40, walk_slow 17 by this metric). Slide = largest planted-foot travel before FootLock, cm (gate 1.5).

## New clips (10)
| Clip | Source | Frames | Speed L/s -> m/s (Mary / Joseph / Ama / Pip / Teo) | Arm swing deg | Root motion | For (PLAN-B) |
|---|---|---|---|---|---|---|
| m61_tiptoe_walk | CMU 136_27 4.5-7.0 s, loop 2 strides | 75 (2.5 s) | 1.08 -> 0.50 / 0.55 / 0.29 / 0.25 / 0.23 | 13.0 (twist 11.7) | travel loop, straight +Z | 40.0-43.5 tiptoe to the door, 74.96 lead in, 277.96 tiptoe out (T6 context) |
| m61_toddler_walk | CMU 133_21 "Baby Styled Walk", loop 1 stride | 19 (0.63 s) | 1.48 -> Teo 0.31 (Pip 0.35, Ama 0.40) | 22.2, cadence 3.2 steps/s | travel loop | Teo's walks (<= 0.35 m/s gate met on Teo) |
| m61_toddler_walk_start_stop | CMU 133_21 1.6-5.6 s | 120 (4.0 s) | 0.86 mean -> Teo 0.18 | 36.6 | travel, 3.43 L forward, ends turned 20 deg | T11b 126.12 Teo's 3 steps forward; 157.8 / 194.86 single steps (cut) |
| m61_give_object_L | CMU 22_13 1.6-3.9 s | 69 (2.3 s) | in place | 74.5 (the giving arm) | inplace | T9 Pip -> Mary flower, T10 Ama basket, T11b Teo toy lamb (giver) |
| m61_give_object_R | mirror of the above | 69 | in place | 74.5 | inplace | same, right hand gives (gesture hand = side of the target, MOVE-04) |
| m61_receive_object | CMU 23_13 1.7-4.4 s | 81 (2.7 s) | in place | 51.0 | inplace | T10 Joseph takes the basket, T11b Mary takes the toy lamb, T9 Mary's acceptance |
| m61_receive_object_L | mirror of the above | 81 | in place | 51.0 | inplace | same, left hand first |
| m61_place_on_shelf | CMU 80_27 0.9-3.6 s (standing, set a glass on a raised surface) | 81 (2.7 s) | in place | 95.0 | inplace | T10 116.08 Joseph sets the basket on the ledge (hand reaches 1.13 m on Joseph: ledge 0.9-1.1 m fits); T9 98.62 flower on the rim; T11b 130.84 toy in the hay; base for T3 lay (see below) |
| m61_crouch_to_child | CMU 139_25 1.0-4.05 s (first part of point_direction, no point) | 92 (3.07 s) | 0.22 (one step in) -> Joseph 0.11 | 53.2 (twist 45.9) | travel, 0.67 L forward, turns -14 deg | T8 Joseph's crouch-welcome, T5 Mary's crouch (legs/trunk; arms from hold_baby_idle), T17 Pip's crouch by the kitten. Hips go down 0.21 L (Joseph 0.11 m, Pip 0.05 m) |
| m61_lean_pick_low | CMU 69_73 2.1-4.2 s (waist lean, free leg lifts behind, knees nearly straight) | 63 (2.1 s) | in place | 126 (the reaching arm) | inplace | T1 20.38 Pip picks the flower without kneeling or deep crouch |

## Validation (measure61.json, before FootLock)
All 10 clips pass every gate on Mary and Joseph (slide max 1.05 cm, no hyperextension, no limit, no NaN; loop seams pass). On the child rigs everything passes except **m61_crouch_to_child: slide 1.64 (Ama) / 1.78 (Pip) / 2.04 cm (Teo)**, the same as the existing `point_direction` (1.78 on Pip): the clip is baked on Mary, so FootLock per character must pin it (FORMAT.md: "FootLock must still run per character").
- m61_tiptoe_walk: heels never touch (contacts are 0.5 = ball pivot all clip); heel lift 6.5 cm on Mary, 3.3 cm on Pip. One fast push-off flick of the left foot (43 deg, 978 deg/s at frame 22), present in both takes (136_27 / 136_28): looks like the real toe-off, to be watched in strips.
- m61_toddler_walk: one stride only (0.63 s); seam 12.9 deg against an in-clip step of 14.0 (passes, but watch the seam in strips).
- m61_lean_pick_low: on Mary the right wrist reaches 0.145 m above the ground, so the hand needs arm IK to the stem grip point (T1 gate 0.00-0.02 m). The head drops a lot (48 cm on Pip): it is a deep waist bow, not a crouch.

## Reused library clips per action (no new clip needed or none possible)
Measured with the same script (Mary / Pip m/s, arm swing deg):
| Need | Clip | Numbers | Note |
|---|---|---|---|
| Children's walk (Ama, Pip) | walk_happy | Ama 0.39, Pip 0.34 m/s; swing 42.8; head bob 4.8 cm (Mary) | liveliest under the 0.45 cap (rule 3) |
| Children's walk, alternative | walk_childish | Pip 0.18 m/s; swing 35.1 | slower, bouncy |
| Ama with Teo by the hand (15.2-43.5, outro) | walk_hand_hold | Ama 0.29 m/s; swing 124 (the free arm) | NOT a loop (one stride, FORMAT.md 5) |
| Adults' walk | walk_brisk is liveliest (swing 40) but **0.53 m/s Mary / 0.59 Joseph, over the 0.45 adult cap**; walk_normal 0.45 / 0.49 (swing 22); under the cap with swing: walk_childish 0.35 / 0.39 (swing 35), walk_shy 0.31 / 0.34 (swing 30, head down) | conflict between rule 3 and the PLAN-B speed cap: the PERFORMANCE builder / lead must choose; never slow the playback |
| Mary carrying the baby (0-13.5) | walk legs + hold_baby_idle arms | as Lab test 14 | |
| Starts, stops, turns | start_walk, start_walk_b, stop_walk, stop_walk_b, stop_walk_slow, turn_in_place_90_L/R, turn_180_L/R | | 2-step stops (MOVE-10) |
| Standing habits, weight shift, lullaby sway | idle_stand_a, idle_stand_b, talk_listen_idle | | |
| T14 look up ("stars") | Gaze head layer (pitch >= 20) on the idle; curious_lean_reach for an adult's reach up (head up 62 deg) | curious_lean_reach hand reaches 0.91 m on Pip: over the child hand limits, adults only | no "look at the sky" mocap exists |
| T19 waves | Teo: wave_hello (hand peak shoulder + 0.25 m on Mary = about + 0.11 on Teo); Ama: wave_short (+ 0.10 on Mary, about + 0.05 on Ama); Pip two-hand: wave_big (both hands up, + 0.4 m on Mary = + 0.2 on Pip, over her + 0.12 limit) | wave period 0.25-0.26 s per back-and-forth (PLAN-B asks 0.35 s) | no child performer in CMU; count waves instead of slowing the clip |
| T5b mother's bow, thanks nods | bow (first part) or Gaze | | |
| Break 3 yawn (Teo) | stretch_yawn | | mouth small per PLAN |
| Teo's silent laugh / joy bounces | laugh, happy_bounce (cut short) | | |
| T18 Ama's arm round Teo | shelter_child / comfort_hands_on_shoulders (one arm) | | no lean-on-someone clip |

## Missing: no mocap exists (closest clip + the layer the PERFORMANCE builder must add; never a damped procedural replacement)
- **Rocking a manger**: no CMU trial ("rock" finds only a playground rock-back). Closest: idle_stand_b (weight shifts) with both hands on the rim by hand IK (contact points), the rock carried by the clip's own pelvis sway; Mary's lullaby rock in arms: hold_baby_idle (its cradle-rock section).
- **Laying a baby down (T3, T4 reverse)**: no trial. Closest: m61_place_on_shelf (standing reach forward, release, withdraw; hand reaches 1.00 m on Mary, the hay top is about 0.70 m) for the body and timing, both hands by IK to the baby's gripBack / gripBottom every frame; lift = hold_baby_idle (takes a baby into the arms). Bow stays <= 0.3 rad: the clip is standing (head bob 1.3 cm), so no extra bend is added.
- **Looking up at the sky**: no trial. Gaze layer (head pitch >= 20 deg, chest 40%) on the current clip.
- **Child wave / child or toddler walk by a real child**: CMU has adult performers only (MOTION-SOURCES.md). m61_toddler_walk is an adult acting a baby walk; the waves are adult waves.
- **Two-hand handover**: the CMU pass is one-handed (22_13 / 23_13; the receiver's second hand joins). PLAN-B wants both hands: the second hand goes on the object's grip point by IK, 0.09 s late (person gate d).
- **Tiptoe with lively arms**: the only tiptoe walk capture (136_27) swings the arms 13 deg (136_28: 8.5, dropped). That is the capture, not damping; tiptoeing people carry their arms. If it reads stiff in strips, the alternative is walk_sneak (14.8, crouched, head down 32 deg) or walk_childish at the doorway.
- The hush, the hand on the heart, the linen spread and pats, the pat on the dog, the lean on Ama: gesture layers over the idles (no CMU trial).

## Logins / purchases
None used. Mixamo would cover hug, cleaner waves and pick-ups (MOTION-SOURCES.md 6) but needs the user's Adobe login: not done.

## Not done / uncertain
- Not watched as motion (no strips, no Lab test): rule 4 / 6 are still open for all 10 clips.
- teo61.glb missing: Teo numbers use the ep 57 teo.glb (same identity).
- Amplitude ratio played vs raw (rule 2) is the PERFORMANCE builder's `amplitude.mjs`; the raw values above are its reference.
