# Baa Baa Black Sheep: brief (new production, episode 63; user 17 Dec 2026)
User words: "start the skill for new project" + lyrics + song file `storage/media/songs/Baa.mp3` (user original, untouched; copy in `music/song-original.mp3`). Then: "this song is sung by a small toddler, listen to the voice, understand the emotion and direct it accordingly - this instruction is for opus director, do your best" and "apply all the learnings".
Song: 179.6 s, 48 kHz stereo mp3. Lyrics: `LYRICS.txt` (4 verses of 8 lines, instrumental intro, a 33 s instrumental break, outro). Direction: Cinematic (default; user did not choose). Paid generation (Meshy): none, code-built cast, no budget requested.
Audience: toddlers 1-5. Singer: ONE small toddler voice (the whole song; no adult, no chorus). Nobody else's mouth moves (STORY-03); the toddler is heard, so a toddler-aged character is on screen as the singer.

## Measured so far (music/words.json, music/timing.json)
Intro 0-7.2 | V1 7.2-23.2 + wool lines 24.2-39.5 | V2 40.5-55.2 + hats 55.2-71.3 | BREAK 71.3-104.5 (33 s instrumental) | V3 104.6-137 | V4 137-170.7 | outro 170.7-179.6 (toddler ends "Baa Baa Baa" 177.1-179.2).
Delivery: tempo ~60 bpm (1.0 s beat, may feel half-time of 120), unhurried; sung pitch median ~280-335 Hz (a small child's range); vocal loudness steady (rms 0.14-0.18), a lift in verse 3 (~120-135 s) and quieter, slower, softer first-half-of-verse-4 to the goodnight, low final outro. The break (72-104 s) stays energetic with high bright instrument pitch (430-500 Hz) = a "play" section, not a sleepy one.
Honest note: the model cannot hear audio; emotion is inferred from measured energy, pitch, tempo, pauses and ASR (it heard "wall" for "wool" and "little friends" for "meadow friends": toddler diction, keep the user lyrics). The director must also read `music/words.json` and ask the user's ear to confirm anything unclear.

## User instruction for the Opus creative director (17 Dec 2026, verbatim)
"this song is sung by a small toddler, listen to the voice, understand the emotion and direct it accordingly - this instruction is for opus director, do your best"
Director: first write an EMOTION MAP (per section: what the toddler voice feels, energy, what the child viewer should feel; the toddler is proud, playful, a little shy, sleepy at the end), then design cast, shots, camera, light, motion and colour from it. A toddler singer means a toddler character sings (small, round, big-eyed), moving in a toddler way (wobbly bounce, not adult choreography). PLAN.md must open with the emotion map. Every pass (A-C) gets this line in its handoff.

## Rules applied
Learnings brief plan,assets (23 rules, see execution log); drawn cartoon faces (CAST-08; level-5 realism dropped); near-white light, no orange cast; costumes as real cloth (CAST-09); no clipping (MOVE-01); Rule 13 human motion from the Motion Lab; PROC-01/0a: one delivered v1 then STOP; no 4K (PROC-02).
Open: creative plan (Opus director in parallel passes A-C), episode 63 creation (needs a studio server; none started; check no render is running first, PROC-12), setup-episode63.mjs, clipping contact manifest.
