<!-- Ep 65 O Holy Night pass C camera and light; director pass, model: claude-opus-5-5 -->
# Ep 65 "O Holy Night": Pass C plan (camera, light, colour, render tier)

## 1. Completed work
I read the handoff, BRIEF, LYRICS, `timing-lines.json` and `analysis.txt`. I also read the engine code for camera, light, grade and the high-quality tier: `EngineHq.js`, `Cine.js`, and the `SceneEngine.js` lighting, depth-of-field and transition lines. The learnings I read were scenes.md (White light, Ep 54 v2/v5, Ep 58, Ep 60, Ep 62 cameras, all the Ep 64 sections), the export.md sections on the high-quality tier, 4K and star points, and the faces.md lighting notes. I also read the motion catalogue and the Movement-table rules.

This plan covers only camera families and moves, the light story per section, the colour script, where the high-quality tier is used, and a preview GPU budget. It is keyed to song sections and word times. It does not design the set or the shot list; Pass A owns those and wins any conflict. I edited no files, spent no credits and rendered nothing.

## 2. Recommendations

### 2.1 Directions considered (scores 1-5: story / learning / emotion / beauty / feasibility / asset cost)
| Direction | Scores | Verdict |
|---|---|---|
| **A. "Rising Light"** (my own): an up-and-down camera language. CH1 goes low with the kneel, CH2 circles and gathers, CH3 rises and opens out. The light runs from a starry night to pre-dawn to a near-white dawn. | 5/4/5/5/4/5 | **Chosen** |
| B. "Lantern Hearth": lamplit, close and intimate all the way through | 3/3/4/3/5/5 | Rejected: high orange risk (SCENE-02), copies the quiet look of ep 66 Silent Night, flat arc |
| C. "Planetarium": wides led by the sky | 3/4/3/4/4/5 | Rejected: faces small (CAST-01), night frames fall below red/blue 0.85 |
| D. "Nativity Pageant": locked-off stage tableaux | 4/3/3/3/5/5 | Rejected: static, breaks the ep 64 v5 camera-variety rule. Kept only for the final held tableau. |
| E. "Star's Eye": the camera is the star, looking down | 4/3/4/4/2/4 | Rejected: high look-down cameras are banned (ep 64) and it shows the backs of heads |

**Challenge to A.** A dawn ending could clash with the lyric. It does not:
- The last "night" word is at 107.68 and the last "star" word is at 134.68.
- From V3 on the lyric speaks of peace, joy and glory, so the sky can move toward dawn after 228 s without contradicting a word.
- "Yonder breaks a new and glorious morn" (57.0-64.88) gives the promise that CH3 pays off.
- The bright morning star stays visible in the dawn sky.

This is also what separates the film from Silent Night (ep 66), which stays a quiet night. Pass A may veto the dawn. The fallback is "night at its brightest": same keys, sky kept navy, the star's halo largest at the climax.

### 2.2 Emotion, light and camera grammar per section
Loudness numbers are from analysis.txt. Light rises with the song's swells.

| Section (s) | Emotion | Camera grammar | Light state |
|---|---|---|---|
| Intro 0-12.0 (rms 0.07-0.10) | hush, wonder | slow push toward the singer. **The cast is in frame by 3.0 s** (STORY-02), so no pure sky opening. | N1 Starry Wait |
| V1a 12.0-39.98 | wonder, patient waiting | still and low: star-gaze shots and portraits | N1. Softest at "Long lay the world" 31.3-40 (calm, never dark) |
| V1b 39.98-64.88 | hope arriving | tilt-up reveals and small rises | N2 Hope Rising: first shaft at "appeared", the horizon brightens a little at "yonder" |
| CH1 64.88-110.44 (0.13-0.15) | awe, reverence | **goes low**: the camera drops with the kneel, then tilts up to the sky on each "night" | A Angel Light: shafts, white sparkles |
| V2 112.46-163.46 (0.10-0.13) | journey, gathering | **side tracking** with walkers, lowers to manger height on "lowly" | R Star Road: jewel colours (from surfaces), live reflections on the gifts |
| CH2 163.46-209.0 (first peak 0.15-0.18) | majesty, tenderness | **slow arcs and pull-back reveals**, then a sink on "bend" | K Royal Radiance: brightest night |
| V3a 211.12-228.2 (lowest, 0.065-0.095) | love, closeness | closest framings of the film; two-shots, gentle pushes | L Lamp of Love |
| V3b 228.2-262.4 (rebuilding) | freedom, kindness, joy | two-shots for giver and receiver, then group rises | L to pre-dawn: lilac horizon creeps in from 237 |
| CH3 262.96-295.4 (climax 0.17-0.18) | glory, celebration | **rises and opens out** toward the dawn sky | G Morning Glory |
| Outro 295.4-310 (silent from 298) | peace | final front tableau; the move ends by 297, then static, float 0 | light holds still |

