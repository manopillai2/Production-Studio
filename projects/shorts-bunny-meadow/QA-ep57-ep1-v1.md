# QA, ep 57 We Wish You a Merry Christmas and ep 1 Little by Little (16 Dec 2026), previews 540x960
Tool: `node tools/twelve/shorts-qa.mjs <dir>`; contact strips in `work-ep57/qa`, `work-ep1/qa`; framing sheets in `work-*/probe`.
All 10: 540x960, 30 fps, h264+aac, loudness -14.0 to -14.2 LUFS, true peak -1.6 to -2.2 dB, no intro/outro/fade, loop dissolve on the last 0.28 s, small logo, Pip teaser in the last 2.6 s, karaoke lyrics from the film SRT.
Motion: frame-difference phases balanced (ep 57: 3.9-6.6; ep 1: 1.0-4.8, the quiet ep 1 shots are slow by design). Big jumps = film cuts.
Ep 57: S1 17.2 s, S2 19.1 s, S3 16.8 s, S4 16.9 s, S5 24.9 s. Ep 1: S1 21.0 s, S2 20.3 s, S3 16.9 s, S4 26.4 s, S5 22.8 s.
Not checked: lip-sync frame by frame, word timing inside a line (syllable estimate), a phone-size viewing, clipping gate on the Shorts (films' own gate passed), the engine build of ep 57 (dev client, not `dist-xmas`) against the 4K film frame by frame (compared by eye on cast and look).
Known weak spots: ep 57 S1 shot 5 (Mr Ono, 2 s, small); ep 57 S5 wide dance group shows 4-5 of 10 characters per frame; ep 1 first-load of the engine is flaky (retries cost minutes).
