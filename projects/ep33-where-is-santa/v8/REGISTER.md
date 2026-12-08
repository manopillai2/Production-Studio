# Ep 42 preview-v2 feedback register (user, 7 Dec 2026; verbatim: docs/feedback/2026-12-07-ep42-v2.txt)
Result: storage/media/previews/episode-42/preview-v3.mp4 (960x540, 144.17 s, 61 shots). Engine: client/src/engine/Santa10.js, Santa10Snowman.js (opt-in setting.santa10). Direction: v8/direction.mjs. Backup of v2 shots: v8/shots-backup-before-santa10.json.
Shot numbers are v2 numbers; shot 57 is removed, so v3 numbers after 56 are one lower.

| # | Feedback | Cause found | Status |
|---|---|---|---|
| 1 | Shot 10: three characters not clearly visible | camera too close, Mommy standing, sill/frost over faces | fixed: new camera, Mommy kneels between the children, boy on tiptoe, glass decoration off in shots 10-11. A window candle still crosses the boy's chest/chin. |
| 2 | 36 s: black stripe on Santa's nose (said with "shot 11") | mouth overlay seen side-on (proved by switching it off) | fixed: overlay off in side views; Santa's eyelid layer off (no blinks now) |
| 3 | Shot 16: kids half hidden at the toy shop | camera behind the window ledge, Santa walked into the lens | fixed: camera moved |
| 4 | Boy no emotion; make joyful | "joy" lasted about 1 s, then blank | held smile, happy squints, brows; smile is modest in wide shots |
| 5 | 45 s: girl's hand backwards | still reaching for the shop glass after she was turned away from it | fixed |
| 6 | Remove human passers-by, keep pets | - | removed (cats stay), their half-built snowman too |
| 7 | Shot 25: thing in Mommy's neck | scarf mesh drew as a white bar | removed |
| 8 | Mommy and boy joyful | as 4 | done |
| 9 | Shot 38: Santa from nowhere | unhidden standing in place; also vanished mid-shot at 94.6 s | walks from the cut; vanish moved to a cut; gate: 0 on-screen pops |
| 10 | Shot 43: snowman | plain spheres | new storybook snowman |
| 11 | Shots 44-45: legs and hands inside things | three old bushes on the walking paths; Mommy's path cut the stable/sleigh | bushes hidden, path moved; ray test clean for these shots; camera of 44 moved |
| 12 | Shot 48: from nowhere | jump + unhide in frame | walks in from the right (also shot 47 entrance) |
| 13 | Hug: kids come through his arms | kids walked in from behind/side through spread arms | restaged: they walk in from the front, turn, arms wrap; mitten-to-head min 7 cm during approach |
| 14 | Gift hand-over looks like a glitch | present snapped heading, hands out of reach | one smooth path, slower; Santa's wrist-to-grip distance still 12 cm (mitten covers most of it) |
| 15 | Shot 57 unnecessary close-up | - | removed |
| 16 | Shot 61: gifts not held properly | hands under a tilting box | hands on both sides (0 cm); one arm cradles while waving (5-6 cm) |
| 17 | Boy and girl turn and say bye to camera | - | both turn, look at the camera and wave (no spoken "bye": the song is unchanged) |

## Round 2 (user, 7 Dec 2026): last corrections, then 4K with intro and end card
Words: "perfect.. i want only fewer corrections - imagination circle, better that may be use like clouds, and light the christas tree topper star at the end.. i trust you so you run the video by yourself and apply any fixes required and directly proceed with 4k including intro and outro.. also fix [the list of open points]". Engine: Santa11.js, Santa11Fx.js (opt-in setting.santa11).
| # | Item | Status |
|---|---|---|
| A | Imagination circle as clouds | two rings of soft puffs replace the frost oval (10.2-15.3 s) |
| B | Light the topper star at the end | dark until 141.45 s, then star grows, glows, rays and sparks; final camera keeps it in frame |
| C | Candle across the boy's chin (shot 10) | candle moved along the sill |
| D | Santa 12 cm short in the hand-over | boy's present offered 5 cm higher; wrist-to-grip 9.7/10.8 cm (was 11.6/12.6); mitten covers it. Palm-to-target 2.4-3.5 cm |
| E | Smiles too small | wider, more open smiles |
| F | Santa does not blink | blinking restored; mouth overlay still hidden side-on |
| G | No spoken "bye" | children mouth "bye" three times, SILENT: the approved song is not changed |
| H | Clipping elsewhere | Mommy at the indoor tree 35 rays -> 2; girl at the window sill 18 -> 4. Remaining single-sample touches listed by v8/probe/pierce.js |
| I | Watch it in motion | full draft watched as frame sheets at 2 per second (not real-time playback) |