### 2.3 Camera families
These are hard numbers for every shot. Pass D's solver applies them; no hand-placed lenses (ep 54 v2/v5, ep 04 reframe).

| Id | Family | Use | Lens rules |
|---|---|---|---|
| F1 | Star-gaze, low 3/4 front | sky words with the singer | lens 0.8-1.3 m high, tilted up ≤22°, star in the upper third, singer's gaze within 10° of the star, head turn ≤115° |
| F2 | Sky insert or POV (no faces) | only in **instrumental windows** (2.4) | fov 44-60. Tilt-up ≤35° is my assumption; the ep 64 22° limit is written for faces. Float 0. |
| F3 | Portrait (medium close) | sung lines | distance ≥2.8 m, fov 44-48, at eye height, singer turned ≤45° from the lens, key light from the lens side |
| F4 | Two-shot, giver and receiver | love, comfort, "break", "brother" | lens at the side or front of the action, 3.0-3.6 m, fov 44-50, both faces visible, held ≥3 s (CAM-01, ep 62 d5) |
| F5 | Group arc | "we stand", "rejoices", "praise" | 4-6 m, fov 48-58, open arc, children in front, every head shown (CAM-03) |
| F6 | Reverence pedestal | "Fall on your knees", "lowly bend" | the camera drops 0.3-0.5 m in step with the kneel or bow and stays at the performers' eye height. Never above 2.0 m, never looking down more than 8°. |
| F7 | Side track | "Led by the light", wise men | parallel at 3.5-4.5 m, same speed as the walkers (≤0.6 m/s, MOVE-02), walkers side by side and 3/4 toward the lens |
| F8 | Listener reaction | children, pets | inside a two-shot with the singer while she sings; listener-only only in instrumental windows |

**Move rules:**
- Push in 5-12% over ≥5 s. Pull out ≤0.3 m/s. Rise or sink 0.2-0.6 m. Arc ≤25° per shot at ≤6°/s.
- Translation ≤0.35 m/s. Field-of-view change ≤4° per shot.
- Rack focus with `camera.focus`. Float 0.3-0.5 on still shots.
- Every key uses the engine's smootherstep. No whip, shake or handheld.

**Distance rules:**
- Lens ≥2.8 m from faces.
- Lens ≥1.5 m from props, trees and the back of any head.
- Lens ≥0.6 m from walls.
- No solid taller than 0.7 m between the lens and a face.
- No drooping crown within 3 m of the lens line.
- Never 2.5-9 m high looking down.

**Cutting rules:**
- Each shot differs from the one before: ≥25° of yaw, or ≥0.5 m of height, or a different family.
- 10 different lens positions in the first 10 shots (ep 64 v5).
- Cut on phrase boundaries.
- `auto` transitions dissolve at section changes. One `dip-white` of ≤0.6 s goes at 262.6 into "Christ is the Lord"; its length is unverified (2.6).
- Rough count is 52-58 shots of 5-7 s each:

