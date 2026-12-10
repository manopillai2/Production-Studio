# Bunny Meadow Shorts workspace

Cuts YouTube Shorts (1080x1920, 30 fps) from finished Bunny Meadow films. Read-only on the source film; nothing is published.

- `shorts.json`: per film, the list of shorts (id, slug, start/end in the source, hook text, pan keyframes, optional extra caption/outro line).
- `build.mjs`: `node projects/shorts-bunny-meadow/build.mjs [id|all]`. Renders caption/hook/logo/outro PNGs in headless Edge (Fredoka brand font), then ffmpeg: 4K window pan-and-scan, blurred backdrop, overlays, 2.8 s branded outro ("Check our YouTube channel for more!" + Subscribe pill + signature sound), loudnorm -14 LUFS.
- Output: `storage/media/shorts/<film>/short-N-<slug>.mp4` + `-cover.jpg`.
- `RESEARCH.md`: the Shorts rules this workspace follows.

## Jingle Bells (ep 49 v5 4K) - 5 shorts
| # | Title | Source time | Length | Lyric |
|---|---|---|---|---|
| 1 | Dashing Through the Snow | 17.5-30.95 s | 16.3 s | verse 1, lines 1-4 |
| 2 | Bells on Bobtail Ring | 30.95-43.2 s | 15.1 s | verse 1, lines 5-8 |
| 3 | Jingle Bells Sing-Along | 43.9-55.4 s | 14.3 s | chorus |
| 4 | Oops! The Sleigh Tipped Over | 85.5-105.0 s | 22.3 s | verse 2 + chorus |
| 5 | A Magical Christmas Night | 137.2-149.0 s | 14.6 s | final chorus, moon, "Merry Christmas" |
