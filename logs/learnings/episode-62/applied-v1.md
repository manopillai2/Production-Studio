# Learnings applied: episode 62, preview v1
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-10 ("Fixed" needs a measurement against a real rule): Clipping measured by gate 12 rounds (347 -> 78 visible); remaining 103 findings waived by the user for v1, listed in clipping-contacts.json.
CAST-06 (Human-shaped (MPFB) characters in shell clothes): Cast built from MPFB-based characters (storage/media/episode-62-cast); looked at in stills1-5 and strips, coherent. Cuff/shorts fit faults waived for v1, model fix in v2.
CAM-01 (Cameras face the faces): 46 shots stored via direction.mjs, facing notes remain on shots 21,29,36,43,45; shot 30 shows backs to camera. Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
CAM-02 (Camera obstruction is measured): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2. Draft stills viewed; no obstruction measure run.
CAM-03 (Every shot shows every character in the scene, f): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2. Shot 28 foal blurred at lens edge is a known fault.
SCENE-02 (White light, not orange): White light set; hemisphere ground, shaft and mote colours passed explicitly; stills checked, no orange cast seen.
SCENE-03 (Look at close stills of every object class the u): Close stills taken at stills1-5 for set and flora; checked by eye, no further fault found.
SCENE-04 (Hiding is measured): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2. Clipping gate hidden findings (125) listed in report.
SCENE-06 (A character emerging from an opening (chimney, h): Animals enter duck house and pig hut through measured doors (0.46x0.44, 0.64x0.52). Duckling-wall overlaps remain, waived for v1, fixed in v2.
SCENE-08 (A thing the lyric names (star, moon, tree) is la): Named things (cow, duck, pig, sheep, horse, dog, gate) are each staged on their verse; checked against timing.json.
MOVE-01 (No clipping reaches a preview): Clipping gate FAIL 78 visible raw; all waived by the user for v1 (approvedBy recorded); v2 fixes them.
MOVE-02 (Walks are measured): check.mjs: walks over limit 0, turns over 95 deg/s 0, animal speed 0; 1 hoof 3.76 cm off ground at 142.8 s.
MOVE-04 (Hands): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
MOVE-05 (Adults are not machines): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
FACE-01 (Zoom on every singer's face while singing (a bro): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
FACE-02 (Lip-sync uses the voice, not only word times): check.mjs mouth proxy: 0 faults. No voice-based close-up zoom review done. Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
GATE-01 (All gates run on the draft before the delivered): Draft-1 rendered 640x360 and gates run on it; v1-validation run before delivery.
GATE-02 (Re-run the hiding, foreground and anatomy measur): 
MOVE-09 (The user's repeated complaints are measured on e): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
MOVE-10 (People move from the feet up): 
MOVE-11 (After any change of cast or rig, look at frame s): Stills and strips checked after cast/rig changes (strips/).
MOVE-13 (Hands are judged in close stills from the front): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
MOVE-14 (A held tool or given object drives both people's): Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
GATE-03 (v1-validation before a delivered preview): v1-validation run on the draft after the final build; result in logs/v1-validation/episode-62; mandatory check, numbers in its report.
MOVE-16 (declared touch or hold, palm on surface): declared holds are the hug, belly, three strokes; not measured against the 1.5 cm palm rule yet - delivered on the user's instruction, re-measured in v2.
MOVE-15 (Human motion (user 17 Dec 2026): Motion comes from Lab f62_* rows, no damping or speed-scaling. 12 fps strips not yet watched for all classes: Not fully measured for this v1: delivered on the user's instruction (18 Dec 2026) to ship the build as it stands; re-measured in v2.
NEW: (1) Inflate clothing meshes (shorts) rather than narrowing; narrow turn-ups; edit cloned geometry because node scale does nothing on skinned meshes - to be written to learnings/clipping.md. (2) Ground cover must stay out of lanes via cleared cells, never noCollide. (3) A hat proxy near the head is itself a clipping fault; lift the character's own hat. (4) Whisper drops repeated sound words (woof): insert them.