| Section | Shots |
|---|---|
| Intro | 2-3 |
| V1 | 9-11 |
| CH1 | 7-8 |
| V2 | 9-10 |
| CH2 | 8-9 |
| V3 | 9-10 |
| CH3 | 6-7 |
| Outro | 1-2 |

**Face size ("faces read large").** I measure each actor's own head height as a share of the frame height (ep 54 v5 per-actor units). Inside the ep 64 limits (≥2.8 m, fov 44-60):

| Framing | Head height share of frame |
|---|---|
| Portrait | 12-17% |
| Medium | 9-12% |
| Group | 6-9% |
| Establishing (gaps only) | ≥4% |

- At 2.8 m and fov 44 the frame is 2.26 m tall. A 0.30 m adult head is then about 13% and a 0.36-0.40 m child head 16-18%.
- **Floor:** on every sung word the singer's head is ≥10% of the frame (≥36 px at 360p), except declared wides, which are ≤15% of sung time.
- Lyric captions: faces stay out of the bottom 30% of the half-frame.

Bigger faces are possible only by relaxing a rule; see 5.

### 2.4 Singer map, camera side
- The woman (W) sings every line, 12.0-297. She is the only mouth that moves, choruses included (solo recording; STORY-03). Pass B confirms.
- W is in frame on every sung word. Her face is readable (turned ≤45° from the lens) for ≥70% of sung time. The rest is profile or over-the-shoulder while she looks at the star or the cradle, with ≥¼ of the face visible.
- **Windows where shots without W may go** (no word in words.json for ≥2 s; Pass D must confirm no vocal with the FACE-02 loudness blend):

| Window (s) | Note |
|---|---|
| 0-12.0 | but the cast is in frame by 3.0 s |
| 28.2-31.3 | probably a held "birth" plus accompaniment; verify |
| 177.7-180.6 | |
| 192.8-196.4 | |
| 209.0-211.1 | the vocal holds "lowly" until about 209.0, per the analysis gap |
| 297.5-310 | |

- **Not safe:** 269.7-272.6. Line 31 has `first_word_missed: true`, so the "O" is sung in that window.

### 2.5 Lyric cue sheet (light event, lens requirement, effects)
Sky words (SCENE-08): the sky or star is fully in frame on the word and W looks at it. The "night" words are at 14.02, 21.98, 81.14, 88.82, 96.82, 104.34 and 107.68. "Stars" is at 15.9, "light" at 114.64 and 132.34, "star" at 134.68, "morn" at 63.32. Every one needs F1 or an over-the-shoulder shot of W, and the sky-in-frame count is reported before delivery.

