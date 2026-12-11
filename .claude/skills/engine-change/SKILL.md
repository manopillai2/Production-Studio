---
name: engine-change
description: Change the animation engine or server safely without altering delivered videos.
---
1. Learnings: run `node tools/learnings/brief.mjs build` and find the lessons on the part you change with `node tools/learnings/find.mjs <words>` (export.md, movement.md, faces.md).
2. Make it opt-in per shot (for example `setting.version`). For a large rework, freeze the delivered engine first (see `client/src/engine/glow1/`).
3. Search before reading; read only the needed ranges of the large engine files.
4. `npx vite build` in `client/`. Restart the server after `server/src` changes.
5. Prove old episodes render the same with a frame comparison.
6. Test standards or archive changes on a copy of storage (`STORAGE_DIR`, another `PORT`).
7. Record the lesson in `docs/learnings/`.

Verify changes with checks and low-quality previews only; never a 4K render without the user's approval of that video.
