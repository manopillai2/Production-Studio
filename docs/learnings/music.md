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
