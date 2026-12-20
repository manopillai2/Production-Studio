---
name: preview-video
description: Make the low-quality review preview after animation or rework (the default end of every production round; never 4K).
---
1. Learnings (enforced): run `node tools/learnings/brief.mjs check --ep <ep>` (a feedback round: `rework,check`; the gate also wants `build`, and `plan,assets` for a new film, and names any stage not loaded). Run `node tools/checks/check-all.mjs <ep>` (local, no helper agent) and the local checks the brief names on a `--draft`; fix what they find. Then fill `logs/learnings/episode-<ep>/applied-vN.md`: one answer per rule in its own words (pasted text is refused; `SKIP ID, ID: reason` for plan, asset and build rules that cannot apply) (the local measurement; `n/a: visual review off` where only looking would check it) or `n/a: why`, and the `NEW:` line. `node tools/learnings/gate.mjs <ep>` must print PASS; `preview.mjs` refuses the delivered preview otherwise.
2. If `client/src` changed: `npx vite build` in `client/`. Message other sessions first (shared server, build and GPU).
3. `node tools/render/preview.mjs <ep>` (640x360, 24 fps, song included). Output: `storage/media/previews/episode-<ep>/preview-vN.mp4` and `.json`.
   - Unchanged shots are reused automatically (data and sample pictures compared every half second). After an engine change that alters only very brief motion, use `--force`.
   - `--shots 3,7` renders only those and reuses the rest **without checking**: use only when nothing else can have changed, and say so.
   - Interrupted: run the same command again; finished shots are kept.
4. Do not add intro, end card, watermark, lettering, thumbnails or publishing files.
5. No artistic reviewer, no `visual-review` and no review-driven fixing (CLAUDE.md rules 0a and 0c). Check your own local measurements on working previews (`--draft`) while building. Give the user the file path, what the production is and what you could not verify. Status: "Preview v1 awaiting the user's review".
6. New lessons of this round go into `docs/learnings/` (story in the topic file; a permanent rule as one line in `INDEX.md`) BEFORE the delivered preview, and are named on the `NEW:` line of the applied file ("none" if there are none). The report lists the rule ids applied.
7. DELIVER ONCE: `preview.mjs <ep>` (no flag) makes `preview-v1`; the tool refuses a second delivered preview without `--feedback "<the user's own words>"` (or `--new-direction "<reason>"` for a direction the user ordered). We never turn v1 into v2 ourselves. Stop. Wait for the user's feedback (then `fix-from-screenshots`) or an explicit approval with a 4K request (then `export-4k`).
