# Learnings applied: episode 51, final (4K)
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

FINAL-01 (Confirm the title with the user before 4K): The title "The Twelve Days of Christmas" was in the preview v2 the user approved ("one of the perfect video"); look.title_text unchanged, no rename.
FINAL-02 (4K): export-segments.mjs 51 4k 600, 4 browsers, 9144 frames in 748 s; ffprobe 3840x2160, 30 fps, video and audio 304.8 s; frames at 1.5/25/55/79/129/213/255/302 s looked at (badges, rope, lyrics, end card).
FINAL-03 (Channel package on every final): add-intro.mjs: intro v2 + end card, 314.8 s (= 304.8 + 10), brand lettering and watermark in the look (release gate PASS), captions.srt shifted.
FINAL-04 (PUBLISHING): PUBLISHING.txt written beside the final (title, description, tags).
FINAL-05 (Thumbnails use the B5c sticker style through `tools/render/thumbnail-style.mjs`): thumb-A/B/C.jpg made with thumbnail-style.mjs from badge-free, caption-free frames (cropped top 85 %), viewed.
FINAL-06 (A scheduled 4K start): n/a: the 4K started the moment the ep 52 session released the GPU; approval recorded with the user's exact words just before the render (node tools/render/approve.mjs 51).

NEW: counting-badge overlay (look.number_cues, follow the sung word) and the pull-and-joy pass: docs/learnings/twelve-days-v2.md, one INDEX "Always true" line.
