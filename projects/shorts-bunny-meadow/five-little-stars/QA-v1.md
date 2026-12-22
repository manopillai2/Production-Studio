# Five Little Stars Shorts: QA v1 (numbers only, rule 0c; previews 540x960, 30 fps)
Script: `projects/shorts-bunny-meadow/qa-ep67.mjs` (ffprobe, ebur128, frame difference at 135x240).

| Short | sec | LUFS | true peak | median diff | phases (every 3rd frame) | max diff (cuts) | first / last mean | loop diff | flat frames |
|---|---|---|---|---|---|---|---|---|---|
| short-1-happy-new-year-hello-h | 27.1 | -14.0 | -2.1 dB | 1.57 | [1.86, 2.24, 2.57] | 50.2 | 102 / 107 | 11.5 | 0 |
| short-2-red-star-clap-your-han | 17.87 | -14.0 | -1.6 dB | 1.45 | [1.69, 2.59, 1.98] | 48 | 95 / 102 | 10.8 | 0 |
| short-3-blue-star-wave-hello-e | 18 | -14.0 | -2.1 dB | 1.83 | [1.73, 2.18, 2.57] | 47.3 | 84 / 93 | 16.6 | 0 |
| short-4-pink-star-sharing-toys | 18.07 | -14.0 | -2.5 dB | 2.62 | [3.01, 3.87, 3.79] | 59.6 | 110 / 118 | 11.5 | 0 |
| short-5-count-the-stars-five-t | 18.44 | -14.0 | -2.0 dB | 0.49 | [1.38, 1.71, 2.47] | 53.6 | 80 / 92 | 18.9 | 0 |

Checked by numbers: size 540x960, 30 fps, audio -14.0 LUFS and true peak <= -1.6 dB on all five, phases balanced and median change low (0.5-2.6, no judder), no flat or black frames, first and last frame brightness close (loop dissolve in the last 0.28 s), no intro or outro in the file, karaoke captions from the film's SRT.
Framing: projected from the film cameras (`projects/ep67-five-little-stars/shorts-frame.mjs`), every group inside the 9:16 window at 9 times of each shot, worst margin >= 0.012.
NOT checked (left to the user): that faces and hands are readable at zoom 0.3-0.5, that the lyric and number labels of the film (burned into the 16:9 picture) are not cut off by the portrait window, the caption timing against the voice, scenery that a wider window may reveal near the lens (the per-shot hide list was made for the 16:9 view), the cover frame, copyright and Made for Kids settings.

Update 22 Dec (user: length follows the interesting part): Short 4 rebuilt as 129.7-149.96 scene s (20.3 s, was 18.1 s); the others unchanged. Short 4 numbers: see qa.json (re-run of qa-ep67.mjs).
