# Project 07 — RESUME HERE (keep this file current; read it first after any interruption)

Last updated: 2026-11-28 ~00:00, during Stage 4/5 test renders.

## NOW (read this first)
**Round 6 DELIVERED (4K only) 28 Nov 2026 — waiting for the user's review.** Video: `storage/media/exports/episode-18/final/My-Little-Home-4K.mp4`. For changes: edit `direction.mjs`, run it, `npx vite build`, review per the LEARNINGS protocol, export 4K. No Meshy calls for this project.

## Fixed facts
- Episode id **18**, project number 7, approved lyrics id **28**. Server: `http://localhost:5175`. Restart it with `Start-Process node src/index.js` in `server/`.
- **Meshy cap: 25 paid calls / 324 credits. FINAL use: 18 calls / 247 credits (balance 1,928). Meshy work is done.** Never exceed the cap; ask the user first. The ledger is in `EXECUTION-LOG.md`.
- Song: `songs/What Is This_.mp3` (164.64 s), copied to `projects/ep18-20-my-little-home/music/what-is-this.mp3`.
- Cards: Mommy 68, Little Leo 69, Sofa 70, Bed 71, Teddy Bear 72, Potted Plant 73, Fruit Bowl 74.
- Whisper venv: `C:/Users/atcha/AppData/Local/Temp/claude/4d02aa0d02ff76d7/75ce594c-43bc-4f0e-834e-960f3b36f5ae/scratchpad/whisper-venv/Scripts/python.exe` (run with `-I`).

## Done
- [x] Plan (`ASSET-PLAN.md`), project and lyrics (`setup.mjs episode`), 7 cards.
- [x] Previews checked. The prop previews are good; the characters needed a retry after fixing the prompt bug in `server/src/studio.js` (see log).
- [x] 3D for the 5 props: clean single pieces, no stray islands.
- [x] `client/src/engine/Home.js`: room builder (living, bedroom, kitchen), tv, fan, fridge, cup, nightstand, seats, blanket.
- [x] SceneEngine: home items are built, `noCast` is respected, and `_holdProps` holds a cup in a palm with a tilt to sip. **Not yet built or rendered.**
- [x] Whisper transcription: `music/words.json`.
- [x] Alignment: `music/timing.json` (25/25 lines, every word matched, word times kept). Beats: `music/beats.json` (89.1 bpm, period 0.673 s, first beat 0.455 s).
- [x] Mommy (1.62 m, thumb + middle finger bones) and Leo (0.95 m, all 5 fingers) rigged, with walking and running clips. All 7 cards approved and saved to My World (items 107–113). **Stage 2 assets done.**
- [x] Song uploaded as master (audio id 211), timing approved, singers set (Mommy card 68, Leo 69). **Stage 3 done.**

