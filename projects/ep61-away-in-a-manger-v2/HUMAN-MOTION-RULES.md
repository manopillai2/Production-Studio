# Human motion quality: permanent rule (user, 17 Dec 2026), applies to ep 61 and every new project and rework
Why: on ep 58 the "natural motion" upgrade passed every numeric check (no foot slide, no locked elbows, no clipping) but the user watched it and saw a puppet. The cause was our own safety layers and judging by numbers and stills.

1. USE THE PROVEN BASELINE: the Motion Lab (`storage/media/motion-lab/`, `projects/human-motion-lab/`, `setting.humanLab`, `client/src/engine/HumanLab.js`, the Lab clips and locks) is the reference. Walk, run, sit/stand, carry, idle and gestures start from the Lab settings, not from the older ep 58/59 "natural" settings.
2. DO NOT DAMP THE MOTION CAPTURE: no limits, clearance padding, smoothing or clamps that reduce arm swing, torso twist, head bob, pelvis bounce or sway. Fix clipping by moving the arm or garment OUT of the way (slight outward arm angle, robe/cloak panels pushed out at the hip), never by flattening the swing. Report the played-vs-raw amplitude ratio per body group (torso twist, shoulders, arms, head, pelvis); well under 1.0 is a defect unless justified.
3. CHOOSE LIVELY CLIPS (e.g. walk_brisk, not walk_slow with 14 degrees of arm swing); state which clip and why.
4. LOOK AT THE MOTION: before any preview is delivered, watch the movement as 12 fps frame strips, front and side, every character type, and write down what was seen (good, still stiff, broken). Never claim "natural" or "improved" from stills or metrics alone.
5. SHOW THE MOVEMENT: full-body shots where the body is large enough to read; no far-away figures or figures hidden behind fences or props. If a shot hides the animation, change the shot.
6. TEST IN THE LAB FIRST: any new movement gets a short standalone test (low-res fine), the user's feedback, and only then goes into a film.
7. CHECK PER FRAME BY GEOMETRY: hands/arms through robe, cloak, tunic, hips, thighs; grips (fingers wrap, object fixed in the hands, no floating or sliding); feet sliding or floating; robes hiding legs so the gait cannot be read. Fix each without reducing the motion the user praised.
8. REWORKS: run the same Lab checks, show a before/after clip of the SAME moment at readable size, do not say "improved" until the user agrees; keep the delivered version unless asked (rule 0a).
9. HONESTY: report what was seen, not what the checks allow; state unsolved limits (eyes move only 3.5 mm, no hug clip, the baby is a rigid prop).
10. KEEP THE EXISTING RULES: engine changes opt-in per shot, dated backups of shared files, no 4K without explicit approval, no publishing, one heavy process at a time, never restart a studio server while a render runs, never change another session's files.

## What this changes in the ep 61 plan (Passes A, B, C must follow it; the builder checks)
- The children, Mary, Joseph and the pets start from Lab motion (HumanLab) with lively clips; Pass B's numeric speed caps (walk <= 0.45 m/s, tiptoe <= 0.30) are ceilings for the story, not a reason to damp swing: choose clips that read as natural at those speeds and compare played vs raw amplitude.
- Pass C's cameras: full-body, readable size for every walk and handover; no figures behind fences.
- Before the delivered preview: movement strips (12 fps, front and side) for every movement class (walk, tiptoe, crouch, handover, lift, wave, sway), a written seen-list, a Lab test clip of the new motions shown to the user first (rule 6), and the amplitude-ratio table.
- Mary crouching and lifting the baby, toddler walking, the handovers and the baby as a rigid prop: state each as solved or open (rule 9).
