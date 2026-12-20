# Silent Night: brief (new production, episode 66; user 19 Dec 2026)

## The user's words (verbatim; goes to every director pass)
"new project" + lyrics + song file. "Listen to the lyrics, listen to the music, understand the emotion, build the characters nicely. Take your time, especially when building the characters. You may need to spend some time on the rigging based on what the Opus creative director is asking you to do. I really need a very cute, expressive emotions from all the characters. Apply all the learnings which we have had. Mostly try to avoid the repetitive mistake which we have learned from our all previous experiences. properly run the skill, ask the creative director to be, also read the learnings and ask it to create a very well detailed perfect plan."

So: the CHARACTERS and their EMOTIONS are the top priority of this film. The plan must include a character bible precise enough to build from, and a face and body expression spec the rig must meet (see "Deliverables").

## Song (user original, untouched; `music/song-original.mp3`; 149.92 s, 48 kHz stereo). Lyrics: `LYRICS.txt`
Traditional carol, public domain words and melody (the recording is the user's own file).

| Span | What |
|---|---|
| 0-12.3 | instrumental intro, very quiet (RMS 0.03-0.08 in the first 10 s) |
| 12.3-48.4 | V1, lines start 12.32, 18.02, 24.02, 29.94, 36.08, 42.20 |
| 48.4-51.5 | short breath |
| 51.5-86.0 | V2, lines start 51.54, 57.58, 63.30, 69.18, 75.18, 81.2 (last one estimated on the 6 s grid) |
| 86.0-106.7 | instrumental interlude, 20 s, quiet (lowest 100-110 s) |
| 106.7-142.5 | V3, lines start 106.74, 112.42, 118.28, 124.18, 131.14, 135.44 |
| 142.5-149.9 | fade out |

Word times: `music/words.json`. Loudness/pitch/pauses: `music/analysis.json`, `analysis.txt`, `pitch.txt`.

### What the measurements say (the director cannot hear; say what you infer from which number; invent nothing)
- Very slow lullaby: every line is about 6 s, long held notes ("peace" 2.6-2.9 s, "Jesus" 2.4 s held), phrase pulse about 1 s. Nothing fast anywhere.
- Lead voice is treble: held words sit at G4-F5 in a C-major line. It could be a woman or a child; NOT confirmed. Do not write a singer whose age or sex the voice could contradict on screen as a solo close-up unless the plan says why it reads either way. Low readings (110-130 Hz) are the accompaniment.
- Loudness: V1 and V2 even and gentle (0.10-0.14); the interlude falls away (0.04-0.08 around 90-110); V3 starts soft and reaches the film's loudest instant at 130-135 s ("Jesus, Lord, at Thy birth", peak 0.30), then fades to 0.02.
- Emotion (to be developed by the director): stillness, tenderness, protective love, awe (shepherds, angels), quiet joy at "Christ the Saviour is born", radiance then rest in V3. Never frightening: "quake" is wide-eyed wonder, not fear.

## Audience
Toddlers 1-5, bedtime, devotional, gentle. One film, 149.9 s.

## This must be a NEW film, not Away in a Manger again
The channel already has Away in a Manger (ep 58, then ep 61 "Garden Children", public on YouTube). Reuse builders and lessons (PROC-13), never its staging, sets or shot ideas. Never edit ep 58/61 files.

## Repeated mistakes the user has complained about (each must be designed out; say how)
1. Repetition and one place for too long (ep 61 draft 10, ep 64 v1): each verse needs its own place or a clearly new event; no shot idea repeated.
2. Unreadable purpose ("what is Granny doing?"): every character has one obvious, nameable thing they do and want.
3. Adults fussing: bending, hunching, swaying, elbow flourishes. Adults stay simple: sit, stand, kneel, look, nod, hold. Seated people have feet flat on the floor and no leg through the seat.
4. Things flying or hovering: held or handed objects and pets must really rest in the hands; a baby's head is supported; nothing appears or disappears on screen; every character has a shown entrance and exit.
5. Baby like a doll: the baby is a MAIN character: detailed beautiful face, slightly larger, richly detailed swaddle, breathing, blinks, tiny stirs and smiles.
6. Animals as "bits and pieces": animals are detailed, read at once as their species, natural movement (the sheep and horse the user liked use the Jingle Bells horse Quad rig and gait).
7. Faces: clearly drawn, friendly, big round eyes (CAST-08), never realistic or mature; each child and adult clearly different in face, hair, skin, clothes.
8. Poses: buttocks sticking out when standing or bending, whole-body twisting to turn, head under the ground, a face hidden or cut in a key shot.
9. World: trees, houses, grass and flowers natural and detailed (the ep 63 world is the liked level), never blobs, flat planes or marble-tile grass; no dark mass in the frame.
10. Night and light: near-white light, no orange cast; the night is deep blue but readable; whatever the lyric names (night, star/heaven, angels, light, face, dawn) is large and in frame on its word and people look at it.
11. Glow: no excessive glow or overpowering beams on the baby or the light.
12. Clipping: design it out; prefer changing camera or placement over contorting a pose.

## What the engine and builders can really do (check `docs/guides/PRODUCTION-CAPABILITIES.md`; do not plan beyond)
- Continuous code-built stage, pose = function of song time (newest nativity: `client/src/engine/Manger61*.js`; newest world level: `Sheep63*`, `Twinkle64V2*`).
- Humans: Blender character builders with a spec JSON; rig v3 has 71 bones including fingers (`projects/ep61-away-in-a-manger-v2/chars/`, `ep64-twinkle-twinkle/chars/`). Face: drawn eyes, lids, brows, mouth layers driven in the engine (`Manger61Face.js`, `Manger61Gaze.js`, `Twinkle64V2Face.js`). State which new face and body controls you need; the builder WILL extend the rig and face for them, so ask for what the emotion needs, control by control, and mark each as existing or new.
- Motion: shared motion package (MOTION-WORKFLOW.md, CATALOGUE). Emotion actions live in candidate v2 (`motionVersion: 'v2'`).
- Animals: quadruped rig family (cow, lamb/sheep, dog, cat), birds as simple code builds.
- Characters cannot lie down except as a prop-like figure (the baby).
- No Meshy, no paid generation: budget 0. No AI picture review (rule 0c). One preview v1, then stop (PROC-01).

## Deliverables required from the director (across the three passes)
- Emotion map per section and line, from the measurements.
- Character bible: for EVERY character (people, baby, animals, angels): age, height, head ratio, face (eye size and spacing, iris colour, brows, nose, mouth), hair, skin, clothes with weave and seams, silhouette, one signature habit, want, emotion arc.
- Expression spec: a named expression sheet (for example: sleepy, content, tender, awe, joy, shy wonder) with exact settings per face control and body cue, which characters use which, on which word; blink, breath, gaze and eye-dart rules; how an expression changes (timing, order: eyes first, then mouth, then head).
- Rigging requirements list: each control or bone the current rig lacks, why the emotion needs it, how to test it numerically.
- Story, set map with coordinates, numbered shot list with times, camera, light/colour script, Movement table, singer map, contacts list, risks and what to cut first.

## Build notes (from the motion-package session, 19 Dec)
- Actions only in v2 need motionVersion v2 on every shot and in loadMotion. Do NOT call lockFeet (MotionCast applies it). Open defect: v2 walking can push a toe under the floor (~6 cm on a child) and slides more than v1: stay on v1 unless a v2-only action is needed; otherwise check visible walking feet and say so in the delivery note (MOTION-WORKFLOW.md, Known pitfalls). The package has never been wired into a real episode stage.
