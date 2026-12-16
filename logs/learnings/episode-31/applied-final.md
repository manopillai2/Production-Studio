# Learnings applied: episode 31, final (4K)
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

FINAL-01 (Confirm the title with the user before 4K): Title kept as the delivered film had it ("My Little Home", look.title_text): a recreation, stated to the user before the 4K; seen in the intro frames of the final.
FINAL-02 (4K): export-segments.mjs 31 4k (4 browsers, 4,940 frames, 447 s, exit 0) after waiting for free RAM/GPU; ffprobe final 3840x2160 30 fps 174.64 s h264/aac; full decode no errors; -16.3 LUFS on the render; 24-frame sheet plus late frames viewed, none black. Rendered unchanged from the delivered preview.
FINAL-03 (Channel package on every final): add-intro.mjs: intro v2 + render + end card B (174.64 s, same length class as the old 174.6 s file), captions shifted; lettering and both watermarks drawn in the render; viewed at 1.5, 3.5, 6, 169-174 s.
FINAL-04 (PUBLISHING): PUBLISHING.txt written beside the final (title, description, tags near 500). Nothing published.
FINAL-05 (Thumbnails use the B5c sticker style through `to): n/a: no new thumbnail was asked for; the surviving thumbnail-draft.jpg of the old final was copied beside it.
FINAL-06 (A scheduled 4K start): n/a: not a scheduled start; started when resources were free, with the approval "proceed with 4k" recorded first by approve.mjs.

NEW: scenes/export note: a lost final can be rebuilt from studio.branch-full.sqlite (private STORAGE_DIR + server port); export-segments draws the look package, add-intro.mjs adds intro and end card (+10 s). Wait for free RAM/VRAM before 4K when another GPU job runs.