# Learnings applied: episode 58, final (4K)
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

MOVE-01 (No clipping reaches a preview): v1 passed the gate; the colour pass moves no geometry; check-clipping.mjs 58 re-run on the final build (3842dc7137a9): PASS, 0 visible faults, 3 hidden, 11 declared contacts, 6935 frames + 580430 in-between (logs/clipping/episode-58/report.md).
FINAL-01 (Confirm the title with the user before 4K): Title 'Away in a Manger' is the hymn name, already in the v1 the user reviewed; the user ordered 4K without a rename and was reminded of the title cost in the start report.
FINAL-02 (4K): export-segments.mjs job 199 (8668 frames, fresh browser per piece, detached) then finish.mjs; ffprobe 3840x2160 30 fps, decode clean, loudness -15.8 LUFS same as render; two stalls on low RAM, pieces restarted, frames kept; 16-frame sheet incl. late frames viewed (final-sheet.jpg).
FINAL-03 (Channel package on every final): finish.mjs added intro v2 and end card B (+10 s); release gate intro PSNR 55.2 dB, end card 52.6 dB, watermark true, lettering brand; srt shifted by the intro (first caption 0:21.7); SELF-REVIEW-final.md written.
FINAL-04 (PUBLISHING): final/PUBLISHING.txt: title, 2 shorter options, description with chapters and lyrics, 3 hashtags, tags 495 of 500 by the YouTube count, upload settings.
FINAL-05 (Thumbnails use the B5c sticker style through `to): final/thumbnails/thumb-holy-family.jpg made with thumbnail-style.mjs (B5c sticker), crop clear of captions and corner watermarks, viewed.
FINAL-06 (A scheduled 4K start): n/a: the 4K was started at once on the user's own message, not scheduled.

NEW: Low RAM stalls 4K render browsers (idle ComfyUI 10-12 GB and another session's ffmpeg starved it at 54% and 97%); check RAM holders and the ComfyUI queue before a 4K and ask other sessions to hold. Written to docs/learnings/export.md, section 'Ep 58 4K: low RAM stalls the render browsers'.
