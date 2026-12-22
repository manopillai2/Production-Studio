# Ep 69 A Little Better Every Day: Shorts QA v1 (22 Dec 2026), local measurements only (no frame review, rule 0c)
Previews: storage/media/shorts/a-little-better-every-day/ep69-preview/ (540x960, 30 fps). Source: the approved 4K film (A-Little-Better-Every-Day-4K.mp4 audio + SRT), native vertical engine re-render.
| Short | Range (film s) | Length | Loudness | Frame difference (mean / max) |
|---|---|---|---|---|
| 1 Brush, Brush, Shiny White! | 41.2-54.3 | 13.1 s | -13.6 LUFS | 1.26 / 58.6 |
| 2 Wash the Little Germs Away | 54.3-67.2 | 12.9 s | -14.0 LUFS | 1.17 / 69.0 |
| 3 Stretch Up High, Peek-a-Boo! | 67.2-93.2 | 26.0 s | -14.0 LUFS | 2.53 / 57.9 |
| 4 Crunch an Apple, Big Ball, Little Ball | 93.2-118.4 | 25.2 s | -14.1 LUFS | 1.67 / 76.2 |
| 5 Toys Away, Hug Your Teddy, Goodnight | 120.1-142.14 | 22.0 s | -14.0 LUFS | 2.60 / 99.8 |
- Lengths follow the interesting part (user, 22 Dec 2026: not the same length). Max frame-difference values are the hard cuts between shots; means are low (no camera jitter).
- Framing: autoframe-ep69.mjs (children's heads and hips projected per shot). Known limit: the three-child bathroom mirror shots need zoom 0.42 (floor), so the children read small in Short 1.
- Not checked: picture and motion (the user judges).

## Short 4 v2 (22 Dec 2026, user: "Thursday shorts need rework as the board not visible")
- Fix: sign and bloom shots framed on the object (autoframe-ep69.mjs). Thursday sign shot: aim 0.158 -> 0.5, zoom 1 -> 0.807 (sign 0.30 of the film width, now fully inside the vertical window by projection).
- v2: 540x960, 25.2 s, -14.1 LUFS, frame difference mean 1.63 / max 72.1 (cuts). v1 kept in ep69-preview/v1/.
- Shorts 1, 2, 3 and 5 not re-rendered (their sign shots were already centred at zoom 1).
