# Learnings: Music and lyrics

## 8. Music, lyrics and timing

- **Use the user's own song when given.** Project 05 used `Downloads/Slow and Fast.mp3` (Suno). The synthesized placeholder song (`make-song.mjs`) was dropped.
- **Lyric timing from a real recording:**
  1. faster-whisper `small.en` on the CPU with word timestamps, in an **isolated venv** (`projects/ep16-up-and-down/music/transcribe.py`).
  2. **Needleman–Wunsch alignment** of the recognised words to the known lyric lines (`align.mjs`). Whisper mishears words in sung audio, and alignment tolerates that: 48/48 lines were aligned.
  3. Instrumental gaps (intro and breaks) get their own shots (`add-instrumental-shots.mjs`).
- **Check the sync on frames**, not by trust: grab frames in the middle of several lines and compare the karaoke line with the line sung.

## 23. Little by Little Version 3: original song and 11 fixes (29 November 2026)

| Problem | Cause | Fix / rule |
|---|---|---|
| Music damaged at many spots (V1, V2) | I lengthened the song with inserted bars | Use the user's song untouched unless they ask; move shots to the song, never the song to the shots |
| Silver bells "flew" to the tree (hand 32-61 cm away) | One child's next pick-up started before the previous hang ended | After any retiming, measure hand-to-object distance for EVERY pick-up and hang; one person's tasks must not overlap |
| Decorations touched toddlers' faces | Hanging height equalled head height; standing farther back did not help (arms too short) | Toddlers hang below chin height (0.50-0.64 m); measure object-to-head gap |

## Ring Your Little Bells, Version 3 (1 Dec 2026): checking the song without listening
- `projects/ep34-ring-your-little-bells/v3/audio-check.mjs` decodes the stems and checks: instrumental bell strikes sit on real onsets in the instrument stem (10/10), strikes on sung "ding/dong" words have a bell onset in the stem within 60 ms (74/111; the rest ring with the voice), every line has a present vocal in the vocal stem (44/44). It does not say WHO sings: pitch bands separate instruments and ranges, not people; singer identity stays an assumption until the user confirms by ear.

## Singer map: the user's word beats pitch (Little by Little v1, 2 Dec 2026)
- Pitch cannot tell a child from a woman; the user named the daughter for "Baby peeks from the cradle bed" (0:20) and "Come, little baby, up we go!" (1:25). Per-production data copy `glow5-data.json` holds these two changes so the older glow-data.json (other versions) is untouched.

## Ring Your Little Bells rework (ep 41, 2 Dec 2026): solo windows ring on every heard onset
- Pitch bands cannot say which friend a heard bell tone belongs to. In a solo shot (one friend on screen) only that friend's own band rang, so most heard tones had no visible ring. Rule: in a solo window the friend on screen rings on EVERY heard onset of the window (rhythm-based) and the others listen; keep a pitch map only for wide shots. Implemented as `SOLOS` in `Bells3.js`.

## Ep 45: a song with a long wordless second half (8 Dec 2026)
- Speech recognition invented "Thanks for watching!" over instrumental parts. Confirm voice or no voice on a spectrogram before planning lip sync (ep 45: no voice after 62.5 s of 170).
- A second instrumental play-through may not mirror the first (chroma correlation only 0.42). Do not assume an offset; key actions to the beat grid.