| Time | Word | Light (`lighting.keys`) | Lens | Effects |
|---|---|---|---|---|
| 0-3 | (intro) | N1 | F5 wide with the cast and the star, push 6% | star points |
| 14.02 / 15.9 / 17.08 | night / stars / brightly | bloom 0.45 to 0.55 over 1.5 s; star brighter ×1.25 | F1 | calm twinkle at the star (`rate` 0.5) |
| 21.98 | night | — | F1 reversed, over W's shoulder, low | |
| 24.06-28.18 | dear Saviour's birth | lamp at the birth place visible, small | push 8% toward the place (named object fully in frame) | |
| 31.34-39.98 | Long lay the world ... pining | hemi -10%, bloom 0.40, vignette 0.22; faces stay above the brightness gate | F5 still, waiting faces | |
| 41.44-42.54 | appeared | shaft 0 to 0.25; star ×1.4 | tilt-up reveal from faces to the star (ends ≤22°) | sparkles |
| 43.7-47.06 | soul felt its worth | key 2.35 to 2.5 | F3 | |
| 49.5 | thrill | — | F4 with W and children | sparkles |
| 53.6-57.0 | weary world rejoices | — | F5 rise 0.3 m | |
| 57.66-64.88 | yonder ... glorious morn | horizon band brightens about 15% (hint of dawn); bloom peak 0.55 at 62.38 | over-the-shoulder low toward the horizon (W points) | |
| 64.88-69.42 | Fall / knees | shaft 0.35 to 0.5 | F6, drops 0.35 m with the kneel | white motes in the shaft |
| 76.46 | angel voices | — | F1, heads tilted up | sparkles |
| 84.68 | divine | bloom 0.6 | arc 15° | sparkles |
| 91.76-95.5 | Christ was born | rim 1.0 to 1.3 and bloom 0.6 to 0.7 over 1 s, then settle | the cradle and W's face, held ≥3 s | shaft 0.5; sparkles at 92.94 |
| 96.82 / 104.34-110.44 | night ... divine | settles to V2 level over 110.4-112.5 | widest shot of CH1: group, sky and star, pull-out 10% | |
| 114.64 / 132.34 / 134.68 | light / light / star | — | F7 then F1, star large | sparkles at 134.68 |
| 124.36-128.44 | cradle we stand | — | F5 arc at child height, cradle fully in frame | |
| 140.24 | wise men | live reflections on (gifts) | wise men walk in from outside the frame (SCENE-01), F7 | |
| 147.98 / 153.86 | King / manger | practical lamp +10% | lens drops to 0.8-0.9 m; manger and baby fully in frame | |
| 161.8 | friend | — | F4 | |
| 163.46-170.78 | He knows our need | swell: key 2.2 to 2.5 over 2 s | F3 push 6% | |
| 171.46-177.72 | weakness ... stranger | — | F4 comfort, both faces | |
| 180.66-185.2 | Behold your King | shaft 0.5 | pull-back reveal: baby and W, then the whole group under the star | sparkles at 183.46 |
| 187.58-192.84 | lowly bend | — | F6 sink 0.3 m | |
| 196.46-201.0 | Behold (2nd) | sparkles instead of shaft (a shaft only works with its source ahead of the lens) | reverse angle: group faces from the manger side | |
| 201.5-209.0 | bend | CH2 peak, then eases from 205 | F6 widest reverent tableau | |
| 215.72 | love | hemi 0.5, bloom 0.4 | F4 hug, both faces from the front | |
| 224.98 | peace | — | push 6% | |
| 230.9 | break | shaft flash 0 to 0.3 to 0.15 over 1.2 s | F4: object and both faces | sparkles |
| 234.88 | brother | — | F4: two children facing the lens | |
| 237-262 | (pre-dawn) | sky ramp starts; hemi 0.5 to 0.65; key 2.1 to 2.4 | | |
| 248.7 / 252.5 | joy / raise | — | F5, rise 0.3 m on "raise" | sparkles |
| 260-262.4 | holy name | swell | F3 | |
| 262.96 | Christ is the Lord | dip-white ≤0.6 s; dawn step; key 2.4 to 2.7 | tilt-up wide from the group to the bright sky | |
| 272.58 | praise His name forever | — | F5 front low, arms up | sparkles |
| 277.1-291.0 | power and glory evermore proclaim | shaft 0.45 at 282.38 | **2 shots** (277-284 and 284-291): one continuous rise with pull-out, faces ≥8% | sparkles at 290.14 |
| 291-297 | His power | settle | final front tableau, push 4%, ends at 297 | |
| 297-310 | (silence) | frozen | static, float 0 | calm twinkle only |

### 2.6 Light parameters (`lighting.cine` and `lighting.grade` per section)
These values apply to every section:
- Grade `temp` is **0**.
- `highlights` is '#FFFFFF'.
- Light colours stay near white.
- Warmth only on small practical lights: '#FFF1DC', reach ≤2.4 m, intensity ≤1.2 (ep 58).

