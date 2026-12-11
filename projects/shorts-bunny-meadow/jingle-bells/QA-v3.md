# QA, Jingle Bells Shorts v3 (10 Dec 2026), upload-size 1080x1920
Checked on contact sheets (frame 0, 1.5 s, then every 3 s, the Pip teaser and the last frame), ffprobe and ebur128. Not played through by a human; not tried in the YouTube app.

| Check | Result |
|---|---|
| 1080x1920, 30 fps, H.264 High, AAC 48 kHz, 15-20 Mbps | all five |
| No badge, logo only (top-left, outside the UI bands) | pass |
| Hook: caption + character on frame 1, no fade/intro/black/outro | pass |
| Each shot focuses on one character or a small group, fully visible; Santa removed where he was half cut | pass on the sheets; edge cases below |
| Loudness | S1 -14.0, S2 -13.8, S3 -13.4, S4 -13.4 LUFS S5 -13.9 LUFS |
| Loop: last 0.28 s dissolves into frame 0; audio ends on a phrase | pass |
| Pip teaser last 2.6 s, no subscribe outro | pass |

## Known edge cases (honest list)
1. A child behind the red seat back shows only head and shoulders in a few shots (S2 pond/chorus beats, S3): the rest is the seat, not a cut body.
2. In the last shot of S4 the Pip bubble sits beside Santa's hat; it never covers his face.
3. Word highlight timing is estimated from syllables; lines are accurate to the SRT.
4. Some foreground sleigh props (garlands, the lamp post) still pass in front of a character for a moment in 1-2 shots.
5. 1080x1920 is the upload size; no 4K vertical was made (needs 4K approval).
6. Recording rights still to be confirmed by the user (METADATA.md checklist).

## Short 5 specifics
- Ends on the moon silhouette with "Merry Christmas, everyone!" and the Pip teaser; it dissolves back to Santa (loop).
- About 0.5 s near 9.5 s shows only the red sleigh seat while the camera moves between two children, and at 11.5 s Tilly is partly cut at the right edge while waving with the bell (the slight edge cut you allowed).
