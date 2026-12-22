# Silent Night Shorts QA v1 (preview 540x960; local numbers only, no visual review, rule 0c)

| Short | size | fps | dur s | LUFS | true peak dB | frame-diff phases | median | frame 0 luma | cuts (>25) |
|---|---|---|---|---|---|---|---|---|---|
| short-1-silent-night-holy-night | 540x960 | 30/1 | 17.63 | -13.8 | -4.3 | 2.75 / 2.74 / 3.31 | 2.54 | 78 | 3 |
| short-2-sleep-in-heavenly-peace | 540x960 | 30/1 | 18.5 | -13.6 | -3.2 | 1.8 / 2.31 / 1.81 | 1.13 | 66 | 5 |
| short-3-shepherds-quake | 540x960 | 30/1 | 17.63 | -13.8 | -2.6 | 2.04 / 2.81 / 2.06 | 1.87 | 70 | 3 |
| short-4-sing-alleluia | 540x960 | 30/1 | 16.87 | -13.7 | -3.1 | 1.28 / 1.23 / 1.5 | 0.99 | 112 | 4 |
| short-5-radiant-beams | 540x960 | 30/1 | 17.43 | -14 | -3 | 1.99 / 2.27 / 2.44 | 1.68 | 51 | 4 |

Checked: resolution and frame rate; audio present; loudness inside -13 to -15 LUFS and true peak under -1.5 dB; no black first frame; motion phases balanced and median change far under 6; the large frame changes are the planned shot cuts. Framing: every group of singer + neighbours stays inside the portrait window in all 9 sampled times of every shot (smallest margin 0.013 of the frame, `projects/ep66-silent-night/shorts-frame.mjs`). Angel flights (shots 4, 18-19a, 33-34) are the delivered 4K engine motion, unchanged.
Not checked (left to the user): picture look and caption timing by eye, the Pip teaser placement, lip-sync on the sung words (word times inside a line are estimates), and the loop feel: last-frame to first-frame difference is 6-17 because the Pip teaser and captions are on the last frames.
Shorts 4 and 5 open on a group shot (several characters), not a close face; Short 1 opens on the close hovering angel.

## 4K final (21 Dec 2026, user: "proceed with 4k")
Same ranges, framing and overlays as the previews, rendered 2160x3840 (CRF 16) in `storage/media/shorts/silent-night/ep66-final-4k/`. Same local checks, all within the preview numbers: LUFS -13.6 to -14.0, true peak -2.6 to -4.3 dB, frame-difference medians 0.96-2.53, balanced phases, no black first frame. Share copies (1080x1920, about 7.5 Mbps) in `ep66-share-copies/`. Not yet made: per-Short cover images and upload-details notepads (rule 11 package), nothing published.