| State | Hemi sky / ground / i | Key (`sun`) colour / i | Rim colour / i | env | exposure / sat / contrast / bloom / threshold / vignette | shadows tint |
|---|---|---|---|---|---|---|
| N1 | '#C8D2F0' / '#3E4258' / 0.55 | '#F2F5FF' / 2.2 | '#D6E0FF' / 0.8 | 0.30 | 1.06 / 1.06 / 1.06 / 0.45 / 0.80 / 0.18 | '#141A33' |
| N2 | '#D2DAF4' / same / 0.60 | '#F4F6FF' / 2.35 | '#DDE6FF' / 0.9 | 0.30 | 1.08 / 1.06 / 1.06 / 0.50 / 0.80 / 0.17 | '#141A33' |
| A | '#DCE2F8' / '#44485E' / 0.65 | '#F7F8FF' / 2.4 | '#F0F3FF' / 1.2 | 0.35 | 1.10 / 1.05 / 1.05 / 0.60 / 0.76 / 0.15 | '#161C36' |
| R | '#C4D0EE' / '#3E4258' / 0.55 | '#F2F6FF' / 2.2 | '#D0DCFF' / 0.85 | 0.35 | 1.05 / 1.10 / 1.07 / 0.45 / 0.80 / 0.18 | '#141A33' |
| K | '#D8E0F8' / '#46495E' / 0.70 | '#F8F9FF' / 2.5 | '#F4F6FF' / 1.2 | 0.40 | 1.10 / 1.12 / 1.06 / 0.60 / 0.76 / 0.14 | '#161C36' |
| L | '#C8D0EE' / '#3E4258' / 0.50 | '#F2F5FF' / 2.1 | '#D6E0FF' / 0.7 | 0.30 | 1.04 / 1.06 / 1.04 / 0.40 / 0.80 / 0.20 | '#141A33' |
| G (dawn) | '#EEF2FF' / '#6A6E7E' / 0.95 | '#FFFFFF' / 2.7, low and front-side | '#FFFFFF' / 1.1 | 0.55 | 1.10 / 1.10 / 1.06 / 0.50 / 0.80 / 0.12 | '#1E2438' |

**Face light rules:**
- The key comes from within ±35° of the lens axis, 20-35° high, for every singer shot.
- The star or sky is the **rim, never the key on a face**. A light from above and behind leaves faces black (scenes.md trap).
- No coloured light on faces.
- Eye material emissive 0.32 under crowns, hoods and veils (faces.md).
- Face layers use `receiveShadow` false (FACE-03).

### 2.7 Colour script
Colour comes from surfaces, never from coloured light (ep 55 v7, ep 64 v2).

| State | Sky (top / horizon) | Surface accents | Red/blue target (median) |
|---|---|---|---|
| N1 | violet-navy '#232A5C' / lavender '#4B4F8C', white star points | cream lantern, small | 0.90-1.10 |
| N2 | horizon lifts to '#6E78B8' | white-gold star core '#FFF6E8' | 0.90-1.10 |
| A | silver-blue halo around the star | white robes and pale rose | 0.92-1.12 |
| R | cobalt '#1F3A66' | ruby, emerald, sapphire, gold on the wise men | 0.92-1.15 |
| K | royal blue with the largest halo | most saturated jewel tones at the cradle | 0.95-1.20 |
| L | soft navy-violet; from 237 a lilac band '#8E92C8' | lamp-lit small objects | 0.90-1.15 |
| G | '#9DB8E8' to '#B9D0F2' / '#EEF1FA', with a thin pale-rose band '#F1DCE6' (≤10% of the sky) | everything brightest; stars fade by 272; the Star stays until 291 | 0.95-1.18 |

Surface limits:
- Straw stays pale and low in saturation, about '#C8B688' (ep 58 measured 1.38 median with darker straw).
- Gold gifts stay small in frame.

### 2.8 Render tier: where it is used, and the preview budget
**Episode default:**
```
look.hq = { ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.35, env: false, envSize: 128, aniso: 16, maxPx: 16e6 }
```
- Supersampling, 8x MSAA, 4096 soft shadows and ambient occlusion run on every shot.
- The live reflection probe is **off by default**. The engine's default `env: true` would run a cube capture in every shot.

**Per-shot `lighting.hq` overrides** (they merge over the default; checked in `SceneEngine.js` line 899):

