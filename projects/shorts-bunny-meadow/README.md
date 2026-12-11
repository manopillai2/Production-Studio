# Bunny Meadow Shorts workspace (Stage 6)
Standards (permanent): `docs/standards/SHORTS-STANDARDS.md`. Skill: `.claude/skills/make-shorts/SKILL.md`. Learnings: `docs/learnings/shorts.md`.

## Versions
- **v1** (kept, do not edit): `build.mjs` + `shorts.json`; crop of the 4K film over a blurred backdrop, 2.8 s subscribe outro. Output `storage/media/shorts/jingle-bells/short-N-*.mp4`.
- **v2 preview** (10 Dec 2026, awaiting the user's review): `build-v2.mjs` + `shorts-v2.json` + `tools/render/shorts-vertical.mjs`; native vertical engine re-render at 540x960, karaoke lyrics, no intro/outro/fades, loop, logo + series badge + Pip teaser. Output `storage/media/shorts/jingle-bells/v2-preview/`.
- `jingle-bells/`: `QA-v2.md`, `METADATA.md` (titles, descriptions, hashtags, tags), `PUBLISHING-PLAN.md` (ranking and order).

## Run v2
1. `npm start --prefix server` (API :5175) and `npm run dev --prefix client` (:5173).
2. `STUDIO_URL=http://localhost:5173 node projects/shorts-bunny-meadow/build-v2.mjs [id|all]`
Final high-quality renders need the user's approval first.
