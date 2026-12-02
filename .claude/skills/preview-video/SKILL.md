---
name: preview-video
description: Make the low-quality review preview after animation or rework (the default end of every production round; never 4K).
---
1. Run `qa-runner` (or `node tools/checks/check-all.mjs <ep>`) and fix what it finds.
2. If `client/src` changed: `npx vite build` in `client/`. Message other sessions first (shared server, build and GPU).
3. `node tools/render/preview.mjs <ep>` (640x360, 24 fps, song included). Output: `storage/media/previews/episode-<ep>/preview-vN.mp4` and `.json`.
   - Unchanged shots are reused automatically (data and sample pictures compared every half second). After an engine change that alters only very brief motion, use `--force`.
   - `--shots 3,7` renders only those and reuses the rest **without checking**: use only when nothing else can have changed, and say so.
   - Interrupted: run the same command again; finished shots are kept.
4. Do not add intro, end card, watermark, lettering, thumbnails or publishing files.
5. No artistic reviewer and no review-driven fixing (off, user rule 2 Dec 2026). You may check your own measurements and working previews (`--draft`) while building. Give the user the file path, what the production is and what you could not verify. Status: "Preview v1 awaiting the user's review".
6. Update `docs/learnings/` with every new lesson from this round (or write "no new learnings" in the report and log) before reporting.
7. DELIVER ONCE: `preview.mjs <ep>` (no flag) makes `preview-v1`; the tool refuses a second delivered preview without `--feedback "<the user's own words>"` (or `--new-direction "<reason>"` for a direction the user ordered). We never turn v1 into v2 ourselves. Stop. Wait for the user's feedback (then `fix-from-screenshots`) or an explicit approval with a 4K request (then `export-4k`).
