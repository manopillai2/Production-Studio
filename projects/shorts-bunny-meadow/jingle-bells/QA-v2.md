# QA, Jingle Bells Shorts v2 previews (10 Dec 2026)
Checked on contact sheets (frames at 0.03 s, every 2-3 s, last frame), ffprobe and ebur128. Not played back through by a human; not checked on a real phone with the YouTube interface.

| Check | S1 Dashing | S2 Chorus | S3 Oops | S4 Race | S5 Finale |
|---|---|---|---|---|---|
| Length | 25.6 s | 25.1 s | 25.5 s | 15.9 s | 14.8 s |
| Native vertical, 540x960 H.264 30 fps, no blur/bars | pass | pass | pass | pass | pass |
| Hook: caption + action on frame 1, no fade/intro/black | pass | pass | pass | pass | pass |
| Opening frame clean (no dissolve ghost) | pass | pass | pass | pass (after re-cut) | pass |
| Characters fully visible | Santa half cut at the left edge for ~3 s (open shot) | Santa half cut at the left edge in the first shot; empty pond cut-away ~2 s | pass | pass | wide night shot with a small sleigh ~3 s |
| Lyrics line-synced (SRT) | pass | pass | pass | pass | pass |
| Word highlight sync | estimated (syllable weights) | same | same | same | same |
| Loudness | -14.0 LUFS | -13.8 | -13.4 | -13.3 | -13.9 |
| Audio tail | phrase end | phrase end | phrase end | phrase end (tail -14.2 dB) | tail -15.6 dB, no click found |
| Loop: last 0.28 s dissolves to frame 0; audio at phrase boundary | pass | pass | pass | pass | pass |
| Logo + series badge, outside UI zones | pass | pass | pass | pass | pass |
| Pip teaser last 2.6 s, no outro | pass | pass | pass | pass | pass |
| Movement/artefacts | no interpenetration seen at contact-sheet scale | same | same | same | same |

## Known gaps (to decide on the user's feedback)
1. Santa is half cut at the left edge in the opening shots of S1 and S2 (the engine's own vertical framing). Fix = per-short camera nudges (opt-in per shot).
2. S2 has a ~2 s pond cut-away with no character; S5 has ~3 s of a small, far sleigh. Fix = another range or a shot edit.
3. Word-by-word highlight is estimated, not forced-aligned to the vocal.
4. Loop audio is not crossfaded; it relies on the phrase ending on the beat.
5. Promotion is an overlay teaser; an engine-native integration (sign, Pip in a shot) is an opt-in engine change.
6. Preview resolution only (540x960). Final 1080x1920 is not rendered (needs approval).
7. The recording's rights are to be confirmed by the user (see METADATA.md checklist).
