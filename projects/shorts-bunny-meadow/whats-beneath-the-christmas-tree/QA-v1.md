# QA, preview set v1 (11 Dec 2026)
Files: `storage/media/shorts/whats-beneath-the-christmas-tree/ep39-preview/`. 540x960, 30 fps, native vertical engine re-render of the v7 shots (the 4K final's scene).

| Short | Length | Loudness / true peak | Median frame change |
|---|---|---|---|
| 1 | 14.8 s | -14.0 LUFS / -1.5 dB | 1.9 |
| 2 | 15.3 s | -14.0 / -2.0 | 2.2 |
| 3 | 14.7 s | -14.0 / -1.8 | 1.7 |
| 4 | 15.0 s | -14.0 / -1.6 | 1.8 |
| 5 | 21.7 s | -14.0 / -1.8 | 1.2 |

Checked: stills every 1 s, first and last frames, lyric text against the film's measured word times, scene match against the 4K film (16:9 frames at three times).
Fixed during the build: caption rows cut off, Pip bubble over a face, gift/bell/train ignored by the camera, dark ceiling band in train shots, Leo half cut in the kitten close-up.

Known limits:
- Shorts 1, 3 and 5 open on the same repeated song line ("What's beneath the Christmas tree?") with a similar picture.
- Short 5 has a busy 1.5 s (about 4.5-6 s) where Mommy and Leo walk round to the kitten.
- Floor fills the bottom quarter of most frames (the captions and YouTube's buttons sit there).
- The motion phases are not perfectly even; no judder was found in the numbers, but the files were not watched as moving video with sound by the build session.
