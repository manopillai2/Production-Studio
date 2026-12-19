# Proposed INDEX.md rules (validation stream, ep 61 v2, 17 Dec 2026)

Proposals only: INDEX.md is at its 60-rule limit and the lead edits it. Each new line is under 420 characters and is paid for by a
merge, so the count stays at 60.

## 1. New rule GATE-03 (V1 validation), made room for by merging GATE-01 + GATE-02

Proposed GATE-03 (check,rework,final):

```
- [GATE-03] check,rework,final | process | Before a delivered preview run `node tools/checks/v1-validation.mjs <ep>` on the draft: movement, foot sliding, clipping, attachment, gaze, animals, faces, contact, with numbers and times. Mandatory from ep 62 (or `v1Validation: true`); older films: advisory. Fix every high finding or say why; numbers never replace the strips. More: tools/checks/v1-validation/README.md.
```
(415 characters.) The preview learnings gate and release-gate.mjs already enforce a current report, so the rule says what the tool
checks and when to run it.

Merged GATE-01 + GATE-02 (frees one slot):

```
- [GATE-01] check,final | process | All gates run on the draft before the delivered preview: `check-all.mjs <ep>` (quality, clearance, motion, clipping, motion QA, V1 validation) plus obstruction, hand-head, hand-body, lips, hiding, framing; fix faults, do not list them. Last, on the final direction, re-run hiding, foreground and anatomy, then watch the MP4 as a viewer. More: export.md "Santa V3".
```
(400 characters.) Nothing is lost: GATE-02's re-run and the viewer watch are its last sentence. "After delivery nothing is fixed
without feedback" is already process practice. The lead decides whether to keep it.

## 2. A merged walking rule: MOVE-02 + MOVE-10 (frees one slot for rule 3)

```
- [MOVE-02] build,check,rework | movement | People move from the feet up: step length from the leg (Froude), age-right capture played at 0.9-1.1x (never speed-scaled), planted foot drifts <= 1 cm and turns flat <= 10 deg, pelvis turns and bobs, heading <= 95 deg/s, walkers face travel, kneel/crouch = knees bend with the hips, offset people. Check: v1-validation movement + foot-sliding. More: movement.md "Ep 61 v2".
```
(418 characters.) This keeps MOVE-10's feet-first content and MOVE-02's limits, adds what ep 61 v1 showed (adult clips played at
x1.28-1.54 for children, children's steps 1.7x their leg prediction, toes skidding, flat-foot spins) and points to the
automatic check. MOVE-09's walk and turn limits are also here, so MOVE-09 could drop "walk <=0.6 m/s and turn <=95 deg/s" if
the lead wants more room.

## 3. New rule MOVE-16 (contact and attachment), using the slot from merge 2

```
- [MOVE-16] build,check,rework | movement | A declared touch or hold puts the palm on the surface: gap <= 1.5 cm, never inside more than 1.5 cm, no hover; carried objects move with the hand in the same frame; put-down objects rest on what is under them; a carried baby's head is supported (forearm or palm <= 8 cm). Out of reach: move body or object. Check: v1-validation contact + attachment.
```
(393 characters.) Source: user item 3 ("hands hovering above the baby", "floating objects and incorrect attachment points") and ep 61
v1 measurements (palms 7-33 cm off declared targets, Teo's toy 4-7 cm outside his hands, loaf 4 cm above the manger).

## Not proposed (already covered)
* Gaze and face (user item 4): FACE-02 already says "Eyes look at the task or partner". The V1 validation measures it (gaze.mjs,
  faces.md "Ep 61 v2"). No new line, but the lead could add "Check: v1-validation gaze + faces" to FACE-02 if it fits.
* Animals (user item 6): MOVE-06 is about pets' walks. If there is room, add "paws planted, breathing, no static pose, head <= 90
  deg" with a pointer to animals.mjs.

Net count: +2 new (GATE-03, MOVE-16) and -2 by merging (GATE-01+02, MOVE-02+10), so INDEX.md stays at 60.
