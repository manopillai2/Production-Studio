# Brief: "Deck the Halls" (episode 50) - NEW PRODUCTION, 9 Dec 2026

## What the user asked (own words, 9 Dec 2026)
"Here is the next project, giving you the lyrics and song name and location, listen to the song, understand the emotion, create preview v1,
be unique and creative, let the kids enjoy your production, apply all learnings so far."

Reading: a brand-new, unique, joyful film for ages 1-5. Preview v1 only (then STOP, rule 0a). Apply every "Always true" learning.

## My World (studio guide)
Ages 1-5. Warm, cheerful, gentle, slow and clear. Soft rounded colourful 3D cartoon: big expressive eyes, friendly smiles, bright pastels,
no photorealism, nothing scary. Permanent: LIGHT IS NEAR WHITE (never orange cast), also indoors, firelight and night; warmth only on small objects.

## Lyrics (traditional, public domain; given by the user)
Verse 1: Deck the hall with boughs of holly, / Fa la la la la, la la la la. / 'Tis the season to be jolly, / Fa la la la la, la la la la. /
Don we now our gay apparel, / Troll the ancient Christmas carol, / Fa la la la la, la la la la.
Verse 2: See the blazing yule before us, / Fa... / Strike the harp and join the chorus, / Fa... / Follow me in merry measure, / While I tell of
Christmas treasure, / Fa...
Verse 3: Fast away the old year passes, / Fa... / Hail the new, ye lads and lasses, / Fa... / Sing we joyous all together, / Heedless of the
wind and weather, / Fa...
(Kid-friendly reading: "gay" = merry; "yule" = the big log fire; "troll" = to sing out loud; "measure" = a merry dance/step; "lads and lasses" = boys and girls.)

## Song (measured; use untouched, whole file)
`storage/media/songs/Deck the Halls.mp3`, 174.08 s, pulse 107.7 bpm (beat 0.557 s), first beat 0.385 s. Brisk, bouncy, festive 4/4 (a dance-like
"fa la la" refrain, every verse the same tune). One lead voice is heard (median pitch about 175 Hz); the refrain may be doubled. Singer identity is
an ASSUMPTION (pitch cannot say child/woman/man): the plan names who sings and the user confirms by ear.
Word times: `music/timing.json` (21 lines; `music/words-mix.json` raw recognition; `music/beats.json` the beat grid).
| Time (s) | What is heard |
|---|---|
| 0 - 17.3 | instrumental intro (lively, light; something small at 14.2) |
| 17.4 - 48.1 | VERSE 1: holly (17.4-22) / fa-la (22.1-25.9) / jolly (25.9-30.7) / fa-la (30.8-35) / apparel (35.1-39.3) / carol (39.6-44) / fa-la (44.1-48.1) |
| 48 - 61.2 | instrumental break, 13 s |
| 61.2 - 92.0 | VERSE 2: yule (61.2-66) / fa-la (66.2-70) / harp (70.1-74.5) / fa-la (74.7-78.7) / measure (78.8-83.3) / treasure (83.4-87.7) / fa-la (87.8-92) |
| 92 - 109.8 | instrumental break, 18 s |
| 109.8 - 140.1 | VERSE 3: old year passes (109.8-114) / fa-la (114.2-118) / lads and lasses (118.5-122.8) / fa-la (122.9-126.7) / together (127.1-131.3) / weather (131.6-135.8) / fa-la (135.9-140.1) |
| 140 - 174 | NO VOICE: 34 s outro. Loud 140-153 (full band), SOFT 154-162 (high sparkly solo-like texture), loud 162-166, fades to silence 166-174 |
So about 82 s of 174 s are not sung (intro 17 + two breaks 31 + outro 34). Give the wordless parts real story acts and play-alongs
(never filler, never repeats of earlier shots): the soft part 154-162 is a different emotion (a hush, a wish, a goodbye) before the loud ending.
Every "fa la la" is a refrain the children can SING and DANCE along to: each of the seven refrains must look different (who, where, what dance).

## Characters and surroundings: local creation only
- Our own cartoon builder (Blender, our geometry, publishable): `projects/ep45-up-on-the-housetop/v5/chars/build_cartoon.py` with specs in
  `v5/chars/specs/*.json` (santa, mia, nils, aksel, mormor, puppy, kitten) built to `storage/media/episode-45-cast-v5/*.glb`. Builds people and
  four-legged animals from a spec; Mixamo-style rig, face shape keys, mouth visemes (true lip-sync), seconds to build. New characters and clothes are
  allowed (new specs: hair, clothes, heights, colours). Honest limits: smooth toy-like shapes, tube limbs, mitten hands, no cloth folds, no fur.
- Surroundings, rooms, fireplace, props, instruments, garlands, tree, snow, sky: built in code in the browser engine (three.js), procedural textures.
- NOT allowed: Hunyuan3D (licence), Meshy (0 credits approved), older Meshy characters.
- Do not repeat the "cosy house + roof + sleigh + snow lane" of episodes 44 (Jingle Bells), 45 (Up on the Housetop), or the tree rooms of earlier films.
  Deck the Halls is about DECORATING A HALL and CAROLLING TOGETHER: find a fresh world and a fresh story idea.

## Engine facts
- Browser three.js. This film gets its own opt-in stage (`setting.hall`): one engine module owns set, characters and ONE continuous performance as a
  function of song time (pattern of Toy5.js: `client/src/engine/Toy5.js`, `Toy5Set.js`, `Toy5Deer.js`, rig `Hill45Rig.js`/`Roof45Rig.js`); shots only choose
  cameras and light (`direction.mjs`).
- Free in code: sets, props, instanced particles (snow, sparkles, confetti), procedural textures, character poses from scratch each frame with two-bone
  IK for hands and feet, quadruped gait, morph-target lip-sync from word times, free cameras, per-shot light grades.
- Not available: cloth/fluid/fur simulation, global illumination, volumetrics, motion capture, real flame simulation (fire = layered cards + light flicker).
- Delivery now: ONE low-quality preview v1 (960x540). Channel package and 4K only after the user approves and asks.
- Build size: ONE build session. Prefer one strong idea, a few strong sets (2-3), 4-6 characters and 2 pets done well over many done badly.

## Mandatory lessons (from the user, last rounds; see INDEX "Always true")
Round Santa with a baby-friendly face (if Santa appears); several children and pets with UNIQUE ages/builds/faces/hair/silhouettes; young soft joyful faces;
big bright faces at child eye height; nobody floats or glides (planted feet, climb on steps); every walk checked for foot slip; everybody present reacts
when something happens; wide enough cameras (no cut heads), NO repeated camera angle shot after shot, faces visible in most frames; pets match the world
style; houses/trees/props differ from each other; white light red/blue 0.85-1.3; nobody appears from nowhere; singer faces the lens on sung lines; only
singers' mouths move; one clear action per shot timed to the lyric word; named objects fully in frame; each refrain visibly different; the hall tree/props solid.
