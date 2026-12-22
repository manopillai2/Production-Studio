// Writes PLAN.md: the creative plan (narrative below) + the shot table generated from shots-def.mjs (the same table direction.mjs compiles, so plan and shots.json cannot drift).
import fs from 'node:fs';
import { SHOTS } from './shots-def.mjs';
const CAMNAME = { DUO_STAR: 'MS two-shot Teo + star 1, slow push', STARS_ALL: 'wide-medium of the whole arch, slow push', TRIO_ARCH: 'trio left, arch right, slow push', TRIO: 'medium three-shot, slow push', W: 'wide, children + arch + village horizon, slow push', W_OUT: 'wide pull-back to a hold',
  TWO_TA: 'two-shot Teo + Ama', TWO_TA_CLOSE: 'close two-shot at the handover', TWO_TN: 'two-shot Teo + Nico', CU_AMA: 'CU Ama', CU_TEO: 'CU Teo', CU_NICO: 'CU Nico', STAR_1: 'CU red star', STAR_2: 'CU blue star', STAR_3: 'CU yellow star', STAR_4: 'CU green star', STAR_5: 'CU pink star',
  STAR5_SOLO: 'medium on the single last star', RISE_2: 'follows the blue star up and away (pan up-right)', RISE_3: 'follows the yellow star up', RISE_4: 'follows the green star up', SKYARC: 'sky shot of the five-star rainbow arc', SKYARC_R: 'tight on green and pink in the arc', RETURN: 'tracks the five stars flying home' };