| Zone | Where | What |
|---|---|---|
| Z0 faces | every portrait and close shot | ao 0.30, so ambient occlusion does not darken eye sockets or necks under hoods (my assumption about its effect) |
| Z1 shafts (10-14 shots) | 41.4-47; 64.9-79.7; 91.8-95.5; 180.7-185.2; 201.5-209; 230.9-232; 277.1-291 | `shaft {pos: star or light source in shot coordinates, k 0.25-0.55, color '#F6F4FF'}`. The source must be ahead of the lens and ≥15% of the frame away from faces, because the radial smear hazes whatever lies between. |
| Z2 live reflections (≤12 shots) | 138.5-207.2 and CH3 wides, only where a metal or glass object (gifts, crown, lantern) covers ≥3% of the frame | `env: true, envAt: object position`, envRate 2 (4 during light ramps, as the code comment advises) |
| Z3 particles | all night shots; bursts only at the cue words in 2.5 | star points about 2,500-3,000, **sized by drawing-buffer height** (ep 55 4K lesson); sparkles ≤3 sets per shot, n ≤40, ≥0.2 m at 6 m (scenes.md); motes ≤120 inside shafts. Each is one draw call. |

Depth of field:
- ≤0.4 on sky words, so the named star stays sharp and does not blur into a disc.
- 0.9-1.2 on portraits, focused on the singer's head.

**Override every warm default colour** (these are the default values in the engine):
- shaft colour '#ffd9a0'
- sunbeam '#FFD9A0'
- motes '#FFE7B8'
- spotlight '#FFE2A8'
- sparkles '#FFE58A'

Use '#F6F4FF' / '#F4F6FF' / '#FFFFFF', and '#CFE6FF' for the second sparkle colour.

**Preview GPU budget at 640x360** (internal 1280x720, 8x MSAA). These are caps; the GPU numbers are estimates and unmeasured.
- Points in frame ≤6,000 per shot.
- One shaft per shot (the engine supports one).
- Live reflections in ≤12 shots, envSize 128 for the preview (256 kept for any later 4K).
- About 1.5-3 GB of GPU memory per preview browser. Measured for comparison: 6-6.9 GB at 4K, and 45 shots of the Bells4 draft at 640x360 with the tier in 88 s.
- Before any preview, run `tools/resources.mjs` (CAST-04) and message the ep 66 Silent Night session (PROC-05).
- If a draft is slow or runs out of memory, cut in this order: envSize to 64, envRate to 1, reflections off outside the gift shots, aoR to 0.25, sparkle n -30%. **Never** cut supersampling, the star points or the shafts on named beats.

### 2.9 Movement table (camera-coupled rows only)
Pass B owns the full table.

| Time | Character | Age | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| sky words | all | — | look up at the star | engine `gaze` (not the motion package) | wonder | gaze within 10° of the star |
| 49.5 | children | child | surprise | emotion-surprise-child | thrill | — |
| 57.66 | W | adult | point to the horizon | NEW, easy (wrap captured `point_direction`) | hope | gesture hand on the side of the target (MOVE-04) |
| 64.88-69.42 | W | adult | kneel on one knee, look up | kneel-adult | reverent joy | knee planted |
| 64.88-69.42 | children | child | kneel, hands together | NEW, medium (captured `kneel_down` plus clasped hands side by side, MOVE-13). Fallback: sit-floor-child, hands together, camera at seated eye height. | reverence | — |
| 140.24 | wise men | adult or elderly | walk in from outside the frame | walk-adult / walk-elderly (walk_happy cruise only, MOVE-02) | dignity | gifts carried in the hand |
| 187.6-192.8, 201.5-209 | adults | adult | bow | NEW, easy (wrap captured `bow`) | reverence | — |
| 215.72 | W and a child | adult + child | hug from the front | hug-adult-child | affection | hands on the back, gap ≤1.5 cm |
| 234.88 | two children | child | hand in hand | NEW, medium (child-to-child hold). Fallback: side by side, shoulder lean, no contact. | friendship | palm gap ≤1.5 cm |
| 248.7 | children | toddler or child | happy bounce | dance-toddler / emotion-happiness-child | joy | — |
| 272.6-291 | all | — | arms up, open arms | NEW, easy (wrap `f62_cheer_arms_up`, `f62_open_arms_welcome`) | glory | — |

