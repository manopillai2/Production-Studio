# QA: Deck the Halls Shorts, upload set (1080x1920, 30 fps), 10 Dec 2026
User approval for the 1080x1920 render (logged in `logs/shorts-bunny-meadow/approvals.jsonl`): "fix everything you feel you wanted to.. i need the upload quality, including the thumpnail, description, tags (covers all 500 characters)...". Built with `build-ep50.mjs` (`FINAL=1`), x264 CRF 14, AAC 256k, two-pass loudnorm. Folder to upload from: `storage/media/shorts/Deck the Halls/Short N - .../` (video + thumbnail + upload details). The 540x960 previews stay in `.../deck-the-halls/ep50-preview/` (superseded).

Changes after the preview: Short 1 now ends at 40.0 (13 s) and "Don we now" became the new Short 3 (Dress-Up Time, 13 s) so the empty-bench opening is gone; the old treasure Short was dropped; Short 5 starts on Noor's face at the pole (not the wide frame or ribbons-on-heads) and ends on Noor smiling to camera (9 s).

| Short | Film range | Length | LUFS / TP | Motion median [phases] |
|---|---|---|---|---|
| 1 Fa La La | 26.98-40.0 | 13.0 s | -14.0 / -2.3 | 0.9 [1.7 1.2 1.9] |
| 2 Yule fire + harp | 71.12-88.3 | 17.2 s | -14.1 / -3.4 | 4.6 [4.7 5.2 5.5] |
| 3 Dress-up | 39.98-53.1 | 13.1 s | -14.0 / -3.4 | 1.8 [2.6 2.5 3.0] |
| 4 New friend | 123.38-145.1 | 21.7 s | -14.0 / -2.0 | 1.9 [3.3 3.1 3.1] |
| 5 Star | 161.0-170.0 | 9.0 s | -13.2 / -1.9 | 1.9 [3.6 3.6 3.6] |
All 1080x1920, no judder (phases balanced), no intro/outro/fades, logo only, Pip teaser in the last 2.6 s, loop dissolve. Time strips and thumbnails viewed.

## Known gaps (honest)
- Short 3 has about 1.5 s on a door/wall with music notes, then Noor and Mitten at the window (story beat, characters in view most of it).
- Short 5 is only 9 s; its middle is the star rising on the barn (no faces, children's heads at the bottom edge). Kept because every longer range hit backs of heads.
- Short 3 thumbnail has a brown ceiling bar at top-left behind the title (engine framing).
- Lip-sync on the cuts, the loop seam by ear and phone playback were not checked. Lyric word timing inside a line is an estimate.
- `[FULL VIDEO LINK]` in every description must be replaced by the user. Audio origin/rights to be confirmed by the user.
