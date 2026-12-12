# Learnings applied: episode 54, preview v4
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-06 (Creative plans (new and rework) come from the Op): n/a: no new creative plan; v3 corrects the v2 build from the user feedback; the plans PLAN.md, PLAN-B, PLAN-C stay.
PROC-07 (Direction mode): Direction mode: the user did not change the concept but demanded Christmas-film quality: set, cast outfits and framing rebuilt from the ep 50-52 reference (contact sheets sheet50.png, sheet52.png compared); song, lyrics and 48-shot structure stay.
PROC-08 (Keep a numbered feedback register): Register (the user, 11 Dec): 1 quality is not even 10% of the Christmas films; refer to those and give a new preview. Sub-items: set richness (done: textured walls/floor/beams/props), cast detail (done: V2 knit outfits, hair, hands), framing (done: wide, 7-26% face), motion polish (NOT redone: walk 0.70 m/s, turn 145 deg/s). Status in the report.
PROC-09 (Times the user gives): n/a: the user gave one shot number (45, hugging) but no clock times; compared the hug at 144.8-148 s in v2 and v3 frames.
PROC-10 ("Fixed" needs a measurement against a real rule): home54-check.mjs re-run; draft-7 frames at 12 times (storage/tmp/ep54-v4b/a.png) and 24 times (ep54-v4/a.png) compared with the Christmas sheets; cast back/head renders (mommyv3, leov3) show hair covering the nape.
CAM-01 (Cameras face the faces): Back of head on screen: 10 shots (measured, unchanged from v3); cameras re-solved with the wider band and outside-the-wall candidates. NOT FULLY MET.
CAM-02 (Camera obstruction is measured): tools/preview/check-camera-obstruction.js does not know the Home54 stage (returns nothing): not measured. cam-solve.mjs tests solids between lens and head/chest, and I looked at stills of every shot class in the draft.
CAM-03 (Every shot shows every character in the scene, f): Heads outside the frame: 1 sample of 0.1 s (shot 27).
SCENE-02 (White light, not orange): red/blue min 1.03 max 1.38 (limit 1.3): the coral sofa close-up exceeds; luma 146-186. NOT FULLY MET.
SCENE-03 (Look at close stills of every object class the u): Close stills of the knit sweater, buttons, pockets, hands (cmp.png / cmp3.png), plank floor, wainscot, window seat, lamp and plant (ep54-v4 sheet).
SCENE-04 (Hiding is measured): Hiding measured by the 3-D BODY IN FURNITURE check (solids list incl. stool): 1 part (Leo toe, 6 cm, stool, 24.3-24.9 s), 0 in sofa, bed, table, counter at the end.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: nobody emerges from an opening in this film (the fridge door only opens for a look).
MOVE-01 (Collisions are measured): Root-in-solid samples 461 (v1) -> 9 (v2) -> 2 (v3: Mommy at the kid table 152.5-152.6 s). Not zero.
MOVE-02 (Walks are measured): NOT MET and not touched in v4: Mommy 0.70 m/s, Leo 0.66, turn 142-145 deg/s.
MOVE-04 (Hands): Hands: 0 samples within 0.11 m of the own head, 0 beyond arm length; hug hands now go to the other person back/shoulders (other.local); five-finger V2 hands on both characters.
MOVE-05 (Adults are not machines): Singers now have talking hands on every word, a bounce on the beat (89.1 bpm), nods and tilts; judged from frames, not measured numerically.
FACE-01 (Zoom on every singer's face while singing (a bro): Zoomed on face close-ups in shots 6, 9, 17, 21, 23, 36, 38, 44 of the draft (a.png, b.png): mouths open and eyes look at the lens or the object; the seven-shot full check was not repeated one by one.
FACE-02 (Lip-sync uses the voice, not only word times): Lip-sync: 0 lines with r < 0.5 and 0 of 3294 samples with an open mouth outside the singer lines.
GATE-01 (All gates run on the draft before the delivered): check-all.mjs 54 run on the final direction: quality 0 shots to look at, clearance nothing to report (the tool does not know Home54), motion 48 shots 0 to look at; plus home54-check.mjs. The obstruction tool returns nothing for this stage.
GATE-02 (Re-run the hiding, foreground and anatomy measur): Hiding, foreground and anatomy re-measured with home54-check.mjs after the last direction run (framing 2 samples, body in furniture 1 part, hands 0).
MOVE-09 (The user's repeated complaints are measured on e): Checklist: V2 five-finger hands kept; body in furniture 1 part; walk/turn NOT met; detailed furniture and now textured walls, floor, beams; outfits at Christmas-cast level; framing wide. Motion polish is the open item.

NEW: the cause of the quality gap and the fixes written to docs/learnings/scenes.md "Ep 54 v4": use the V2 outfit path for every cast member, hair covers the nape (q -0.8), textured walls/floor/ceiling, wide framing with cameras outside the single-sided wall, compare against the best previous film before building. INDEX.md MOVE-09 (v3) already covers the standing checklist.
