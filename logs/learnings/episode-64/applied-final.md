# Learnings applied: episode 64, final (4K)
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

MOVE-01 (Design clipping out first (spacing from measured): final = approved preview v6 unchanged; one review of the 16-frame 4K sheet: no major clipping visible.
GATE-01 (All gates run on the draft before the delivered): n/a: the clipping, motion QA and V1 validation gates were removed by the user on 19 Dec 2026.
FINAL-01 (Confirm the title with the user before 4K): Title in the opening is 'Twinkle Twinkle' (look.title_text), the established rhyme title; stated to the user before the render.
FINAL-02 (4K): export-segments job 204 (resumed twice after a low-memory stop and a stall), finish.mjs: 3840x2160 30 fps, 7853 frames, 261.77 s, decode clean, ffprobe via finish.mjs.
FINAL-03 (Channel package on every final): finish.mjs added intro (5 s) and end card; bright wordmark bottom-right and faint middle-left visible in the sheet; captions shifted (first cue 11.52 -> 16.52 s).
FINAL-04 (PUBLISHING): PUBLISHING.txt written beside the final (title, options, description, chapters, lyrics, tags).
FINAL-05 (Thumbnails use the B5c sticker style through `to): Three B5c sticker thumbnails from clean 1080p frames via thumbnail-style.mjs, viewed once.
FINAL-06 (A scheduled 4K start): n/a: not a scheduled start; approval recorded at start with the user's words 'Proceed with 4k'.

NEW: run only one 4K export at a time (memory); a resume can exceed WORKERS unless MAX_WORKERS is also set, and can stall after the estimate blocks new pieces: cap with MAX_WORKERS=2. Recorded in docs/learnings/process.md.
