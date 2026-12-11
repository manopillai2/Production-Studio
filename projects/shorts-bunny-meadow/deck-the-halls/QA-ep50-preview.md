# QA: Deck the Halls Shorts, preview set (540x960, 30 fps), 10 Dec 2026
Source: ep 50 final film (v12, 4K), intro offset 5 s. Built with `projects/shorts-bunny-meadow/build-ep50.mjs` + `shorts-ep50.json`: plain native-vertical engine re-render (the authored camera in 9:16; the Jingle Bells shot director is hard-wired to that cast, so no per-shot focus fitting). Output `storage/media/shorts/deck-the-halls/ep50-preview/`; contact sheets/strips in `.../qa/`.

| Short | Film range | Length | LUFS / true peak | Motion (median diff, 3 phases) |
|---|---|---|---|---|
| 1 Fa La La | 26.98-44.3 | 17.3 s | -14.1 / -2.7 | 1.0, [1.7 1.5 2.2] |
| 2 Yule fire + harp | 71.12-88.3 | 17.2 s | -14.1 / -3.4 | 4.6, [4.7 5.2 5.5] |
| 3 Golden star | 88.36-97.4 | 9.0 s | -13.9 / -3.8 | 1.8, [2.9 2.8 2.4] |
| 4 New friend | 123.38-145.1 | 21.7 s | -14.0 / -2.0 | 1.9, [3.3 3.1 3.0] |
| 5 Shh, up goes the star | 157.6-170.0 | 12.4 s | -14.1 / -1.8 | 2.3, [4.0 4.3 4.1] |
All H.264 540x960 30 fps + AAC 48 kHz; phases balanced (no judder); loudness in -13 to -15 (two-pass loudnorm); no intro, no outro, no fades; small logo, no badge; Pip teaser in the last 2.6 s; last 0.28 s dissolves into frame 0.

## Defects and honest gaps
- **Short 3 (9 s, shortest)**: frame 0 is an empty bench for ~1 s before Bo walks in; the lyric starts on that frame. Weak hook.
- **Short 5**: opens close on Noor/Bo from behind with ribbons across the frame (back of head, no face for ~1.5 s). The earlier wide opening was weaker, so this is the lesser evil. Fix needs a per-shot camera angle (an ep 50 director, an engine-side tool change) and was not done.
- **Short 2**: median frame change 4.6 (higher than the others) = the camera follows Auntie's walk; no judder (phases equal).
- Short 1 opens on Auntie Lu close with caption "Fa" highlighted: good. Shorts 2 and 4 open on clean frames (checked on contact sheet).
- Lyric word timing inside a line is an estimate (syllable weights); line times come from the film SRT. Lip-sync not re-measured on the cut.
- Not checked: playback on a phone, audio loop seam by ear, YouTube safe zones beyond the standard overlay positions (same as Jingle Bells).