All catalogue actions are in v2 (candidate), so `motionVersion: 'v2'` is needed and must be stated in the delivery note.

### 2.10 Assets
- **Paid Meshy calls: 0 calls, 0 credits.**
- Code-built: star sprite (white core, pale halo); star points scaled by buffer height; a sky dome with a colour ramp driven by song time; shaft source markers. All are simple code in the stage.

### 2.11 Risks and how this plan prevents them
| Risk | Prevention |
|---|---|
| Orange creep (SCENE-02; ep 5, 42, 43, 58) | temp 0; warm defaults overridden (2.8); pale straw; gold props small; red/blue measured |
| Night frames below red/blue 0.85 (sky dominance) | violet-navy sky; sky ≤45% of face frames; sky inserts reported separately (assumption in 4) |
| Dark faces at night or under crowns | front key; eye emissive 0.32; face brightness gate (2.12) |
| Back of a head, or a lens in a tree, bush or prop (ep 58, 60, 62, 64) | solver with obstacle boxes; solids >0.7 m count; Pass A's facing plan comes before the lenses |
| Same angle repeated (ep 64 v5) | adjacent-shot difference rule |
| Sky word without sky (ep 64 d3) | cue sheet plus sky-in-frame count |
| Pop-ins (ep 64 d3) | the wise men enter as walks shown inside the shot |
| High look-down cameras (ep 64) | ≤2.0 m high, ≤8° down |
| Bloom washing out white robes | threshold 0.76-0.82; clipped pixels ≤0.5% of each face box |
| Shaft haze over faces | source ≥15% of the frame away from faces, k ≤0.55 |
| Duplicating Silent Night | dawn arc, shafts, jewel tones, vertical camera language |
| GPU contention with ep 66 | PROC-05 message and a resources check first |

### 2.12 Quality checks
All are numeric technical checks. Visual review is off (PROC-14), so "n/a: visual review off".
1. Red/blue for every frame, one every 3 s: median inside the section band in 2.7; no frame at 1.5+; frames outside 0.85-1.3 listed with what is in them.
2. Singer face box: mean brightness ≥0.42 and ≥1.5x the background at night. Dark connected masses (brightness <28 over >3% of a still) are zero.
3. On every sky word: sky object in frame, gaze within 10°, head turn ≤115°.
4. Head share bands and the ≥10% singer floor. Lens distance ≥2.8 m from faces, ≥1.5 m from props. Look-up ≤22°. Lens height ≤2.0 m.
5. `projects/ep33-where-is-santa/v6/check-vis.js` on every group shot (CAM-03). An unknown stage that reports nothing counts as "not measured" (ep 54 v2).
6. Adjacent shots differ by ≥25° or ≥0.5 m. Camera speeds within the move rules. Faces out of the caption zone.
7. Lip-sync check (`check-lipsync.js`, FACE-02): only W's mouth moves. The windows in 2.4 are confirmed free of vocal.
8. Draft timing and GPU memory recorded against the 2.8 budget.

## 3. Evidence
- Rules applied and how:
  - **CAM-01, CAM-03**: the camera families, distances and hold times.
  - **SCENE-02**: near-white light, temp 0, red/blue gates.
  - **SCENE-08**: sky-word cues.
  - **STORY-02**: cast on screen within 3 s; named objects fully in frame.
  - **STORY-03**: singer map and insert windows.
  - **CAST-01**: face-size bands and child eye height.
  - **FACE-02, FACE-03**: lip-sync windows and face layers.
  - **SCENE-01**: walk-in entrances; hugs from the front.
  - **SCENE-05**: giver and receiver faces in two-shots.
  - **SCENE-07**: lamps at the nativity place.
  - **MOVE-02**: tracking speed.
  - **MOVE-04, MOVE-13, MOVE-16**: the contact rows in the Movement table.
  - **MOVE-15**: catalogue ids.
  - **CAST-04, PROC-05**: GPU budget and coordination.
  - **PROC-01, PROC-02, PROC-14**: preview only, no visual review.
