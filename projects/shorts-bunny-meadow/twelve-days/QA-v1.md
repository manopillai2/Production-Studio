# QA v1: ep 51 The Twelve Days of Christmas, 12 Shorts previews (540x960)
Tool: `node tools/twelve/shorts-qa.mjs storage/media/shorts/the-twelve-days-of-christmas/ep51-preview` (numbers in `qa-numbers.json`), plus a 7x2 time strip (every 1.5 s) of every Short viewed by hand.

| Short | dur s | MB | LUFS | true peak dB | median frame change | loop first/last diff |
|---|---|---|---|---|---|---|
| 1 | 9.63 | 2.3 | -14.0 | -2.0 | 1.07 | 12.1 |
| 2 | 11.23 | 2.7 | -14.0 | -1.7 | 0.85 | 14.5 |
| 3 | 14.83 | 3.0 | -14.0 | -1.7 | 1.20 | 10.1 |
| 4 | 17.13 | 4.8 | -14.0 | -1.5 | 1.24 | 10.9 |
| 5 | 18.43 | 5.0 | -14.0 | -1.5 | 1.29 | 10.4 |
| 6 | 18.47 | 4.4 | -14.0 | -1.6 | 0.74 | 10.8 |
| 7 | 18.01 | 3.6 | -14.0 | -2.7 | 0.45 | 11.8 |
| 8 | 17.53 | 4.7 | -14.0 | -1.9 | 0.96 | 16.1 |
| 9 | 18.31 | 6.0 | -14.0 | -1.7 | 0.92 | 15.9 |
| 10 | 18.33 | 5.9 | -13.9 | -1.8 | 1.40 | 15.5 |
| 11 | 18.27 | 6.3 | -14.0 | -3.3 | 1.69 | 9.9 |
| 12 | 18.27 | 6.1 | -13.9 | -1.8 | 1.34 | 8.3 |

All: 540x960, 30 fps, audio present, -14 LUFS, true peak below -1.5 dB. Looks: logo top-left, "The 12 Days n/12" pill, colour number badge top-right, karaoke lyrics, Pip teaser in the last 2.6 s, no intro, no outro, loop dissolve.

## Fixed this round
- Two-group shots (g8+g7, g10+g9) followed the wrong group: the camera now follows the number being sung.
- Lyric lines of 7+ words lost their last word (caption sheet too tall): sheet is now 2 columns.
- Cameras in a moving film shot no longer chase the film dolly; the portrait camera keeps the shot's start direction and follows the focus group.
- Foreground poles/trees blocking (Short 8 shot 43, Short 12 shot 87): occlusion scoring plus per-shot overrides in `directions.json`.

## Known weaknesses (not fixed, honest)
- Shorts 1 (9.6 s) and 2 (11.2 s) are under 15 s because those verses are short in the song.
- Frame-difference check: median change is low (0.45-1.7, smooth), but Shorts 4, 5, 9, 10, 11 have runs of fast motion (about 0.5-1.5 s, 14-60 grey levels) where the focus group (kids on the sled, ladies, lords) moves quickly or the camera re-frames after a cut. I looked at these in the strips: framing holds, but they are lively, not calm.
- Short 5 and 9 open scenes (kids with the sled) have a candy-cane or pole passing the lens for a moment.
- Short 12 opening: "eleven" badge at the start of the verse because the recording sings "eleventh"; the 12 badge appears when the drummers arrive. The recording never sings "twelve drummers".
- Verse 6's first two lines have no recogniser timings (cues set by hand).
- Not checked: playback on a real phone; the 1080x1920 final render (not rendered, needs approval).

## Round 2 (user feedback: slow down unfinished endings)
- Shorts 6-12 end mid-verse: last 3 s slowed (0.92 to 0.62), music fades 0.9 s (`tools/twelve/shorts-ritard.mjs`). New folder `ep51-preview-r2/`; the first set is kept in `ep51-preview-v1-first/`. Lengths 18.4-19.5 s, -14.0 to -14.1 LUFS, true peak under -1.5 dB.
- Fixed in the render: frame 0 / loop target showed the previous verse; the tail leaked into the next shot. Checked frame 0 pairs and the last frame of Shorts 4-12 by eye.
- Not checked: the new endings by ear on a phone (only waveform levels and frames).
