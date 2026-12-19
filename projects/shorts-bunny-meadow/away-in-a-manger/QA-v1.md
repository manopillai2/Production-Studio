# QA v1 - Away in a Manger (ep 61) Shorts previews, 18 Dec 2026
Files: `storage/media/shorts/away-in-a-manger/ep61-preview/` (540x960, 30 fps, H.264 + AAC 48 kHz). First-round copies kept in `ep61-preview-r1/` (Shorts 2, 4, 5 were re-framed after round 1).
Build: `projects/shorts-bunny-meadow/build-ep61.mjs` + `shorts-ep61.json` (per-shot pan/zoom from the delivered 16:9 film, same engine, scene and audio; no engine change; studio :5198).

| # | Short | Film time | Length | LUFS | True/sample peak | Frame-diff median / phases | Loop last->first |
|---|-------|-----------|--------|------|------------------|----------------------------|------------------|
| 1 | Mary Lays Baby Jesus Down | 21.62-37.5 | 15.9 s | -13.9 | -4.0 dBFS (sample) | 1.4 / 1.8, 2.0, 2.3 | 13.4 |
| 2 | The Cow Lows and Baby Jesus Smiles | 54.2-70.0 | 15.8 s | -14.0 | -3.6 | 1.3 / 2.1, 2.2, 3.5 | 15.0 |
| 3 | Gifts for Baby Jesus | 156.4-171.9 | 15.5 s | -14.0 | -3.0 | 0.6 / 0.9, 1.2, 1.7 | 14.2 |
| 4 | Teo and the Little Lamb | 188.46-204.7 | 16.2 s | -14.0 | -2.3 | 0.9 / 1.2, 1.8, 1.5 | 13.0 |
| 5 | Goodnight Lullaby at the Stable | 69.95-85.8 | 15.9 s | -13.8 | -2.4 | 1.2 / 1.9, 2.1, 1.8 | 15.4 |

Checked: frame 0 + 12-frame time sheet per Short (faces above the caption band, lyrics synced per word, logo top-left, Pip teaser last 2.6 s, no intro/outro/fade, no black frames); loudness within -13 to -15; peaks under -2.3 dBFS; frame-difference phases balanced (no judder; low medians because the film is calm, higher third phase in Short 2 is the film's own 3-frame pattern, see shorts.md).
Defects fixed in round 2: captions over faces (shot 12 in Short 2, shot 18 in Short 5), Teo too small and the baby's face under the caption (Short 4), Short 2 frame 0 half-cut Ama.

## Known weaknesses (not fixed, stated honestly)
- **Short 3 opens on 0.9 s of the garden fence with no character** (the film's own "break" shot before the first gift; the lyric starts inside it). Under the 1.5 s scenic limit, but the first frame is not a face. Fix options if wanted: start on the gift shot (loses the words "Away in a"), or an opt-in engine shot edit.
- Short 3 ends with 0.7 s of the Star over the stable (no character); Short 5 ends with 0.9 s of the lantern rise over the village.
- Short 2 shot 12 (children at the well): Ama is slightly cut at the left edge at frame 0; Joseph's face half out at the right in shot 16 end. Both within the "slight edge cut" allowance.
- Short 2 ends 0.4 s into the next shot (wide "I love Thee"), and Short 5 begins on that same shot: they are consecutive clips of one film moment (no shared lyric lines).
- The film's own known limits carry over (clipping gate FAIL on ep 61 v2: 16 visible low/medium contacts; not re-checked per Short). Lyric word timing inside a line is a syllable estimate; I did not play every Short with sound end to end, only measured audio and read the sheets.
- Loop: audio cut at line boundaries with a 20 ms / 40 ms de-click; the restart is not crossfaded; the last 0.28 s dissolves into frame 0.
- Not checked: playback on a phone, YouTube safe-zone overlay in the real app, copyright of the recording (own master used by the film).
