# Ep 61 draft-11: stream JOSEPH-WALK (v2b-joseph), 17 Dec 2026

Brief (user): every other character's walking is fine. Freeze them. Fix only the father's (Joseph's) walking.

**Nothing here has been watched in a render.** Every figure is a node skeleton measurement. The stick-figure sheet was looked at.

## Timeline

- **18:07** Started. Read V2B-CONTEXT and LOG-locomotion.
  - Joseph walks twice in `Manger61.js` (`S.joseph`):
    - 70.2 s, a turn, then the walk 72.1-81.5 to JF (1:12-1:22)
    - 86.0 s, a turn, then the walk 88.0-97.0 back to JM (1:26-1:37)
  - There are no other Joseph walk events. The brief's 0:50-1:00 is not a Joseph walk: he stands at JM then.
- **18:08** New measurement script `v2/measure/jwalk.mjs`. It runs the full stage pose, or `--lab` for the captured pose only, per walk window. It reports:
  - arm abduction
  - each arm's sagittal swing (peak to peak, detrended)
  - correlation of each arm's swing with the opposite leg's fore-aft ankle offset (+1 = normal)
  - sleeve depth in the clothes
  - head bob and pitch
  - `--sheet` dumps joints for strips
- **18:09** Diagnosis:
  - **Splay:** the stage pose holds both upper arms 36-38° out (front view), in walks and idles alike. The raw capture holds them 4-7° out. The whole difference is the sleeve clearance against the cloak.
    - `v2/measure/jcloak.mjs`: the cloak is 26-34 cm from his body axis at hand height, all round, and open only at the front. The tunic is 19-23 cm.
    - His shoulder joint is 12 cm out and his sleeve radius is 9 cm.
    - With the clearance off, the sleeves sit 18-22 cm inside the cloak.
  - **Arm swing:** `walk_brisk` (CMU 81_04) swings the left arm 49-58° raw and the right arm only 23-25° (staged 67 / 39). The right arm reads held. The phase is correct: correlation with the opposite leg is 0.8.
- **18:11-18:13** Tried a lower clearance cap during his walks only. It was a faded ARM_ADJ row, set through a temporary hook. Gate replica, Joseph, 72-97 s, 4 fps:

  | cap per pass | arm abduction | gate result |
  |---|---|---|
  | 30° (current) | 36° | 0 hits |
  | 18° | 35.6° (two clearance passes per frame) | 0 hits |
  | 10° | 24° | 141 frames; sleeves 7.4-9.2 cm in the cloak |
  | 0° | 6° | 295 frames, 13.5 cm |

  **Not used.** The splay is what the cloak's real width requires. The hook and the fade code were removed, so `Manger61.js` is back to its original lines apart from one comment.
- **18:14** Measured the walk clips on Joseph, raw arm swing L / R in degrees peak to peak:

  | clip | left | right |
  |---|---|---|
  | walk_normal | 49 | 22 |
  | walk_relaxed | 49 | 22 |
  | walk_careful | 49 | 36 |
  | walk_brisk | 49 | 23 |
  | **walk_happy (CMU 142_08)** | 59 | 53 |
  | walk_fast | 100 | 75 |

  walk_happy's correlation with the opposite leg is 0.87 / 0.90. walk_fast is a fast walk and would be wrong for him at a slow pace.
- **18:15** `Manger61Gait.js` GAIT.joseph (v2b-joseph):
  - `walkClip: 'walk_happy'`, `cadence: 1.7` (102 steps/min, rate ×0.95), `strideL: 1.45` (×0.91 retarget)
  - **18:16-18:17** `counter` 0.7 → 1.5. With walk_happy, a counter of 0.7 gave a counter-rotation correlation of -0.07 / -0.02. 1.2 gave -0.35 / -0.26. 1.5 gave -0.48 / -0.39.
- **18:19** Strip `v2/measure/jstrip-76s-before-after.png`: 12 fps, 76.0-77.0 s. Rows: before side view, before front view, after side view, after front view. Blue is left, red is right.
  - Side view: the after rows show both arms swinging opposite the legs.
  - Front view: both before and after show the wide "A" splay of the arms. That is not fixed.
- **18:21** Log and learnings written.

## Before / after (final settings)

| measure | walk 1 (72-81.5) before → after | walk 2 (88-97) before → after |
|---|---|---|
| right arm swing p-p, staged | 38.6 → 56.7° | 38.6 → 58.5° |
| left arm swing p-p, staged | 67.0 → 64.7° | 67.2 → 64.9° |
| arm vs opposite leg correlation, L / R | 0.83 / 0.84 → 0.85 / 0.87 | 0.86 / 0.80 → 0.87 / 0.84 |
| arm abduction (splay), L / R | 35.8 / 37.6 → 36.5 / 36.2° | unchanged (cloak-bound) |
| chest/pelvis counter-rotation correlation (gait61) | -0.37 → -0.48 | -0.34 → -0.39 |
| chest vs pelvis yaw p-p | 19.2 → 22.2° | 21.8 → 19.2° |
| head bob | 6.3 → 5.4 cm | 6.3 → 5.6 cm |
| head pitch p-p | 9.2 → 7.3° | 9.0 → 7.4° |
| foot slide max per stance | 0.47 → 0.04 cm | 0.49 → 0.05 cm |
| cadence | 105 → 106 steps/min | 95 → 101 steps/min |
| stride (as fitted to the route) | 1.15 → 1.21 L | 1.43 → 1.19 L |
| knee peak in swing | 75 → 75° | 75 → 79° |
| **knee at mid-stance (worse)** | 20 → 30° | 21 → 31° |
| **pelvis roll p-p (worse)** | 6.9 → 12.0° | 6.6 → 12.6° |
| pelvis lateral travel | 11.9 → 11.7 cm | 4.9 → 5.2 cm |
| gate replica, Joseph, 69-100 s, 4 fps, declared skipped | 0 hits (72-97) | 0 hits |

- **Unchanged:** the crouch (83-86) measures the same: drop 19.3 cm, knee 124°. The turn leads are within 0.01 s.
- **Speed:** the Lab fits each walk to its route and `by` time, so the speed is still 0.50-0.51 m/s and the arrivals moved by at most 0.1 s: walk 1 ends at 81.62 (was 81.52), walk 2 at 97.03 (was 96.9).
- **Other characters:** GAIT rows not touched.
  - Mary's, Ama's, Pip's and Teo's gait61 lines agree with the end-of-v2 file `gait-after.txt`, except pelvis lateral travel 2.9 → 2.8 cm (Ama).
  - That difference is not from my edits, which touch only `GAIT.joseph`. Most likely another stream's change since the end of v2.

## Not done or open

1. **The robot "A" splay remains** (about 36°). It is forced by the cloak geometry, and lowering it puts the sleeves 7-24 cm into the cloak. Options for the lead or the asset owner:
   - narrow the cloak at hand height to about the tunic plus 1.5 cm (radius about 23-24 cm). That is predicted to save only about 6-8°.
   - put the sleeves under the cloak
   - a per-frame cloth push where the arm meets the cloak. This is the real fix and was not built.
2. **walk_happy is the children's capture.** Joseph now shares their mannerisms, at his own rate (×0.95 against ×1.28-1.54). It also brings a 12° pelvis roll and 30° mid-stance knee, against 7° and 20° before: a livelier, bouncier adult walk. Predicted, not seen.
   - Not damped, by rule.
   - An adult male capture with symmetric swing could be baked next. Retargets are already on disk in `tools/motion/build/retarget/`: 16_15 "walk", 143_32 "Walk", 141_19 "Walk", 69_01 "walk forward".
   - Their swing was not measured; there was no time to bake and register.
   - Revert is one line: GAIT.joseph back to `walkClip: 'walk_brisk', cadence: null, strideL: null, counter: 0.7`.
3. The stop/start still uses the shared start_walk_b / stop_walk clips. No Joseph-specific anticipation was added.

## Files

- **Edited:**
  - `client/src/engine/Manger61Gait.js`: GAIT.joseph (walkClip, cadence, strideL, counter), with a comment marked v2b-joseph
  - `client/src/engine/Manger61.js`: the comment on the ARM_ADJ joseph row only. No functional change.
- **Backups:** `client/src/engine/{Manger61,Manger61Gait,Manger61Lab}.js.bak-2026-12-17-v2b-joseph`. `Manger61Lab.js` was not edited.
- **New:**
  - `v2/measure/jwalk.mjs`, `jstrip.mjs`, `jcloak.mjs`, `jrows.mjs`, `jw-set.mjs` (sets the old hook's global, now unused)
  - `jgait-after.txt`, `jgait-c12.txt`, `jgait-c15.txt` (final), `jgate-before.txt`, `jgate-after.txt`, `jwalk-before.txt`, `jwalk-after.txt`, `jstrip-76s-before-after.png`
- **Learnings:** `docs/learnings/movement.md`, 3 bullets appended under "## Ep 61 draft-11 (17 Dec 2026)".
