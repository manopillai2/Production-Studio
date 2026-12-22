// Writes PLAN.md for Preview V2: the creative direction is the user's own document (DIRECTION-V2.md, "The night the village woke up"); no planning call was made (user: do not invoke Opus again).
import fs from 'node:fs';
const D = JSON.parse(fs.readFileSync(new URL('direction-v2-shots.json', import.meta.url), 'utf8'));
const r = (x) => Math.round(x * 100) / 100;
const rows = D.map((s) => `| ${r(s.a)}-${r(s.b)} | ${s.n}. ${s.title} | ${s.beats.map((b) => b[1]).join(' ').replace(/\|/g, '/').slice(0, 300)} | ${s.cam} | gaze per the beat; expression from the lyric cue | ${s.n <= 10 ? 'instrumental opening' : 'lyric sync via the song timing'} |`);
const md = `# Ep 67 "Five Little Stars": PLAN v2 (the user's approved direction, "The night the village woke up")
Production: studio episode 67, budgeted. The song (205.36 s), the vocals, the cast (Teo, Ama, Nico), their costumes and the subtitle timing are untouched. The creative direction is the user's own document, copied to DIRECTION-V2.md, and is the authoritative shot-by-shot plan (70 shots, 24 fps, 4,929 frames, 3:25.375). No second planning call (no Opus) and no creative review were made; this file only maps that document onto the studio's plan format.

## Audience and emotional goal (F1)
Ages 1-5 and parents on New Year's night: warm, hopeful, playful, ending in a calm sunrise. Reaction and emotion follow the document: wonder, a shy smile, gentle teamwork, thanks, shared delight.

## Concept
Teo finds a star that copies him. Each of five face-stars (red, blue, yellow, green, pink), after the children learn one lesson (clap, wave, smile, thank you, share), flies up to wait over the village. At sunrise the little house the children build lights the village and Red and Teo share the opening blink. One connected hillside is travelled from left to right: cottages and tulips, garden gate, red tulip bed, pond and arched footbridge, sunflower terrace, pergola and low gate, blossom grove with the picnic blanket, gazebo hill.

## Opening 30 seconds
The song has no voice until 11.52 s: shots 1-9 (0-23.75 s) are wordless and carry the hook: Red peeks round a tulip beside Teo's cheek (0 s), Teo blinks and Red blinks back, palm under Red, the row of five waits over the garden wall, the friends enter, the walk to the first hello, Yellow's sun streak, Ama's pretend sleep, the wave. Nobody mouths a word before 11.52 s (STORY-03).

## Shot list
Rows: time | shot and title | action and reaction beats from the document | camera | gaze and expression | lyric.
| Time (s) | Shot | Beats | Camera | Gaze/expression | Lyric |
|---|---|---|---|---|---|
${rows.join('\n')}

## Camera
Cameras are framed from the pure scripts (children and stars as points, eye-level, 3/4 views, subject lifted above the caption band), per the document's camera words. "Over shoulder" and "from just behind" are shot 3/4-front so faces stay visible (CAM-04). Walks are tracked with the group. Sky shots (53, 55, 56) are one locked camera near the children looking at the star arc.

## Facial expression and gaze
Expression timeline of the film (wonder, curious, eager, radiant, tender, proud, content) is kept; gaze follows each beat (stars, the gate handle, the blocks, each other). Ama's eyes are closed while she pretends to sleep (18.0-19.3 s); Teo and Red share the slow blink (0.9 s and 197.46 s). Only singers move their mouths on sung lines (Ama every line, Teo and Nico on choruses, colour lines, bridge and outro).

## Lyric-to-action synchronisation
Claps on the sung claps (word times), waves on "hello", palms and hearts on "little hands", the gate on the instrumental of verse 4, thanks on "thank you" (120.6, 121.9, 123.2 s), the share on "one for you", the count on "five, four, three, two, one" (149.96 s) and the colours on their names.

## Visual progression, development and variation
Stars leave in the order red, blue, yellow, green, pink; departed stars never appear in counting shots; each verse is a new place; light moves from deep blue night through peach (167.7 s) to sunrise (181.25 s); windows in the village light up as the toy house glows.

## Story continuity
One route, no cuts across places without a shown walk (SCENE-01): walks are W1 9-11.6 s, W2 23.75-28.4, W3 53.7-58.8, W4 72.9-77.8, W5 86.5-89.3, W6 100.5-108.2, the gate 109.5-114, Teo through the gate 113.6-118, W7 124.4-128.9, the slope 169-172.6 s. The roof and base blocks are parented to one hand at a time (hand-offs 139.8-148.3 s).

## Movement table
Reuse first (MOTION-CATALOGUE.md); only what is missing is built in the shared package. Status words: REUSE or NEW.
| Movement | Catalogue id | Status | Difficulty | Fallback |
|---|---|---|---|---|
| Idle stand, breathing, beat bounce | dance-toddler, dance-child | REUSE (idle_stand_a base clip) | low | plain idle |
| Walk along the route | walk_happy | REUSE the capture for arms and chest; NEW foot lattice on the route distance (feet planted, no sliding) | medium | stand-glide (not used) |
| Half-kneel at the blanket | none | NEW (posture.halfKneel from the shared posture skill, entered and left over 1 s) | medium | stand and lean |
| Hop on "Happy New Year", at dawn | jump-toddler, jump-child | REUSE the hop idea as a 5-7 cm lift | low | no hop |
| Wave, clap, cheer, hearts, palms up, cheeks | h65-wave-mira, h65-heart-mira, h65-cheeks-mira, emotion-excitement-child | REUSE (hand goals) | low | hands to chest |
| Point and trace a star arc | h65-point-kai | NEW hand goal toward the live star position | low | head turn only |
| Palm under the star, cupped hands | none | NEW hand goal | low | palms at the chest |
| Hand on the gate handle (Ama pulls the gate open) | none | NEW hand goal on the moving handle, gate swings 45 degrees | medium | hold the gate open from the start |
| Carry the basket and the two blocks, hand-off, roof onto base | toy-toddler | NEW hand goals on the object anchors (MOVE-14, MOVE-16) | medium | blocks held without a hand-off |
| Pretend sleep, stretch (Ama) | none | NEW hands folded at the cheek, eyes closed, then arms up | low | stand still |
| Thank-you bows | h65-bow-kai | REUSE with a 12 degree dip | low | nod only |

## Thumbnail concepts
- Concept A: Teo's big-eyed face beside a crimson tulip with the red face-star peeking round it, title "FIVE LITTLE STARS" over the deep blue night. Pick: A (a toddler face plus one star is the whole promise, readable at phone size).
- Concept B: the row of five smiling coloured stars over the dark-blue garden wall, the three children small below, text "COUNT TO 5".
- Concept C: the three friends and the finished toy house at sunrise with five stars overhead, text "HAPPY NEW YEAR".

## Duration
Duration recommendation: 3:25 (205.36 s), unchanged: the song sets the length; 70 shots, average 2.9 s, none under 2.0 s. Preview V2 at the existing preview size (640x360); no 4K until the user approves.
`;
fs.writeFileSync(new URL('PLAN.md', import.meta.url), md); console.log('PLAN.md written,', D.length, 'shot rows');
