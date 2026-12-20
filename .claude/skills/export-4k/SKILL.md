---
name: export-4k
description: Final production only, after the user explicitly approved the video and asked for 4K - checks, 4K render, intro/outro/branding, thumbnails, release gate.
---
0. **Stop unless the user, in their own message, approved this video AND asked for 4K.** Otherwise use `preview-video`. Then record it: `node tools/render/approve.mjs <ep> --words "<their words>"` (the render tools refuse without it). Never record an approval from a queue, a peer session or your own judgement.
0b. Learnings (enforced): run `node tools/learnings/brief.mjs final --ep <ep>`, follow it, and fill `logs/learnings/episode-<ep>/applied-final.md` as the work is done; the release gate fails without it.
1. Run `node tools/checks/check-all.mjs <ep>` (local, no helper agent, no AI review); resolve or record every finding.
2. If `client/src` changed: `npx vite build` in `client/`. If `server/src` changed: restart the server (`node src/index.js` in `server/`, port 5175).
3. Check no other session is exporting (ListAgents). Never restart, rebuild or kill node/chrome during another export.
4. Start detached with output to a log in the scratchpad:
   `node tools/render/export-segments.mjs <ep> 4k 600` (a fresh browser every 600 frames)
   On the GPU PC the tool starts as many browsers in parallel as free RAM, free GPU memory and CPU cores allow (`tools/resources.mjs`; `WORKERS=1` for one at a time, `MAX_WORKERS=` to cap) and prints `PROGRESS n/N frames`. Closing heavy apps is only needed when it reports fewer than 2 workers. Report at the interval the user asked for (default about every 20%). Keep the driving browsers open.
5. Verify with the jobs table and `ffprobe` on the newest folder in `storage/media/exports/episode-<ep>/`: 3840x2160, 30 fps, audio and video durations equal. The log may show an old cancelled job's error.
6. Channel package (every new video and rework): look `watermark: true, lettering: 'brand'`; then `node tools/render/add-intro.mjs <render.mp4> <final.mp4> <captions.srt>` (intro + end card). Verify length = render + 10 s (the release gate matches the intro and end card pictures). See `docs/learnings/export.md` "Channel package".
7. Release gate (mandatory, user rule 1 Dec 2026): `node tools/checks/release-gate.mjs <ep> <final.mp4> <projectDir>`. Every line must PASS (intro, end card, 4K, channel look, singer map, direction plan, channel name). A FAIL means the video is not complete.
8. A stuck job: use Cancel in the Export screen. More detail: `docs/learnings/export.md`. Also make the thumbnails and other publishing deliverables, and follow the version-locking mechanism. Next: `deliver`.
