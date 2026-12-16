# Learnings applied: episode 55, final (4K)
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

FINAL-01 (Confirm the title with the user before 4K): look.title_text read back as "We Three Kings", the register title; the user saw it in the previews and ordered 4K
FINAL-02 (4K): export-segments 4k 600 then finish.mjs; ffprobe 3840x2160 30 fps, 8079 frames, audio = video 269.3 s; decode clean; 10 frames match preview v8 (PSNR 24-27 dB, title frame 19.9 from the added title); late frame t=265 checked
FINAL-03 (Channel package on every final): intro v2 + end card B added (279.3 s), captions shifted, watermarks seen in the final sheet; SELF-REVIEW-final.md written before the gate
FINAL-04 (PUBLISHING): final/PUBLISHING.txt: title 65 chars, tags 497 of 500, lyrics, chapters, rights note
FINAL-05 (Thumbnails use the B5c sticker style through `to): two thumbnails with thumbnail-style.mjs, both looked at
FINAL-06 (A scheduled 4K start): n/a: not a scheduled start, the user said "proceed with 4k" and it started at once

NEW: a server start on shared storage fails running renders; pixel-sized star points vanish at 4K (export.md "Ep 55 final 4K"; INDEX.md PROC-05 sharpened)
