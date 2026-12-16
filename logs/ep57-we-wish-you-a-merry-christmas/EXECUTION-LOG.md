# Ep 57 We Wish You a Merry Christmas: execution log
- 13 Dec 2026: user supplied song (184.8 s) and lyric sheet. Stages briefed: plan, assets, build, check. Song analysed (faster-whisper small.en + medium.en): the recording does not sing the sheet's bells verse or sing-and-dance verse.
- Another session's ep 56 4K had priority: GPU and heavy CPU work paused until its 'render done'.
- Creative passes A, B, C started (general-purpose agents, model requested: opus, running the creative-director definition). Orchestration and build: claude-sonnet-5-5. Paid generation: none.
- Creative passes A, B, C done (Opus requested); 4 builders (characters, set, performance, shots; Sonnet requested) and 1 fixer. Paid generation: none (0 Meshy calls).
- Working drafts 1-3; gates: check-all clean, frame r/b 0.83-1.28, learnings gate PASS (22 rules). Open: hand speed up to 1.73 m/s (guide 1.6) in 4 places; hands 3 cm into clothes at 3 moments; hidden head in shots 37, 44; lip corr median 0.47-0.54.
- preview-v1 delivered (184.8 s, 640x360), identical to draft-3, decodes clean. Not published, not committed. Lessons in docs/learnings/scenes.md and characters.md.

## v2 (14 Dec 2026)
- Feedback register F1-F9: v2/FEEDBACK.md. Plans: v2/PLAN-A-design, PLAN-B-performance, PLAN-C-camera (Opus requested). Builders: Sonnet requested (characters, performance, shots).
- Drafts 4-7; delivered preview-v2 (70 shots, reused from draft cache).
- Gates: check-all 0 issues; lip corr 0.52-0.57; R/B 0.84-1.23; broom grip 0.4 cm; palm gap worst 6.7 cm; reach worst 1.16 (limit 0.98); dance hand speed to 3.9 m/s, turn 280 deg/s; foot snaps 2-4 cm at 134.9/135.5/137.8; hidden heads shots 22/37/38/44.
- Learnings: CAST-09, MOVE-14, SCENE-08 added, MOVE-12 extended. 0 paid credits. Not published, not committed.
- Leftover outside project: C:\v2 (one duplicate test image; removal blocked, left for the user).

## v3 (14 Dec 2026)
- Feedback: faces scary. Cause: narrow/lidded eyes, gap tooth, mole, slit laughs. Cast v3 + toned expression presets; nothing else changed.
- check-all 0 issues; lip corr 0.52-0.57; preview-v3 delivered. 0 paid credits.

## v4 (14 Dec 2026), PAUSED: low memory
- State and next commands: v4/FINDINGS-RESOLUTION.md. Gate built (docs/standards/CLIPPING-GATE.md), validated on 42-50 s only. Permanent learnings: docs/learnings/clipping.md; CLAUDE.md rule 12; INDEX MOVE-01.

## 14 Dec 2026 18:07: preview v4 delivered
**Ep 57: preview v4 delivered 14 Dec 2026 (storage/media/previews/episode-57/preview-v4.mp4).** Clipping NOT fully fixed: 186 faults open (14 High), waived for preview 4 only; list in projects/ep57-we-wish-you-a-merry-christmas/v4/OPEN-FAULTS.md. Waivers removed afterwards, so the gate blocks the next preview and 4K. Awaiting user review.

## 14 Dec 2026 23:32: 4K final
**Ep 57 We Wish You a Merry Christmas: 4K final ready (14 Dec 2026, approved: "proceed with 4k"). storage/media/exports/episode-57/final/ (We-Wish-You-a-Merry-Christmas-4K.mp4, 194.8 s, srt, PUBLISHING.txt, thumbnail). Release gate PASS. 49 medium / 56 low clipping faults accepted for this version. Not uploaded; awaiting user review.**
Render 3492 s; finish decode clean, -16 LUFS, no dark seconds.
