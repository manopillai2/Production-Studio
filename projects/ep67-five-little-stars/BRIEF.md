# Ep 67 "Five Little Stars" (Happy New Year counting song) - planning brief

Production: studio episode id 67 (app number 54), budgeted (one planning call). Song: `music/song-original.mp3` (the user's own file, 205.36 s, untouched). Lyrics: `LYRICS.txt` (approved, as the user pasted them). Direction: Cinematic (default). Audience: ages 1-5 and their parents; mood: warm, hopeful, playful, calm pacing (not hyper).
Learning goals: count 5 to 1, five colours (red, blue, yellow, green, pink), and five kind actions that match the verses (clap, wave, smile, say thank you, share). The song is educational/counting, so the 2:00-2:45 duration experiment does NOT apply (user-supplied 3:25 song; do not cut it).

## Measured song timing (faster-whisper small.en on the real file; lines sung by ONE lead voice, no duet; `music/words.json`, `music/analysis.json`)
| Start-end (s) | Sung lines |
|---|---|
| 0-11.5 | instrumental intro (no voice) |
| 11.5-23.8 | Intro: Happy New Year, hello, hello / sunshine glow / happy cheer / Happy New Year |
| 23.8-26.5 | short instrumental gap |
| 26.5-38.4 | Chorus (Hello, hello, a brand-new day ... a brand-new start) |
| 38.4-53.1 | Verse 1: five stars, RED, "Clap your hands", clap clap one two three |
| 53.1-56.2 | "Clap your little hands with me" |
| 56.2-74.0 | Verse 2: four stars, BLUE, wave up high, wave down low |
| 74.0-77.3 | instrumental gap |
| 77.3-88.4 | Chorus 2 |
| 88.4-107.0 | Verse 3: three stars, YELLOW, smile for me |
| 107.0-108.7 | short gap |
| 108.7-126.6 | Verse 4: two stars, GREEN, kind words, thank you, thank you |
| 126.6-132.0 | instrumental gap (5.4 s) |
| 132.0-150.0 | Verse 5: one star, PINK, share your toys, one for me one for you |
| 150.0-168.2 | Learning Bridge: Five, four, three, two, one ... colours ... clap, wave, smile, kindness grow |
| 168.2-171.4 | instrumental gap |
| 171.4-183.0 | Final Chorus |
| 183.0-196.9 | Outro: Happy New Year, hello, hello ... Happy days for me and you |
| 196.9-205.4 | instrumental tail |
Pulse about 1.1-1.45 s per beat group. Rule STORY-03: the song is never changed; shots move to the song.

## Hard constraints and problems to solve in the plan
1. The song has NO voice for the first 11.5 s. CREATE-01 wants the hero on screen at 0-2 s and "singing by 5 s": design an instrumental-hook opening (hero and the five stars in a visible, charming action on the beat, a visible development every 5-10 s) that delivers the title/thumbnail promise before the first word at 11.5 s. Do not fake singing; mouths move only on sung lines (STORY-03).
2. 14-16 s of instrumental gaps in the song (see table) get their own purposeful shots (a star arrives, a count, a colour reveal), never idle standing.
3. Verses count DOWN (5 stars to 1) while the colour changes each verse: make the star count visibly drop and the colour reveal a payoff each time; each chorus has its own purpose and progresses (STORY-01, STORY-04).
4. Kindness actions are copyable by toddlers on the lyric word (clap, wave, smile, thank you, share), timed to the lines in the table.
5. Cast and set: reuse approved identities and builders from recent films (ep 61, 64 children Ama/Teo, ep 65/66 sky and star code in `Silent66Sky.js`, doves/lamb/animals) as TECHNICAL scaffold or identity only, never their choreography or story (PLAN rule). New builds must be code-built (no Meshy; no paid calls are approved: list any asset need and stop). Say plainly what the engine cannot do (docs/guides/PRODUCTION-CAPABILITIES.md).
6. Characters move through the shared motion package (rule 14): give the Movement table with catalogue ids or NEW with difficulty and a fallback shot (docs/animation/MOTION-WORKFLOW.md, MOTION-CATALOGUE.md).
7. Thumbnail: three distinct concepts, pick one (text only, planning stage); the opening must fulfil it.
8. The video must work as a Happy New Year film (festive but calm: fireworks only as soft, small, non-flashing sparkles; no loud or flashing light).

## Required deliverable (the plan is saved as PLAN.md and then checked by `node tools/checks/plan-check.mjs 67`)
Use docs/standards/CREATIVE-PERFORMANCE.md section F (12 items) AND these exact sections in markdown: `## Opening 30 seconds`; `## Shot list` (a table whose rows start with a time range like `0-4.2 | objective | action | emotional reaction | camera framing and movement | gaze/expression | lyric words`, covering 0-205.4 s with no gaps; target about 45-60 shots, none shorter than 1.6 s; cuts within 0.1 s of line starts or beats); `## Movement table` (catalogue ids or NEW); `## Visual progression and story continuity`; `## Camera plan`; `## Singer map` (one lead voice: who sings, who listens); `## Thumbnail concepts` (three, with the pick); `## Duration` (confirm 3:25, why); asset needs and risks; the quality checks to run. Keep it implementation-ready and concise.
