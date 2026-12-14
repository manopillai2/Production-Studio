# Up on the Housetop (ep 45) Shorts: preview QA (11 Dec 2026)
Source: final 4K v5 film, engine re-render in native 9:16 at 540x960, 30 fps. Intro offset 5.0 s (verified: mp3 silence gap 81.89 s = film 86.89 s). Builder `build-ep45.mjs`, config `shorts-ep45.json`. Previews in `storage/media/shorts/up-on-the-housetop/ep45-preview/`.

| # | Range (film s) | Length | LUFS | True peak | Frame 0 | Loop | Motion (median / phases) |
|---|---|---|---|---|---|---|---|
| 1 | 13.18-30.40 | 17.2 | -14.0 | n/m | Santa face + caption: good | last frame returns to Santa | 1.9 / 5.3, 4.6, 4.5 |
| 2 | 32.46-45.60 | 13.1 | -14.0 | n/m | sleigh + reindeer, Santa small: acceptable | ok | 2.9 / 4.1, 4.2, 4.5 |
| 3 | 45.60-58.96 | 13.4 | -14.2 | n/m | Santa hat in fireplace: strong | ok | 1.0 / 1.8, 2.3, 3.0 |
| 4 | 86.00-100.62 | 14.6 | -13.9 | -1.8 dB | child + reindeer face: good | ok | 0.7 / 1.1, 1.1, 2.2 |
| 5 | 122.20-142.18 | 20.0 | -14.2 | -3.1 dB | Santa + Mormor in sleigh: good | ok | 2.1 / 5.0, 5.4, 5.7 |
n/m = not measured (the first loudness pass printed LUFS only).

## Checked
Frame 0 / frame 8 / last frames on a contact sheet for all five; time strips (1 frame per 1.5 s); ffprobe 540x960 @30; ebur128; frame-difference check (phases balanced, spikes = real shot cuts); no intro, fade, outro; logo small top-left; Pip teaser in the last 2.6 s; karaoke highlight on the lyric lines.

## Defects found and fixed before delivery
Emoji 🦌 🛷 🏠 do not render in Edge (box or nothing): replaced by ⭐ in Shorts 4 and 5 and rebuilt.

## Known weaknesses (authored film shots, not changed)
- Short 1 ends (28.3-30.4) on an extreme close-up of a child behind window glass, cut at the edge.
- Short 2 opens fairly wide (Santa small) and its last ~2 s show an empty chimney after Santa drops in.
- Short 4 has very gentle motion (reindeer chewing); Shorts 4 and 5 are instrumental, so the captions are our own short lines (no sing-along).
- Lip-sync not separately measured (Santa's mouth is from the film's own animation).
## Not checked
True peak of Shorts 1-3; independent reviewer pass (off by CLAUDE.md 0a); phone-size cover check (no thumbnails yet, preview stage).

## FINAL 1080x1920 (11 Dec 2026, after the user's "proceed with 4k")
Rendered with `FINAL=1 build-ep45.mjs all` (approval logged in `logs/shorts-bunny-meadow/approvals.jsonl`). The tool caps vertical renders at 1080x1920 (2160x3840 is refused), so the finals are 1080x1920, 30 fps, x264 CRF 14, AAC 256k.
| # | Size | LUFS | True peak | Motion median / phases |
|---|---|---|---|---|
| 1 | 24.5 MB | -14.0 | -1.7 | 1.9 / 5.3, 4.6, 4.5 |
| 2 | 16.4 MB | -14.0 | -1.9 | 2.9 / 4.1, 4.2, 4.5 |
| 3 | 10.6 MB | -14.2 | -2.5 | 1.0 / 1.8, 2.3, 3.0 |
| 4 | 14.4 MB | -13.9 | -1.8 | 0.7 / 1.1, 1.1, 2.2 |
| 5 | 26.2 MB | -14.2 | -3.1 | 2.1 / 5.0, 5.4, 5.8 |
Identical content and motion to the previews. Thumbnails: B5c sticker style from raw 1080x1920 engine frames; covers 1, 3, 4, 5 shifted down 150 px (top smeared) so the title does not sit on Santa's hat. Upload folders: `storage/media/shorts/Up on the Housetop/Short N - .../`. The same weaknesses as the preview remain (Short 1 end close-up, Short 2 wide opening, Short 4 gentle motion).
