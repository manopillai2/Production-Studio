---
name: make-shorts
description: Stage 6 - make 3-5 YouTube Shorts from a finished film (vertical engine re-render, karaoke lyrics, loop, in-scene promotion, SEO, QA, publishing plan). Use after a film is delivered or when the user asks for Shorts.
---
# Stage 6: Shorts from a finished film
Read `docs/standards/SHORTS-STANDARDS.md` first (permanent rules, apply without being asked), run `node tools/learnings/brief.mjs shorts --ep <ep>`, fill the applied file it names (`shorts-vertical.mjs --plan` refuses to render without it), and search `docs/learnings/shorts.md` with `node tools/learnings/find.mjs <words>`.
1. Pick 3-5 different ranges (catchy chorus, known lyrics, funny moment, cute reaction, story beat), 15-30 s each, on phrase boundaries. Write them to `projects/shorts-bunny-meadow/shorts-<film>.json` (copy `shorts-v2.json`: episode, intro offset film-minus-scene, SRT, audio).
2. Start the studio API (`npm start --prefix server`) and the client dev server (`npm run dev --prefix client`, port 5173). Set `STUDIO_URL=http://localhost:5173`.
3. Probe the vertical framing first: `node tools/render/shorts-vertical.mjs <ep> --probe t1,t2,... --out <dir>`; fix any range the probe's numbers show as cut off, empty or opening on a dissolve.
4. Build the preview (540x960 only): `node projects/shorts-bunny-meadow/build-v2.mjs [id|all]` (karaoke captions, small logo + series badge, Pip teaser in the last 2.6 s, loop dissolve, no intro, no outro, -14 LUFS).
5. QA (standards section 8): local checks only, ffprobe + loudness + frame difference (no contact-sheet review, rule 0c); write `QA-vN.md`; fix defects in the cut, not by adding fades.
6. Write `METADATA.md` (title, description, hashtags, tags per Short; research noted) and `PUBLISHING-PLAN.md` (ranking, order, schedule, what to track).
7. Add the learnings (`docs/learnings/shorts.md`) before reporting. Report to the user with the preview paths. STOP: the final 1080x1920 render and any publishing wait for the user's explicit approval (CLAUDE.md rules 0 and 3). Keep every earlier version.
8. Run the `track-production` skill (the Shorts folder is ignored by the dashboard coverage map).

## Motion rules (user, 10 Dec 2026; read `docs/standards/SHORTS-STANDARDS.md` section 10)
Interpolate every camera plan between samples (never step), follow moving characters with a gentle lag, run the frame-difference check on the final MP4 before showing it, and finalize one Short with the user before the rest.
