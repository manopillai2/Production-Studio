# Work in progress — read this first after any interruption

## "Little by Little" VERSION 3 (episode 27): 4K delivered 29 Nov, AWAITING USER REVIEW
Video: `storage/media/exports/episode-27/final/`. Original song unchanged (147.6 s). Preview and file checks passed; not watched in full motion. Open: the "Round red ball" shot starts on the empty tree before the girl enters (~43 s); a quick head turn by the girl ~109-112 s (motion check). Not approved, not published. No Meshy calls.
Rebuild: `VERSION=3 node projects/ep25-27-little-by-little/direction.mjs`, `npx vite build`, export episode 27.

## "Little by Little" VERSION 2 (episode 26): 4K delivered 29 Nov, AWAITING USER REVIEW
Video: `storage/media/exports/episode-26/final/`. Report: `projects/ep25-27-little-by-little/V2-REPORT.md` (status per item, limits). Brief: `V2-FEEDBACK.md`. Version 1: episode 25, engine frozen in `engine/glow1/`. No Meshy calls for V2. Not approved, not published, not committed.

## "Little by Little, Watch It Glow!" (episode 25): 4K (second version, with the user's fixes) delivered 29 Nov, AWAITING USER REVIEW
Video: `storage/media/exports/episode-25/final/`. Notes: `projects/ep25-27-little-by-little/` (PLAN, QA-REPORT, EXECUTION-LOG). Meshy 15 calls (~190 credits); no more calls without asking.
Not approved, not published, code not committed. Rebuild: `node projects/ep25-27-little-by-little/direction.mjs`, `npx vite build` in client; export `GPU=1 node tools/render/export.mjs 25 <dir> 4k` (detached).

## "Orange Peel Prayer" (episode 24): 4K delivered 29 Nov, awaiting user review
Video: `storage/media/exports/episode-24/final/`. Report, plan and log: `projects/ep24-orange-peel-prayer/`. Meshy about 38 of 79 credits. Code not committed. The server needs a restart for the new director-prompt lines.
Before any export run `quality.mjs`, `clearance.mjs` and `tools/checks/motion.mjs`.

## Christmas rhyme VERSION 3 (episode 23): 4K delivered and REVIEWED by the user 29 Nov (no version 4; gaps in LEARNINGS.md; not final-approved)
Video: `storage/media/exports/episode-23/final/`. Report: `projects/ep21-23-christmas-tree/v3/QA-REPORT.md`; comparison in `v3/compare/`. No Meshy calls. Code not committed. The server needs a restart to pick up the new director rules.

## Christmas rhyme: version 2 (episode 22) 4K delivered 28 Nov, awaiting user review; version 1 (episode 21) also delivered
Version 2: `storage/media/exports/episode-22/final/`. Open flaw: a shoe shows under the toy train (~69 s).
Video: `storage/media/exports/episode-21/final/`. Notes: `logs/ep21-23-christmas-tree/EXECUTION-LOG.md`. 147 of 200 credits used. Code not committed.

## UI redesign: DONE on branch `ui-redesign` (28 Nov), awaiting review. Notes: `docs/app/ui-redesign/RESUME.md`

## "production studio enhancement": DONE (28 Nov 2026), awaiting the user's decisions
Summary, limits, tests and backlog: `docs/app/production-studio-enhancement/SUMMARY.md`. Standards: `docs/standards/STUDIO-STANDARDS.md`.
User decisions (28 Nov): offline/local storage for now, archive stays in OneDrive, no paid extras; licensing evidence later (app warns per project); ask the direction per project, default Cinematic.
Nothing was approved, published or archived. The sections below are finished projects awaiting the user's review.

## Current task
**Project 06 (episode id 17) — round 5 fixes from the user's screenshots** (`screenshots/`), then a final 1080p render and a review of the finished video.
The user asked to fix everything in the screenshots, match every shot's action to the lyric words, and keep LEARNINGS and the logs updated continuously.

## Done (committed)
- **Riding:**
  - the leg solver is off for rides (it caused the broken legs); a GENTLE version is being tested;
  - swing seat 14 cm deep with the child at its back; seesaw plank and seat narrower; Mira's legs spread wider (52°);
  - merry-go-round seat at the very edge.
- **Mango on seats:** seated from real skin points against the equipment shapes (lift or lower); the seesaw nudge removed.
- **Background blur:** a focus band over all characters (Mango was blurred).
- **Mouth:** mipmaps back on (it broke up in medium shots); no dark outline above the teeth (the black line).
- **Ball:** real physics (kick, gravity arcs, squash, rolls about its centre).
- **Natural joints:** elbows never locked straight; soft standing knees; the wave hand in front of the face; cheer bends the elbows.
- **Direction (`projects/ep17-playground-party/direction.mjs`, previous: `direction-v3.mjs`):**
  - every action timed to the words with `W(line, word)`;
  - the seesaw at the top on "up" and the bottom on "down" (`seesawOff`);
  - yes/no/wave shots are full shots;
  - "Wave hello" uses a dolly-in full shot;
  - balloons framed whole and lifting on "float";
  - the kite in front of Mira (profile, `holdKite`), lower, with a short tail; the camera frames the kite;
  - the ball only in the instrumental ball game.
- **Engine:** every action setting reaches the moves (height, nods, tugs…); rides keep their exact timing.
- **New projects:** the kids-first rules are in Claude's director prompt; the move catalog has the Project 06 moves; finger bones for new two-legged characters.

## In progress (resume here)
Nothing running. The Project 06 ROUND 6 video is DONE (`storage/media/exports/episode-17/2026-11-28T05-51-21-1080p/`), status **Awaiting User Review**. Wait for the user's feedback. Pushing is blocked by the safety check, so the user runs `! git push`.

Another Claude session (`production-studio-6a`, Project 07 "My Little Home") works in this repo too. Coordinate server restarts and `client/dist` builds with it via SendMessage.

## How to resume
- The server: `node src/index.js` in `server/` (port 5175 serves `client/dist`; rebuild with `npx vite build` in `client/`).
- Re-apply the direction: `node projects/ep17-playground-party/direction.mjs`.
- Tools: `tools/checks/clearance.mjs`, `peek.mjs` (`{face: 0}`, `{actor: i}`), `shots.mjs`, `export.mjs`.
- The user's preferences: kids-first direction; nothing through anything; update learnings and logs continuously; close unneeded apps; no new Meshy calls for Project 06.

---
# Project 07 "My Little Home" (episode id 18): a separate session's work
**Two cinematic versions (episodes 19, 20) delivered 28 Nov 2026 in 4K, awaiting user review** (projects/ep18-20-my-little-home/CINEMATIC.md). The session that made them hung; another session finished the delivery.
**Delivered 28 Nov 2026, awaiting user review** (projects/ep18-20-my-little-home/FINAL-REPORT.md).
- Meshy is finished: 18 calls / 247 credits used of the approved 25 / 324. No more Meshy calls without asking the user.
- Shared machine: the Project 06 session uses the same server (port 5175) and `client/dist`. Don't restart the server, rebuild dist or kill node/chrome during the other project's export; message that session first.

---
# Hardware purchase audit: DELIVERED in chat (28 Nov 2026), awaiting the user's decision
Read-only audit. Verdict: buy a workstation (Windows, NVIDIA 24 GB, 64 GB RAM) if local 3D generation is the goal; it won't pay for itself from Meshy savings alone.
Next step before buying: acceptance test of local 3D output against Meshy on the user's own character images. Nothing bought or installed.