- Topic sections read:
  - scenes.md: "White light" (537-555), "Ep 58 v1", "Ep 54 v2/v5" (772-806), "Ep 60", "Ep 62 v2 camera" (891), every Ep 64 section (860-916), the Cine traps (155-185).
  - export.md: notes on the high-quality tier, maxPx, black 4K frames, star points (193-196, 269, 318).
  - faces.md: eye emissive (161).
- Engine facts used (paths under `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\`):
  - `EngineHq.js`: the HQ_DEFAULT values, `lighting.keys` blending, `_liveEnv` and envRate, the shaft needs its source ahead of the lens.
  - `Cine.js`: the GRADE_DEFAULT values and the warm default colours (lines 68, 82, 162, 169, 178, 189).
  - `SceneEngine.js`: lighting fields (1400-1404), the per-shot merge of the tier (899), depth-of-field by shot size (930-934), the TRANSITIONS list including `dip-white` (140).
- Timing: `projects/ep65-o-holy-night/music/timing-lines.json`; line 31 has `first_word_missed`; line 23 ends at 207.16, with the analysis gap from 209.0. Loudness: `projects/ep65-o-holy-night/music/analysis.txt`.

## 4. Assumptions
- Pass A's set allows the star to sit about 18-30° above the horizon as seen from the main positions, so it can share the frame with faces while the lens tilts up ≤22°.
- Pass A accepts the dawn arc from 237 s; the fallback is in 2.1.
- Sky inserts with no faces may tilt up to 35°.
- Frames that are mostly sky may read below red/blue 0.85; they are reported, not forced.
- Ambient occlusion darkens faces enough to justify ao 0.30 on close shots.
- The GPU memory and time figures for the preview are estimates.

## 5. Unresolved issues (the user decides)
- **Face size against the toddler lens rule.** The ep 64 limits (≥2.8 m, fov 44-60) cap an adult face at about 13% and a child at 16-18%. If the user wants bigger faces, allowing fov 36-44 on portraits would give an adult about 16% and a child 20-22%.
- **The baby's face.** Under the same rule the baby's head is only about 7-9% of the frame. Option: a single baby insert at 2.2 m, which needs the user's agreement.
- **Night sky inserts below red/blue 0.85.** Accept and report them, or brighten the sky.

## 6. Technical dependencies
1. A sky dome with a colour ramp driven by song time; `lighting.keys` does not drive the dome.
2. Star points sized by drawing-buffer height.
3. Warm default colours overridden in the stage.
4. A camera solver for this stage that knows each actor's head height, the obstacle boxes, the star-in-frame and gaze tests, and the rules in 2.3.
5. A light-measurement script for this stage (red/blue, face brightness, dark masses); `tools/checks/home54-check.mjs` has light code to adapt.
6. A check-vis adapter for the new stage.
7. Confirm that `dip-white` works and how long it lasts.
8. `motionVersion: 'v2'` for the catalogue actions.

## 7. Next actions
1. Merge with Pass A's locked concept and set; A wins conflicts. Merge with Pass B's singer map.
2. The builder implements the dependencies in 6.
3. Run the solver, then a `--draft` render, then the numeric checks in 2.12.
4. Deliver preview v1 once and stop (PROC-01).

## 8. Validation status
- Checked: the engine source code for every parameter named here; the word and section times; the loudness blocks.
- Not done: no render, no stills, no measurement of GPU time or memory, red/blue or face size. Every threshold above is a target for Pass D to measure.
- Pass A and Pass B outputs were not available to me.

