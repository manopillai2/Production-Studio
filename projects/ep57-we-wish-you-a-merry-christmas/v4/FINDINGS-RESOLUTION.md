# Ep 57 v4: clipping fixes, INTERIM state (14 Dec 2026, paused for low memory)

NOT signed off: the studio gate run was stopped partway, no v4 draft was rendered or looked at.
Depths are from the v3 review mesh scan (every 0.1 s), v3 build against the last v4 build. Item ids A/B/C = v3/clipping-review/review-A/B/C.md.

## Root causes fixed
1. Spacing and set clearance: `Xmas57Space.js` walk solver (bodies, measured set outline, doorsteps, finale offset field).
2. Hands in heads: real head sizes including hair, hats and glasses (0.25-0.32 m, v3 assumed 0.19-0.21 m).
3. Arms through clothes: elbow swings out.  4. Heads lean out of others, furniture, props.
5. Hand-overs: `exchange()` finds a point clear of both heads, within both reaches, over fences.
6. Seated Santa: hips at measured thigh height, parcel on the bench, stands up in front of the seat.
7. Oven: real mouth and chamber, tray slides level.  8. Table layout: dough, tray, cookies, icing bags rest without overlap.
9. Carried props pushed out of the carrier; crouch limited by hem; feet lift over steps.

## Fixed (3-D depth now 0 cm)
A2, A3, A4, A6, A8, B2/B4, B12, B13, C1, C3, C12, puppy through Granny's apron; user items 0:14, 1:25.5, 2:17.5; tray into dough.
Dance 2:23-2:25, 2:35-2:39, 3:00-3:01: nothing 3 cm or more except joined hands. Reindeer against tree: 0 cm on every sample.

## Perspective overlap only (0 cm in 3-D)
A1, A9 (fringe drawn that way), B3, B5, B7, B8, B9, B11, B15, C2, C5-C9, C11; user items 0:51.5, 1:42.5, 2:08.

## Reduced (cm, v3 -> v4)
Granny in counter 29.7->5.2; candy canes 15.2->4.0; Teo chin at cutter 12.6->2.7; Bea head in lantern 14.5->6.2; dance hands in heads 10.1->max 4.1; Granny at table 0:34 5.1->4.5; A5 2.0, A7 2.8 (sleeve on sleeve).

## Still open
- Seated Santa forearms in coat: 21.8 cm at 116-118 s, about 10 cm 119-134 s. Needs its own seated arm pose or a narrower coat front.
- Santa arm against bench 8.2.  Bea hand through fence at 100.9-101.3 s 14.3.  Granny arm on counter (lantern, 64-68 s) 9.0.
- Granny forearms against blouse with tray up to 14.3; A12 tray into forearm 3.4->5.3 (worse).
- C4 5.3, C10 5.6, B16 6.4, A13 4.3; Santa/Teo at 123-124 s 5.4->7.8 (regression).
- Ground: Ono at doorstep 11.6, broom tip 9.3, Bea boots 8.8 (same as v3).  Mr Ono glasses: model issue.

## Framing
Views widened or aim moved in shots 5,8,12,13,15,17,18,21,25,26,30,32,40,45,46,48-51,53,61,66; camera raised in 53. Old list: `v4/work/direction.v3.mjs`.
Face-visibility measure improved in 16 of 22. Open: shot 21 (top-down), Mr Ono behind Nico in dance wides, shots 32 and 49-51 unchanged.

## Next steps (in order)
1. Start a private server: `PORT=5197 CLIENT_DIST=client/dist-xmas node server/src/index.js` (ask the user first).
2. `STUDIO_URL=http://localhost:5197 node tools/checks/check-clipping.mjs 57`
3. Fix what it confirms (Santa seated pose first).
4. `STUDIO_URL=http://localhost:5197 node tools/render/preview.mjs 57 --draft`, look at the frames.
5. Permanent learnings, CLAUDE.md gate rule, `applied-v4.md`, `gate.mjs 57`, then preview v4 with the user's words.

## v4c engine pass (14 Dec, gate re-run after each step; reports in the session scratchpad)
Faults (new checker, grouped): 60 high / 141 medium / 94 low -> 36 / 98 / 103. Root causes fixed: see docs/learnings/clipping.md "Engine root causes" (spine-following body outline, head posed before hands, real hand width, one exit rule per box, elbow searched all round incl. own head/elbow, sole on the ground, dance feet each on their own side, seated pelvis square + slide to the seat edge, bell wrist-loop clearance, work-surface-only hand lift, broom grip when leaned, Granny/Bea/Ono marks and switches, Ono flower box and Bea door frame as hand obstacles).
Santa sits: hips on the slats, knees forward, coat follows (no cast copy needed). Feet cannot be planted: his hip joint is 0.38 m high, the seat 0.36 m; needs a footstool or a lower bench (user decision).
Open: Santa's forearms at his belt bells (126-133 s; the bells at +-34 deg in front of a 0.31 m belly are out of reach of 0.47 m arms with 9 cm cuffs: move the bells to the belt's sides in a cast copy, or he unhooks them standing), Santa's hand at the beard with the cookie (118.5), children's forearms into their own coats with hands close to the chest (Pip at the table, Nico/Pip bell carry), Granny oven/tray 36-41, Ono/Granny 161-164, Santa hand on Teo 163.5.

## v4e clipping pass (14 Dec, full gate in logs/clipping/episode-57, draft-12)
Faults: 36 high / 98 medium / 103 low -> 14 / 76 / 96. Causes and fixes are in docs/learnings/clipping.md (ep 57 v4e pass).
Fixed: children's forearms in their coats at the table (30, 44-48, 58 s); Granny's forearm in Teo's head (13 s); Granny's tray and oven (34-45 s: carried from below within reach, left hand on the handle, a level path through the mouth, no early pre-turn); Ama's bag; the bell hand-overs (125-134 s: children face Santa, walks start after the pre-turn); Santa's parcel, cookie at the beard and belly rest (116-124 s); Granny's lantern on the bench (117 s); Mr Ono's parcel (87-91 s) and his hand in the wall (89-90 s); Teo's head in the green bundle (116 s, down to a 4.9 cm forearm/head medium).
Seated Santa: the shins now angle 40 deg forward with the toes up; at 117, 127 and 130 s he reads as sitting. At 111.5 s the bench arm still hides his boots.
Still high: Santa at the belt bells (128-133 s, waits on the bells decision); Ono/Granny joined hands (161-163 s, 9 cm cuffs against 4 cm wrist spacing, asset decision); Bea taking the yellow parcel (97-102 s, her chest turns into it) and 132.8 s; Granny at 132-136 s and 37.6 s (new, not yet traced); Granny's lantern (6.7, 64.5 s); Ono's broom hand (81.6 s); Nico's hands in the kitten (105.8 s); Bea's hand in her house (103.4 s, 5 px); Santa 163.5 s.

## Preview 4 delivered (18:07)
Final state: 186 visible faults (14 high, see OPEN-FAULTS.md), waived for preview 4 only. check-all 57 otherwise clean; lip-sync 0.52-0.57.
