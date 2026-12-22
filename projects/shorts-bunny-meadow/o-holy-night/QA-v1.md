# O Holy Night Shorts: QA v1 (previews 540x960, 20 Dec 2026)
Local numbers only (rule 0c; no frames or strips looked at). Source: ep 65 4K final, scene time = film - 5 s.

| Short | Length | LUFS | True peak | Frame-diff median | Phases (every 3rd frame) | Frozen frames | Cuts at (s) |
|---|---|---|---|---|---|---|---|
| 1 Opening | 16.18 | -13.6 | -2.8 | 0.75 | 1.69/1.87/2.25 | 0 | 3.9 6.1 8.3 12.0 |
| 2 Fall on your knees | 23.04 | -13.8 | -4.6 | 0.40 | 1.50/0.68/0.85 | 0 | 7.2 9.5 14.7 19.3 21.9 |
| 3 King of kings | 16.18 | -14.2 | -4.3 | 1.04 | 3.42/2.36/2.60 | 0 | 3.2 5.1 8.1 10.5 13.9 15.9 |
| 4 Love one another | 15.44 | -13.6 | -3.2 | 3.08 | 2.97/3.12/3.36 | 8 (first 0.27 s hold) | 4.6 8.7 13.8 |
| 5 Lullaby finale | 22.88 | -14.0 | -4.0 | 1.65 | 2.63/2.35/3.73 | 0 | 0.8 3.9 6.9 10.4 13.9 17.1 19.9 |

- All 540x960, 30 fps, AAC audio, no black frames, audio -13.6 to -14.2 LUFS (target -14, accept -13 to -15), true peak under -1.5 dB.
- Short 4 first started 0.27 s before a shot change (a one-frame-group flash of the earlier shot): fixed in the cut by holding the first frame of the next shot for 0.27 s (clamp 211.4), no fade.
- Short 2 phases are uneven (1.50 against 0.68/0.85) because one cut frame lands in the first phase of a calm clip (median 0.40).
- Framing comes from head positions (projects/ep65-o-holy-night/v4/shorts-framing.mjs): zoom 0.7 to 1.0, every head fully inside the window or left out; some wide shots show 6 of 9 people. Not judged by eye.
- Not checked (user judges): faces and mouths in the vertical crop, caption timing against the voice (word times are syllable estimates), the Pip teaser against the picture, the known v4 faults (flower across the baby's face ~3:23 is outside these ranges).

## 4K (2160x3840), 20 Dec 2026, on the user's "proceed with 4k"
Same ranges and framing as the previews, rendered with FOURK=1 into `storage/media/shorts/o-holy-night/ep65-final-4k/`. ffprobe: 2160x3840, 30 fps, 16.18 / 23.04 / 16.18 / 15.44 / 22.88 s. Loudness, true peak, frame-difference medians and cut times equal the previews (LUFS -13.6 to -14.2, medians 0.39 to 3.10). Sizes 54-78 MB each (over 30 MB: a smaller share copy is not made yet). Not published.
