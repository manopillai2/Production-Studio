---
name: export-4k
description: Run checks and render the final 4K video as a detached process with progress reporting.
---
1. Run the `qa-runner` agent (or `node tools/checks/check-all.mjs <ep>`); resolve or record every finding.
2. If `client/src` changed: `npx vite build` in `client/`. If `server/src` changed: restart the server (`node src/index.js` in `server/`, port 5175).
3. Check no other session is exporting (ListAgents). Never restart, rebuild or kill node/chrome during another export.
4. Start detached with output to a log in the scratchpad:
   `GPU=1 node tools/render/export.mjs <ep> <outDir> 4k`
   Ask the user to close heavy apps. Report about every 20%, not more often. Keep the driving browser open.
5. Verify with the jobs table and `ffprobe` on the newest folder in `storage/media/exports/episode-<ep>/`: 3840x2160, 30 fps, audio and video durations equal. The log may show an old cancelled job's error.
6. A stuck job: use Cancel in the Export screen. More detail: `docs/learnings/export.md`. Next: `deliver`.
