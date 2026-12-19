# Ep 60 Ringa Ringa Little Roses: execution log
- 2026-12-16/17 Intake: song copied to storage/media/songs/ (original untouched in Downloads); LYRICS.txt, BRIEF.md. Tempo ~123 bpm. Word timing: faster-whisper installed to %LOCALAPPDATA%\bm-pylibs (pip hangs here; wheels downloaded and unzipped), run with PYTHONPATH and tools/local-ai/.venv python. Verse 2 lines 3-4 not recognised: ESTIMATED at 4.1 s spacing (music/timing.json).
- Creative plan: Opus (claude-opus-5-5 requested via general-purpose agents following the creative-director definition, because the named agent was not registered in this session). Pass A PLAN.md; pass B PLAN-B-performance.md; pass C PLAN-C-camera-light.md. Sonnet draft kept as PLAN-sonnet-draft-NOT-THE-PLAN.md. Meshy: 0 calls, 0 credits.
- Decisions by main session: accepted B's 7 refinements and C's R1-R9 (recorded in the plan files).
- 2026-12-17 Episode 60 created in the studio via the :5198 API (no restart; DB backup backups/studio-before-ep60-2026-12-17.sqlite): song master audio 418, lyrics 81 approved (user's lyrics), line timing saved but NOT approved (estimated lines). Look: storybook sky, hq true.
- Learnings: brief plan,assets,build read; gate currently FAILS by design until applied-v1.md is filled before the delivered preview.
- Next: spring outfits + cast build (new folder storage/media/episode-60-cast/), show re-dressed cast to the user (CAST-03), opt-in engine actions on child rigs with frame strips (MOVE-11), Rose60Set + butterflies, measure verse 2 L3-L4 onsets, direct-shots, check-clipping, one delivered preview v1.

## 17 Dec 2026: drafts 1-4 and the clipping gate
- draft-1 watched (contact sheets + strips): Bea blocked the lens in shots 2/5/9, shot 11 behind the pair; fixed in direction.mjs; shot 11 then sat inside a bush, moved to SE.
- Performance: jump now 11-12 cm foot clearance, spins staggered 360, squat 38-40% of standing height (kneeHold), hands-in-body and foot slide measured in node.
- Clipping gate (real): 142 -> 83 -> 77 -> 81 -> 55 -> 51 -> 44 visible. Fixes: Rose60Body keep-out (arms), bench depth/backrest/hip height, benchLegs, flower-pot border moved, grass tufts out of corridors, stones thinned, Biscuit D2 mark, butterfly nose point/bind window, 14 garment contacts declared.
- Open: floor-sit/twirl leg overlaps need a library pose change; pull-up clasp; head-head 33.4; crane wave hands. Foot slide at baseline (Pip 21, Teo 31, Ama 31 frames over 6 cm/s; Ama 79 cm/s spike at 105.5 s).
- Shared dist-manger was rebuilt 6 times by this session; ep 61 session also rebuilt it (messages exchanged).

## 17 Dec 2026: relaxed-tempo tuning draft-6 (user request)
Rose60Lab.js TUNE (backup backups/Rose60Lab.js.20261217i): amp 0.75, idle 0.5, upper-body low-pass, idle rate 0.8, per-child variation, rest beats. Overrides rule 13 (never damp) for this draft on the user's instruction. Low-quality draft only (draft-6.mp4). Clipping gate and amplitude ratios NOT re-run.

## 17 Dec 2026: draft-9 (review of draft-8)
- Tuning moved to shared opt-in `client/src/engine/human/MotionTuning.js` (per-class multipliers, breathing, weight shift, shallow rests, no global smoothing). Effective (measured, `tune-measure.mjs`): idle amp 0.54-0.64, walk 0.88-0.94, dance 0.83-0.93, gesture 0.72-0.77; cycles/s 0.72-0.93 of raw (not 0.70 everywhere).
- Butterfly: perch binding with clearance along the animated head (approach 1.1 s, depart 0.9 s, 0.18 m); the BF1/head fault is gone.
- Cameras: shots 28, 29 and the crane (pitch 43-50 deg) re-lensed (direction.mjs, backup direction60.mjs.20261217e).
- Lower body (PERFORMANCE agent): new opt-in `human/LegSlim.js` (thigh/shin/foot narrowing on cloned geometry), step-turn twirl, foot spacing, crane wave one arm each.
- Real clipping gate: FAIL, 28 visible (0 high, 6 medium, 22 low). Foot slide (frames >6 cm/s) Nico 1, Pip 7, Teo 23, Ama 1, Bea 7 (baseline 4/36/29/31/9).
- NOT done: interactions at 31-35 s and 79-83 s, locomotion review (40-47, 49-52, 68-70, 113-117 s), full 130 s watched at normal speed (only 12 fps strips of 4 segments).

## 17 Dec 2026: draft-10 (dance mechanics only, from the draft-9 review)
- New opt-in `client/src/engine/human/DanceMechanics.js` (hip/spine twist and side bend x0.5, knee hinge +-4 deg, ankle twist +-8 / inversion +-8 / flexion +-35 deg, pelvis weight shift), wired in Rose60Lab.danceMechanics(); backups Rose60Lab.js.20261217n/o, Rose60.js.20261217i.
- Twirl step-turn: a plant every 30 deg (was 60); dance feet (ring steps, twirl) clamp the ankle yaw to +-25 deg of body heading (Rose60Lab DANCE_STEP).
- Isolation proof (dance-isolation.mjs): only 40.1-47.7, 54.7-57.3, 87.5-90.5, 119.8-124.3 s change; Granny and Bea unchanged. Measures: dance-measure.mjs.
- Real clipping gate: FAIL 28 visible (0 high, 6 medium, 22 low), same as draft-9. Foot slide, amplitude check and full 130 s watch not re-run.

## 17 Dec 2026 - back to the original stage motion (drafts 11-16), user feedback round
- User dropped the Motion Lab for ep 60: `direction.mjs` no longer sets `rose60Move: 'lab'`, so the shots run on `Rose60Stage` (Rose60Lab, MotionTuning, DanceMechanics, LegSlim stay in the tree, unused by ep 60).
- Bench seating (root cause): `hipSeat` used `A.thighR` (the skirt bulge, 19 cm for Granny) so the pelvis floated 13 cm too high and the legs ran straight down through the plank. Now `min(thighR, 0.09)`; bench-seated feet go to thigh length + 0.05 ahead with the shins hanging; seat points moved 0.2-0.3 m forward onto the plank (Granny local (0.45, 0.05), Bea (-0.55, 0.05)); front apron removed from the bench. Checked with `seat-probe.mjs` (bench-local knee z 0.25-0.28 vs plank front 0.23).
- Resting arms: elbow bend (reach 0.86 / 0.85 of the arm instead of 0.935 / 0.925).
- Ring (40.3-47.5): closed circle of four (ama-teo join added, raised hold 0.12), turns clockwise 60 deg then back; steps gentle (max pelvis drop 5 cm, was 7 cm at a 110 deg turn). `ring-probe.mjs`.
- Joy: hops at 11.12, 47.0, 86.54, 124.3; sway span 71-78.5; roses carried at 7.2-12.6, 62.5-69.5, 90.2-95.8.
- Dog: stride 0.8 H, paw lift 0.09 H, body bob/roll, nodding neck. Ice-cream shop at (-1.2, -10.2). G/GL/W2 shot fovs x1.12.
- Backups: backups/*.20261217q, r, s.

## 17 Dec 2026 evening - feedback audit (drafts 12-23)
- Ring 40.44-46.9: full 360 deg turn of the closed ring; foot cadence 0.6 x BEAT (0.29 s) keeps pelvis drop <= 3 cm (probe: 0.6 -> 0.75 -> 1.0 x BEAT gave 3 / 4 / 7 cm). Ring faults gone from the gate.
- Seated adults: hands on the thighs ('lapHigh'); Granny's elbow mean 149 deg (was 158; her arms are 0.46 m, skirt pushes the hand out).
- Roses: windows 7.2-12.6, 25-31.5, 62.5-69.5; hidden near the face / forearm up; the 112-118 window gave 10 cm head hits and was removed.
- Gate (real, draft-23): 44 visible, 1 high (Bea hand/torso 9 cm at 23.1, hand on Nico's back), Granny skirt/bench plank 2.5 cm in ~29 ranges (not declared: needs the user's decision).
- Biscuit: posePup rewrite (agent); paw slide 74% -> 1% of frames (headless).

## Drafts 24-29 (opening ring, rose basket, low bench, zooms)
- Opening: Teo/Pip/Ama rotate holding hands 0.3-18.3 s around a rose basket at C; basket roses taken at ~21 s, tossed back ~39 s.
- Props -20% (scattered decorations by count), rainbow always on, bench lowered (seat 0.12 m, feet on grass), 10 shots tightened (fov x0.72).
- Gate draft-29: FAIL, 45 visible (0 high, 13 medium, 32 low). Open: Pip forearm/torso 33.5 s, Nico/Teo hands near heads 52 s & 79 s, Pip feet 117 s, Granny/Bea skirt-bench contact (not declared; user decision pending).
- Not done: full-length watch, 1-2 extra kids, learnings/dashboard/WIP updates. Duration this round ~25 min of source+render (peer 4K hold in between).
