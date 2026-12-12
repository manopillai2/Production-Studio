# Learnings applied: episode 54, preview v5
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-06 (Creative plans (new and rework) come from the Op): The Opus creative director (bunny-meadow-creative-director) was used for a read-only gap plan on v4 vs the Christmas sheets; its 6 gaps and 7-step order drive v5.
PROC-07 (Direction mode): Corrections only, following the director plan: cameras, walks, gestures/faces, set contrast, Mommy proportions; song, lyrics, 48 shots and cast identities stay.
PROC-08 (Keep a numbered feedback register): Register v5 (user: follow the Opus director + learnings): 1 cameras (done), 2 gestures/faces (done in part), 3 set contrast (done), 4 walk/turn (speed met, turns partly), 5 lie/sofa poses (NOT done), 6 Mommy proportions (done: headRatio 0.28), 7 per-line pose table (NOT done).
PROC-09 (Times the user gives): n/a: the user gave one shot number (45, hugging) but no clock times; compared the hug at 144.8-148 s in v2 and v3 frames.
PROC-10 ("Fixed" needs a measurement against a real rule): home54-check.mjs after every change; walkdump per-sample speed/turn list; frames from draft-9 at 24 times (storage/tmp/ep54-v5/a.png); cast renders mommyv4 (cmp4.png).
CAM-01 (Cameras face the faces): Back of head on screen: 17 shots (v4 10, solver weights raised). Mostly the fridge shots 29-34 (both face the fridge, the camera cannot stand behind it), walks away in 8, 28, 46-47. NOT MET.
CAM-02 (Camera obstruction is measured): tools/preview/check-camera-obstruction.js does not know the Home54 stage (returns nothing): not measured. cam-solve.mjs tests solids between lens and head/chest, and I looked at stills of every shot class in the draft.
CAM-03 (Every shot shows every character in the scene, f): No head outside the frame (0 samples); hips of both actors required in frame by the solver.
SCENE-02 (White light, not orange): red/blue min 1.11 max 1.27 (limit 1.3): MET; luma 162-182; grade contrast 1.1.
SCENE-03 (Look at close stills of every object class the u): Close stills of the new Mommy (head ratio 0.28), the knit outfits, and 24 draft frames of the wide rooms.
SCENE-04 (Hiding is measured): Hiding measured by the 3-D BODY IN FURNITURE check (solids list incl. stool): 1 part (Leo toe, 6 cm, stool, 24.3-24.9 s), 0 in sofa, bed, table, counter at the end.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: nobody emerges from an opening in this film (the fridge door only opens for a look).
MOVE-01 (Collisions are measured): Root-in-solid samples 461 (v1) -> 9 (v2) -> 2 (v3: Mommy at the kid table 152.5-152.6 s). Not zero.
MOVE-02 (Walks are measured): Speed MET: peak Mommy 0.57, Leo 0.57 m/s (limit 0.6). Turn NOT MET: peak 121 deg/s (Mommy 106.7 s, end of the fridge-cup walk) and 106 (Leo 104.4 s); every other walk and standing turn is under 95.
MOVE-04 (Hands): Hands: 0 samples within 0.11 m of the own head with the bigger gestures (amp 0.46), 0 beyond arm length.
MOVE-05 (Adults are not machines): Singers: talking hands at 0.46*arm on every word, listener hands rise on the other word, brows and eyes lift on stressed words, resting smile 0.68; judged from frames, not measured numerically. No per-line pose table yet.
FACE-01 (Zoom on every singer's face while singing (a bro): Zoomed on face close-ups in shots 6, 9, 17, 21, 23, 36, 38, 44 of the draft (a.png, b.png): mouths open and eyes look at the lens or the object; the seven-shot full check was not repeated one by one.
FACE-02 (Lip-sync uses the voice, not only word times): Lip-sync 0 lines with r < 0.5; 0 of 3294 samples with an open mouth outside the singer lines.
GATE-01 (All gates run on the draft before the delivered): check-all.mjs 54 (quality, clearance, motion) run on the final direction; camera-obstruction tool not applicable (returns nothing for Home54).
GATE-02 (Re-run the hiding, foreground and anatomy measur): Hiding, foreground and anatomy re-measured with home54-check.mjs after the last direction run (framing 2 samples, body in furniture 1 part, hands 0).
MOVE-09 (The user's repeated complaints are measured on e): Checklist: hands five-finger; body in furniture 1 part (Leo toe 6 cm in stool); walk speed met, turn not met; staged sit/climb kept, staged lie NOT redone; cup by both hands kept; face the object partly; rhythm gestures stronger; detailed furniture and textured set kept.

NEW: scenes.md "Ep 54 v5": a solver must use real units (per-actor head heights), keep camera moves, plan walks so the PEAK speed (with ease) is <= 0.58 m/s and turn standing before/after walks, bigger talking hands and listener reactions, adult headRatio 0.28, dark beams + grade contrast. Standing rule MOVE-09 (INDEX.md) covers the checklist.
