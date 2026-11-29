# Christmas rhyme version 3: resume notes (started 28 Nov 2026)
Brief: user's "Version 3 Quality Improvement Instructions" (17 sections, target 9/10); reference `Downloads/Bunny_Meadow_Character_Assessment.pdf`. Audit and root causes: `AUDIT.md`.
Rules: versions 1 and 2 untouched; no paid calls without approval; engine changes opt-in; Sonnet/Haiku only.
## Done
- Step 1-2 audit. Step 3: free code-built character preview (`character-preview.html`; render with `bash shot.sh "sheet=cast" out.png 1920,1080`): `cast.png`, `expressions-leo.png`, `expressions-girl.png`. No paid calls. Studio engine unchanged for version 3.
## APPROVED 28 Nov (~23:30): "no more meshy calls i approve ... complete it to the end and update me". No Meshy at all.
## DELIVERED 29 Nov ~01:00, Awaiting User Review. Nothing left to run.
## Plan (design decision)
Code characters (`client/src/engine/Toon.js`) skinned onto the EXISTING Leo/Mommy skeletons, so every studio move works; opt-in per shot via actor `toon: 'leo'|'mira'`.
1 Toon.js + face controls  2 room/fire/tree detail (opt-in)  3 kitten life  4 new project (copy of episode 22) + direction-v3.mjs  5 checks (head-in-frame gate)  6 short test renders  7 4K, QA report, side-by-side  8 learnings, standards.
## Progress (29 Nov ~01:00)
All 34 shots checked (contact sheet + head-in-frame: none cut); gaze-name bug and brow tilt fixed; motion frames OK. User asked to close unneeded apps (Edge, OneNote closed).
## Next
Check shot 4 frame -> detached 4K export: `GPU=1 node tools/testing/export.mjs 23 <out> 4k > <out>.log` (nohup; check no other export runs first) -> verify (ffprobe, decode, loudness, contact sheet) -> storage/media/exports/episode-23/final/ (+captions.srt from episode-21/final) -> QA report v3/QA-REPORT.md + side-by-side -> LEARNINGS, STUDIO-STANDARDS, director prompt, WIP, memory -> delete cron.
