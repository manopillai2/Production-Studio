# Execution log: The Twelve Days of Christmas (episode 51, production started 9 Dec 2026)
- 9 Dec: user gave lyrics + song; song untouched. Words by faster-whisper (scratchpad venv, small.en, cached model) + anchors -> projects/ep51-twelve-days/music/timing.json. Findings: verse 6 header unrecognised (estimated), verse 12 sung as "eleventh ... eleven pipers" (no twelve drummers in the recording).

## 9 Dec 2026: build finished, preview-v1 delivered
- Models: Opus creative passes A (concept), B (performance), C (camera/light); Sonnet build lead + builders (world, animals, crowd, cast, direction) and six shot doctors (shots 1-102 re-aimed from real stills, `shotfix/*.json`). Artistic Reviewer and visual-review OFF (rule 0a). Meshy: 0 calls.
- Delivered: `storage/media/previews/episode-51/preview-v1.mp4` (304.83 s, 102 shots, 640x360). Built on a private storage copy (`storage-ep51`, port 5193); live DB episode 51 holds the same shots. `client/dist` NOT rebuilt (other sessions use it): rebuild before opening ep 51 in the live app.
- Audio quirks: verse-6 header not recognised (estimated), "eleventh day / eleven pipers" sung twice (211.6 and 249.4), "twelve drummers" never sung (drummers arrive in the day-12 header to honour the lyric).
- Gates: foot slip median 0 all groups; ride peak 6.4 m/s; red/blue 23/102 mid-frames below 0.85 (min 0.60 on blue night sky), mean 0.93.
- Known weak shots: 16, 48, 56, 66, 81 (two groups too far apart, birds 15-40 px), 44 (maids ~55 px); swans settle 102.6-103.4 s; rings roll in up to 3 m/s; partridge sits deep in the pear canopy; Juno's cow stroke 0.13 m short; day 7/11 presses 4.5 cm short; can-can has no leg kick.
- Learnings: docs/learnings/twelve-days-build.md, twelve-days-cast.md, INDEX line.

## 10 Dec 2026: preview v2 (user feedback: three feedbacks from the ep 50 and ep 52 sessions + own words, recorded with --feedback)
- Delivered: `storage/media/previews/episode-51/preview-v2.mp4` (304.83 s, 102 shots, 640x360), stage `setting.twelve2` (opt-in; v1 untouched). Private storage `storage-ep51`, server 5193; draft-2 reviewed (contact sheet) before delivery.
- Models: Opus passes A/B/C (concept, performance, camera), read-only Opus architect (cast routing root cause); Sonnet builders (world, village, cast, crowd, animals, stage/data, direction, camera reviewers, planner, bake); Artistic Reviewer off. Meshy: 0 calls.
- Built: planned smooth speed-limited kid/sled paths (baked: `node tools/twelve/bake-cast2-plan.mjs`), shared collision data (SOLIDS + ALLOW2), clearance gate `tools/checks/twelve-clearance.mjs` on the real world, living village (shops, houses, bus, car, truck, bike, 16 villagers), per-group roles, body shapes, held props, natural animals, faces to the lens (FACELENS), cameras from stills review.
- Gate state at delivery (not zero): kid planner verify 23 violation intervals / PLAN_FAILS 22; sled grazes sign 2 / dovecote pole 30-35 s and the pond 93-105 s; Poppy-Juno 69-71 s and 248.6 s closer than the 10 cm margin; Juno at sign 8 (122-134 s); Poppy hand 8 cm into Biscuit 300-305 s; palm flips and head-turn probe not fixed; pipers' hands touch 4-10 cm while boarding (169-177 s); kids seen from behind in shot 4; shot 43 maids hidden by the manger; counted groups small in 15, 25, 33, 42, 47; shot 81 doves small; hat fit measured 1-26 mm (dome hats ~2 mm, band types not raycast-verified).
- Audio quirks (same as v1): verse-6 header not recognised (estimated), "eleventh day / eleven pipers" sung twice, "twelve drummers" never sung.
- Learnings: docs/learnings/twelve-days-v2.md (builder sections + lead summary), two INDEX "Always true" lines.
- Not done by design: no 4K, no v3. Register row proposal for the user: "The Twelve Days of Christmas | episode 51 | v2 | storage/media/previews/episode-51/preview-v2.mp4 | Status and My remarks blank" (registry/RHYME-STATUS.md not edited).


## 10 Dec 2026: 4K final (user: v2 "perfect", asked for 4K with intro/outro, one correction: the three friends and the sled, plus number badges)
- Approval recorded with the user's words (approve.mjs 51), 4K started after the ep 52 session released the GPU. export-segments 4 browsers, 9144 frames, 748 s; encode; add-intro (+10 s); release gate all PASS (after SELF-REVIEW-final.md and logs/learnings/episode-51/applied-final.md).
- Changes made for the final: (1) pull-and-joy pass in TwelveCast2.js (candy red/white rope on the tow ring to Juno's hand, Juno leans and tugs, Bo cheers, Poppy skip-hops, sled bob; kid speeds 0.82/0.75 m/s; no re-bake); (2) counting badges: look.number_cues (88 cues from the sung words; 12 added for the drummers; verse-6 cues by hand), drawNumberBadge in captions.js, look whitelist in server/src/studio.js, tools/twelve/number-cues.mjs. Partridge left as is (user did not mind).
- Models: Sonnet build lead and one Sonnet builder (pull and joy); no Opus this round; Artistic Reviewer off; Meshy 0 calls. check-all.mjs not run (it needs the live :5175 server, which has the v1 shots); own gates: pull-check, clearance 0-226 s, stills.
- Learnings: twelve-days-v2.md sections "Pull and joy pass" and "Counting badges", INDEX line.
- Not done: live DB episode 51 still v1 shots; not published; not committed; registry not edited. Proposed register row: The Twelve Days of Christmas | 51 | final 4K | storage/media/exports/episode-51/2026-12-10T22-31-39-2160p/final/the-twelve-days-of-christmas-final.mp4 | Status and My remarks blank.

## 10 Dec 2026: Shorts previews
Built 12 Shorts (one per number) with tools/twelve/shorts-twelve.mjs + projects/shorts-bunny-meadow/build-ep51.mjs on the private server :5193. Sonnet built and reviewed; a Sonnet helper wrote METADATA/PUBLISHING-PLAN; Meshy 0 calls; Artistic Reviewer off. Fixes: two-group focus, 2-column caption sheet, film-dolly decoupling, occlusion overrides (shots 43, 87). QA: QA-v1.md. Learnings: docs/learnings/shorts.md "Ep 51 Twelve Days". Not published, not committed.

## 10 Dec 2026 Shorts finals
User approved ("i approve..", then "complete all"). Short 1 then 2-12 rendered 1080x1920 (Sonnet only, Meshy 0 calls), ritard on 6-12, QA via shorts-qa.mjs (LUFS -14.0/-14.1, true peak <= -1.5 dB), thumbnails, upload folders. Learnings: docs/learnings/shorts.md. Not published or committed.
