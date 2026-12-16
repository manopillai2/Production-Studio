# Learnings applied: episode 57, preview v1
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-10 ("Fixed" needs a measurement against a real rule): gates measured with check.mjs on draft-3; face, hand, motion strips looked at from the engine and draft-3.
CAST-06 (Human-shaped (MPFB) characters in shell clothes): children wear loose coats/smocks (plain fronts, coats weighted to thighs); front stills of all 8 checked. No one kneels (coats).
CAM-01 (Cameras face the faces): draft-3 frames from shot 34 on and draft-1/2 before: blocked and back-view shots 35,38,39,42,45,50 re-aimed. Left: shot 62 Teo seen side on; shot 17 Granny from behind at the oven.
CAM-02 (Camera obstruction is measured): check.mjs sightline pass (heads against set and other heads at 3 times per shot): 12 shots before, 2 after (37 single file, 44 Nico behind the reveal hedge).
CAM-03 (Every shot shows every character in the scene, f): last-act group re-staged as a front-facing arc, children in front, adults behind; frames 52-67 show all faces.
SCENE-02 (White light, not orange): frame red/blue of draft-3 at 11 times: 0.83-1.28 (the 0.83 is the night end, cool, not orange).
SCENE-03 (Look at close stills of every object class the u): trees, houses, tree decorations and cookie table looked at in draft frames; varied colours, no single repeated cone.
SCENE-04 (Hiding is measured): Santa hidden by the hedge until 109.4 s: frames at shots 42-43 show the reveal; not measured with head cones.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: nobody emerges from an opening.
MOVE-01 (Collisions are measured): check.mjs: no body or head overlaps over limit on the final build; 70 set obstacles used by the routes.
MOVE-02 (Walks are measured): check.mjs: no walk-speed, turn or sideways-walk failures.
MOVE-04 (Hands): bind-pose hands from the ep 56 v6 builder; close views of granny, ono, nico, santa show correct palms.
MOVE-05 (Adults are not machines): gestures are blended; hand speed peak 1.73 m/s against 1.6 in 4 places (partly done).
FACE-01 (Zoom on every singer's face while singing (a bro): close-up of all 8 faces while singing: mouths formed, eyes open, no broken jaws.
FACE-02 (Lip-sync uses the voice, not only word times): mouth opening against vocal loudness, median correlation per singer 0.47-0.54 (four a little under the 0.5 gate); mouths open share in silence 0.00.
GATE-01 (All gates run on the draft before the delivered): check-all 57 clean (quality, clearance, motion); check.mjs: hands in clothes 0.03 m against 0.025 at 53.8, 87.8, 159.4 (partly done).
GATE-02 (Re-run the hiding, foreground and anatomy measur): check.mjs re-run by the fixer on the final build; draft-3 frames looked at every 3-4 s.
MOVE-09 (The user's repeated complaints are measured on e): soft short five-finger hands in close views; walks within limits; cups n/a; furniture detailed in frames.
MOVE-10 (People move from the feet up): walkers use the footfall stepping of the ep 56 walker; no planted-foot measurement was run on this film (not verified).
MOVE-11 (After any change of cast or rig, look at frame s): frame strips of walk, lamp stop, Santa standing up, dance and high five looked at; bells and give shots in frames; pets walk. Gestures read small in wide shots.
MOVE-12 (Correct steps still look robotic): resting habits, per-person delays and dance styles from PLAN-B in Xmas57.js; judged only from strips.
MOVE-13 (Hands are judged in close stills from the front): front close views of visible hands clear of clothes; children behind the table could not be seen in that diagnostic view.

NEW: (1) a group scene must be marked as an open arc to the lens, short in front, and checked from the camera before acting is keyed (scenes.md); (2) short coats on a seated character need lap weights, and sleeve ends can poke past cuffs (characters.md); (3) ConeGeometry with several height segments and zero top radius leaves holes here (scenes.md).