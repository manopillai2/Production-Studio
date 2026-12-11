# Jingle Bells version 4 (from the user's feedback on version 3, 8 Dec 2026)
User's exact words: v4/USER-FEEDBACK.txt. Keep v1, v2, v3 untouched. Base = v3 (episode 47): liked as "way better for the babies".

## The user's points
1. A few more characters: more kids or pets.
2. Outdoor ground very empty: props (pond, well...).
3. "I wanted you to review it and get it way more corrected."
4. All faces look mature: younger, relax the tension, bring joy ("bring some joiners": read as joy and/or younger joiners; do both).
5. Santa fatter, the round jolly Santa children love.
6. IMPORTANT: Fanny's walk is not normal.
7. IMPORTANT: boarding looks like flying: steps on the sleigh, natural climbing in as people really do.
8. More colour: pink trees, an autumn (fall) vibe outdoors.
9. Dancing/movements feel robotic.

## My own review of v3 (frames and code)
- Walk: full gait cycle 0.5 m for a 1.32 m girl at 1.35 m/s (5+ steps a second), knees bent, no heel-toe, no pelvis or arm counter-swing.
- Boarding: position is interpolated from the ground to the seat with a sine arc; no step, no foot or hand contact. Same in the re-boarding after the drift (109-116 s).
- Faces: base eyeWide .1-.25 plus raised inner brows read as a tense stare; adult-like nose, mouth and chin on the children; Santa smooth-faced and serious.
- Santa: normal adult waist in a straight coat.
- Dance: every hand follows the same cosine on the beat, linear blends between pose keys, wrists locked to the forearm, torso nearly still.
- World: wide white ground between props; one colour family of trees.

## Engine limits (be realistic)
MPFB people built in Blender (CC0 targets), own garments and hair; props and trees are our own procedural geometry; pets can be built procedurally (Blender or three.js); no paid generation, no downloads. One continuous stage: every pose is a pure function of song time. Song 147.6 s; sections and shots: v3/shots.mjs. Snow stays (the lyric: "dashing through the snow", "now the ground is white"), so autumn colour sits WITH snow (first snow of late autumn). Near-white light, no orange cast.