const rows = []; let t0 = 0; const f = (x) => String(+x.toFixed(2));
for (const [end, key, obj, act, rea, gaze, lyr] of SHOTS) { rows.push(`| ${f(t0)}-${f(end)} | ${obj} | ${act} | ${rea} | ${CAMNAME[key] || key} | ${gaze} | ${lyr} |`); t0 = end; }
const plan = `# Ep 67 "Five Little Stars" (Happy New Year counting song): PLAN v1
Production: studio episode 67 (app number 54), budgeted. Song 205.36 s untouched (STORY-03). Written ${new Date().toISOString().slice(0, 10)} by Claude **Sonnet** in the main session: the single Opus planning call could not start (the memory reserve for helpers was not free, hook "Low memory"), so the one planning round was done here and recorded as one handoff. Learnings loaded: plan, assets, build, check (brief.mjs).

## 1. Audience and emotional goal (F1)
Ages 1-5 and their parents on New Year's morning. Goal: warm, hopeful and playful, then calm. The child learns to count 5 to 1, five colours (red, blue, yellow, green, pink) and five kind actions they can copy on the lyric word: clap, wave, smile, say thank you, share. The song is educational, so the 2:00-2:45 duration experiment does not apply (see Duration).

## Concept
A round grassy hilltop on New Year's night. Three friends, Teo (toddler), Ama and Nico (the ep 63 children, identity only), stand beside a little wooden **star arch** that holds **five face-stars on strings** (red, blue, yellow, green, pink). The village sleeps far below. Each verse one colour star is the spotlight star, the children copy the kind action, and then that star **floats up** to join a growing **rainbow arc** in the sky (5 stars on the arch in verse 1, 4 in verse 2, 3, 2, 1). In the Learning Bridge the five sky stars light in the order of the count and the colours, then all five **fly home** to the arch as the **sun rises** for the final chorus and outro: a brand-new day. Fireworks are only soft slow sparkles (no flashes). Light stays near white; the dome carries the colour.

## Opening 30 seconds
The song has no voice until 11.52 s, so the first 11.5 s are a visual hook that delivers the thumbnail promise (a toddler and five glowing counting stars) with no faked singing (STORY-03, CREATE-01).
| Time | What happens | Why |
|---|---|---|
| 0-2.4 | Teo (on screen at 0 s) looks up; the red star blinks awake with a soft sparkle | hero and the title subject at once |
| 2.4-4.4 | blue (3.3) and yellow (4.6) stars wake on the pulse; fairy lights twinkle | a visible development every 1-2 s, the count to five begins |
| 4.4-6.4 | Ama and Nico point at the waking green (5.9) and pink (7.2) stars | cast on screen within 3 s, curiosity |
| 6.4-9.0 | all three turn to us (shown turn, 6.4-7.3), cheer with arms up (7.3-8.6) | the first copyable action, eye contact |
| 9.0-11.52 | wide view: all five stars lit, the friends wave hello | welcome before the first word |
| 11.52-23.78 | "Happy New Year, hello, hello": all sing and wave, arms up on "cheer"; stars brighten on "sunshine glow" | singing from the first word; development every 3 s |
| 23.78-26.46 | instrumental: soft sparkles drift up, open arms | a purposeful gap, never idle |
| 26.46-38.42 | chorus 1: wave, smile and sing, hands on heart, arms up, a hop on "start" | the main hook, repeated twice more |

## Shot list
Rows: time range | objective | action | emotional reaction | camera framing and movement | gaze/expression | lyric words. ${SHOTS.length} shots, none under 2 s, every cut on a line start or within 0.1 s of it.
| Time (s) | Objective | Action | Reaction | Camera | Gaze/expression | Lyric |
|---|---|---|---|---|---|---|
${rows.join('\n')}

## Movement table
Reuse first (MOTION-CATALOGUE.md), then build only what is missing in the shared package (rule 14). All bodies are the shared posture skill (feet planted by IK) and the contact hand skill; no walking is needed: the children keep their places for the whole film (SCENE-01) and only turn in place.
| Movement | Catalogue id | Status | Difficulty | Fallback |
|---|---|---|---|---|
| Idle stand, breathing, beat bounce | dance-toddler, dance-child | REUSE (bounce and sway built on the idle_stand_a base clip) | low | plain idle |
| Happy hop on "Happy New Year", at dawn | jump-toddler, jump-child | REUSE the hop idea as a 5-7 cm lift on the posture skill | low | no hop |
| Cheer, arms up | emotion-excitement-child, h65-cheer-kai | REUSE as hand goals (arms up) | low | hands to chest |
| Point at a star | h65-point-kai | NEW hand goal (left hand toward the live star position) | low | head turn only |
| Clap (word times of verse 1) | dance-toddler (clap) | NEW hand goals, clap at each sung word | low | hands together at the chest |
| Wave (hello, wave high and low) | h65-wave-mira | NEW hand goal (wave with a hip-high and a high pass) | low | one hand up |
| Smile (hands at cheeks) | h65-cheeks-mira | REUSE (hand goals to the cheeks) | low | hands down |
| Thank you (hand from chin forward + small bow) | h65-bow-kai | NEW hand goal + 12 degree dip | low | nod only |
| Share: hold blocks, give and take | toy-toddler | NEW two-hand handover, palms on the block (MOVE-14, MOVE-16) | medium | hold blocks without a handover |
| Hand on heart | h65-heart-mira | REUSE | low | hands down |
| Turn in place to the stars and back | none (posture heading) | NEW (heading eased <= 85 degrees per second, feet planted) | low | cut |
| Emotions (wonder, joy, tender) | emotion-happiness-child, emotion-curiosity-child, emotion-affection-child | REUSE as face expressions | low | content face |
Candidate/new items are reported with preview v1; none needs approval before it.

## Visual progression and story continuity
Progression: verse k shows 6-k stars on the arch (the count) and one colour reveal; each verse ends with that star's flight to the sky (the payoff); the sky arc grows left to right; the night sky turns to dawn from 150 s (sunrise glow behind the village by 171 s) and the stars come home. Every chorus has its own purpose: chorus 1 = hello and welcome (arch has five stars), chorus 2 = hope (three stars left, two already in the sky), final chorus = arrival (dawn, stars home).
Continuity: the three friends never change place; the arch, village, pines and the star colours are fixed across all shots; a star leaves only on a cut-free flight; the toy blocks exist only from 140.9 s to 149.96 s (hidden by the cut into the bridge); lighting only changes slowly (dawn ramp 150-184 s).

## Camera plan
Cameras stand on the side the children face (the lens side, z positive), 3/4 on the faces; no shot is from behind (CAM-04). Presets: wide (W), trio, trio with the arch, two-shots, close-ups of each child, close-ups of each star, a whole-arch view, tracking shots that follow a rising star, and sky shots of the arc (reverse shots: the children look up). Lenses 26-54 degrees, every shot drifts 3 cm per second (never shaky); transitions are hard cuts on line starts. Sky and rising-star shots use no depth-of-field.

## Singer map
One lead voice: **Ama** sings every line (her mouth moves from the voice). Teo and Nico sing along on the choruses, the colour line of each verse, the bridge and the outro; they listen and copy the actions otherwise. Mouths stay shut in the instrumental intro, gaps and tail (STORY-03). The stars never sing; they blink and wobble.

## Retention plan (F items 4-10)
Main musical hook: "Hello, hello, a brand-new day" (three times, a different purpose each). Learning/interaction chances: five copy-me actions placed on the lyric word with the child's own height in frame (clap 47-56 s, wave 65-74, smile 97-107, thank you 120-124, share 141-150). Possible drop-off moments and fixes: (1) 0-11 s without a voice: a new star wakes every 1.3 s and the children act; (2) the instrumental gaps (23.8-26.5, 74-77, 107-108.7, 126.6-132, 168-171): a star flies up or home; (3) verses 3-5 could feel the same: the count drops, the star colour and the action change, the camera alternates star close-ups, trios, two-shots and sky reverse shots; (4) the bridge: the sky arc is a new picture and the count lights up; (5) 171-205 s: dawn and the sun change the whole look. Weak/repetitive stretches marked: the three choruses repeat the same lines (kept short and varied by camera and light) and the outro tail (196.9-205.4) is a calm hold.

## Thumbnail concepts

- Concept A: Teo, small and wide-eyed, looking up at five glowing coloured face-stars on a wooden arch, text "FIVE LITTLE STARS" over a deep blue-violet night sky. 
- Concept B: the red star close up with the big text "5 STARS", four smaller coloured stars in a row behind, Ama pointing. 
- Concept C: the three friends waving under the rainbow arc at sunrise with "HAPPY NEW YEAR". **Pick: A** (a toddler face plus the stars is the title promise, readable at phone size); the opening 0-2.4 s is exactly this picture.

## Duration
Duration: 3:25 (205.36 s), confirmed. The song is the user's own and the film is educational counting; cutting it would break the counting verses, so the 2:00-2:45 experiment is not applied (recorded as an assumption in docs/learnings/analytics.md).

## Asset needs and risks
No Meshy or other paid asset. Code-built: the star arch, the face-stars, pines, village, sky, sparkles, the toy blocks. The three child GLBs are the ep 63 identities (copied to storage/media/episode-67-stars-cast/). Not available: walking between places (the children never move: this is the fallback), fireworks (only soft sparkles), a Baby Bunny cameo (left out to keep the cast to the three children). Risks: clipping of arms at the handover (hand goals aim for palms 0-1.5 cm from the block); the stars are visible only from the lens side; a first low-res preview is the first time the engine runs this stage (diagnostic clips only, 15 s combined, before v1).

## Quality checks to run (one lightweight pass)
\`node tools/checks/plan-check.mjs 67\` (this plan vs shots.json), \`node tools/checks/check-all.mjs 67\` (numeric: lip-sync, loudness, shot coverage, light ratio), foot-slide and hand-gap measurements where tools exist, the learnings gate, one diagnostic clip pair. Anything that only looking can judge is n/a: visual review off (rule 0c).
`;
fs.writeFileSync(new URL('PLAN.md', import.meta.url), plan);
console.log('PLAN.md', plan.length, 'chars,', SHOTS.length, 'shots');
