# Execution log: Where Is Santa? V5 Studio Quality (episode 4)

## 6 Dec 2026 - setup (Sonnet, main session)
- User: "redesign ep33-where-is-santa it and create me v1 preview using the learning and myworld description.. this pc is new, so adapt to the hardware and do your best".
- Backup folder holds the old Santa project; the live DB had episodes 1-3 only. Restored from git: `storage/media/world/124` (Meadow Santa), `storage/media/cards/168` (reindeer). Imported item 124 + version 131 from the snapshot.
- `projects/ep04-where-is-santa-hq/setup-episode4.mjs` created episode 4 through the API: cast Santa 124, Mommy 121, Girl 123, Boy 122; song uploaded (asset 320, 144.16 s, same bytes as `backup-from-old-laptop/songs/ep33`), approved, master; approved lyrics id 60 and timing copied from old ep 42; cards 199-203 copied (Santa, Mommy, Girl, Boy, Reindeer); look = brand look + hq:true.
- Direction mode COMPLETE NEW WORK. Opus creative director called once (handoff `handoffs/2026-12-06T06-46-44-creative_director.md`).
- Meshy: none approved. No 4K.
- 6 Dec 2026: user rule "multitask by memory": built `tools/orchestration/capacity.mjs` and `passes.mjs`, guard checks memory, config `parallel`, Opus limit 12/day (user). Passes B (performance) and C (camera/light) ran in parallel with A: saved as PLAN-B-PERFORMANCE.md and PLAN-C-CAMERA-LIGHT.md.
- 6 Dec 2026: user asked to adapt to the new learnings: G-HEAD (hand-through-head, 0 frames) and the whole-frame-at-100% check, plus the measured cast sizes, appended to PLAN-B-PERFORMANCE.md as binding gates for the build.

## 6 Dec 2026 - preview v1 delivered
Story and camera builders ran in parallel; reframe loop clean 53/53; check-all clean; draft-1 then preview-v1 (cached). STOP: no v2 without the user's words. See V1-REPORT.md.

## 6 Dec 2026 - user rejected the redesign; ep 33 latest version (V6, episode 42) restored and previewed
User: "i don't like, build the preview from the latest version from the backup folder of ep33-where-is-santa". Imported episode 42 (episodes, song asset 314, lyrics 57, cast, cards 185-189, 62 scene_shots) from the snapshot into the live DB; copied song to storage/media/episode/33/. Rendered storage/media/previews/episode-42/preview-v1.mp4 (960x540, 144.17 s, 62 shots, unchanged V6 engine Santa6). Ep 4 redesign stays in the DB/projects, untouched.

## 6 Dec 2026 - ep 42 V7 round (user feedback on preview-v1, docs/feedback/2026-12-06-ep42-v1.txt)
Register v7/REGISTER.md; Opus plan v7/PLAN-V7.md; builders in parallel: Santa8 (eye shadow, nose lids, tree clear), Santa9Set (home, 9 houses, 5 trees, villagers, cats, plaza), Santa9Fx (frost dream, reindeer decor), Santa9 (performance, door, hug, cameras). check-all clean except 2 dissolves + 3 short v6 shots. preview-v2 delivered with --feedback. STOP: no 4K, no v3 without the user's words.
