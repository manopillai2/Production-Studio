# Learnings applied: episode 56, preview v1
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-10 ("Fixed" needs a measurement against a real rule): check.mjs re-run after every fix (walk, turn, travel-vs-facing, body and head gaps, hidden heads); close stills of faces and hands on the fixed builds.
CAM-01 (Cameras face the faces): one still per shot for all 89, then viewer sheets every 2 s; performers face the lens; turn-around moments are short.
CAM-02 (Camera obstruction is measured): check.mjs rays at 15/50/85 % of every shot against the set and other heads: 0 shots with a hidden head. The generic tool sees no actors[] on this stage.
CAM-03 (Every shot shows every character in the scene, f): the valley film has four places, so shots frame the group named by the lyric; no head behind another head or the set in any shot (same ray test).
SCENE-02 (White light, not orange): white sun and hemisphere in every shot; frame red/blue on 145 draft frames 0.75-1.37 (low values are sky and frost, high are grass close-ups), none near 1.5.
SCENE-03 (Look at close stills of every object class the u): the user named no objects; cradle, baby, gifts, robins, deer checked in stills (baby face, hood, robin size fixed).
SCENE-04 (Hiding is measured): n/a: nobody hides in this film.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: no openings.
MOVE-01 (Collisions are measured): body and head gaps between all seven every 0.1 s: none over the limit after re-staggering the climb and the quarrel marks. Deer and pup checked on stills only.
MOVE-02 (Walks are measured): check.mjs: no walk above 0.62 m/s, no turn above 100 deg/s, travel within 75 deg of facing (turns keyed before walks).
MOVE-04 (Hands): bind pose kept, no hand rolled from an assumed neutral; five-finger hands with nails on all seven people (close crop); no hand inside its own head.
MOVE-05 (Adults are not machines): every gesture, gaze and carry is ramped; Mary and Joseph use slower ramps; hand speed peak 1.74 m/s (Ren, the shared "joy" at 163 s).
FACE-01 (Zoom on every singer's face while singing (a bro): 1280x720 stills of the singers' faces: mouths whole, eyes open (blinks aside).
FACE-02 (Lip-sync uses the voice, not only word times): voice-envelope mouths; 48 lines, correlation median 0.70, minimum 0.51, mouth shut in loud singing 0.6 % of frames.
GATE-01 (All gates run on the draft before the delivered): check-all 56: quality 0, clearance nothing, motion 0 (generic, so also the stage gate and lip gate above).
GATE-02 (Re-run the hiding, foreground and anatomy measur): all of the above re-run after the last change (hand rebuild); delivered MP4 watched as a 2 s sheet afterwards.
MOVE-09 (The user's repeated complaints are measured on e): five-finger hands (rebuilt), walk and turn within limits, nobody inside furniture (ring stands 1.1 m from the cradle, Mary on the log), people face what they sing about, gestures and bounces on the words.

NEW: turn keys before walks; ramp carry in and out; stagger followers; stage films need their own gate (movement.md "Ep 56", INDEX MOVE-02 and GATE-01). Copying an older cast builder silently brought back mitten hands: take build_cartoon.py + v2lib.py from the newest film and set v2hands (movement.md "Ep 56"); the preview cache ignores rebuilt asset files, use --draft --force first (export.md).
