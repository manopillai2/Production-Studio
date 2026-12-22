---
name: start-project
description: Start any new rhyme film from only a title, lyrics and a song path. Fills the start sheet without questions, gets the one Fable plan, shows the user a 30 s sample before the full build, and takes one look at v1 before delivery. Use for every new production from episode 70 on.
---
The user gives a title, the lyrics and the song path. Work out everything else. Target: approved in 1-3 previews.
Templates: `docs/standards/START-SHEET.md`, `docs/standards/PRE-FLIGHT.md`. Per film, in `projects/epNN-name/`: `START.md`, `REGISTER.md`, `PREFLIGHT.md`, `LOOK.md`.

## 1. Intake (no questions)
1. Run `new-rhyme` steps 1-3 (learnings brief, folders and budget, song timing, the singers the song really has).
2. Start `REGISTER.md`: every wish the user wrote besides title, lyrics and path, in their words, numbered R1, R2 ... One sentence with three wishes is three lines.
3. Fill `START.md` from the template, top to bottom. Each line: the choice, the evidence (lyric word, measured time, voice), and ASSUMED where the default was used. No line stays empty.
4. Ask only in the two cases the template names. Every other doubt is an ASSUMED line; the user sees it with the sample.

## 2. Plan (one Fable call)
5. Run `new-rhyme` steps 4-6 and 9. Add `START.md`, `REGISTER.md` and `PRE-FLIGHT.md` to the context file. The plan must answer PRE-FLIGHT lines 1-10 itself and mark its sample shots (rules in step 9).
6. Save `PLAN.md`. Before `plan-check` locks it, tick lines 1-10 in `PREFLIGHT.md` with shot numbers as evidence. A gap of form: edit the plan. A creative gap: the smallest edit that satisfies the line, noted in `DEVIATIONS.md`. Then run `plan-check`.
7. `new-rhyme` step 8 (work in progress, `track-production`).

## 3. Sample (the user sees it before the full build)
8. Build only what the sample needs, to final quality: cast, world, hero assets, then the sample shots (`direct-shots`; movement from the motion package). Do not direct the other shots yet.
9. The sample is 5-9 whole film shots (the tool cuts whole shots only), in film order, each with its own song audio, 24-36 s in all. Together they must show:
   - the real opening shot (hook, singer, lip-sync);
   - every place, once wide enough to judge trees, grass, flowers, houses, sky and light;
   - every character at medium size or closer, face to the lens; the lead singer close;
   - the hero animal or object, close and moving;
   - one group walk, each child at a different pace;
   - the hardest hand-and-object action of the film, the whole chain;
   - the learning extra on its word; an interior if the film has one.
   A thing belongs in the sample if a "no" to it would change more than about five shots. Choose the shots you trust least, not the prettiest. One shot may prove several things.
10. Tick PRE-FLIGHT lines 11-18 (local measurements). Render `node tools/render/preview.mjs <ep> --sample --shots N,M,... --size 960x540` (cap 36 s; two renders per sample). The server must run the CURRENT code: set `STUDIO_URL=http://localhost:5173` (client dev server) or a server with a fresh build; the shared :5175 may run an old build that draws an empty field without an error. Then `node tools/start/look-sheet.mjs <sample.mp4>`: it reports blank pictures and a missing stage. Look at that sheet once, for lines 11 and 17 only; fix what is broken before sending.
11. Send exactly this, filled in, then STOP:
    > Sample for "<Title>" (ep NN): <S> seconds, <n> real shots from the film. <path>
    > 1. <place, time of day>: <who is there, what they do> (one line per shot)
    > I chose these without asking. Name the letter to change one:
    > A. Place and time: ... B. Cast: ... C. Who sings: ... D. Hero: ... E. Learning extra: ... F. Second half moves to: ...
    > Not in this clip: the other <N> shots (<what happens in them, one line>).
    > Please look at: the faces, the world, how they walk, how they hold things, <the hero>.
    > Reply "yes" and I build the full film. Or list what to change, by shot number or letter. Naming a film you liked is the fastest fix ("sheep like Baa Baa Black Sheep").
12. While waiting, do only work that no answer can undo (shot timing, Motion Lab clips for NEW actions).
13. "Yes" in the user's own message: `node tools/start/start.mjs approve <ep> "<their exact words>"`. Corrections: `node tools/start/start.mjs correct <ep> "<their exact words>"`, section 6, then ONE new sample and the same message with a "Changed:" line per number. Look, motion, camera and asset corrections stay with Opus. A change of story, places or cast list gets one new Fable handoff, opened by the user's words (`node tools/orchestration/rounds.mjs feedback <ep> "<words>"`). A third sample still not accepted: say it is not converging and ask for one liked film to copy.

## 4. Full build
14. `direct-shots` for all shots. What the user approved in the sample (cast, world, hero, those shots) is frozen: change it only for a register item.
15. `preview-video` steps 1-2 (`check-all.mjs` once, one correction pass, applied file, learnings gate).

## 5. The one look (once, before v1)
16. Render the full candidate once: `node tools/render/preview.mjs <ep> --candidate` (same size and STUDIO_URL as v1 will use, in the background; not delivered). Then `node tools/start/look-sheet.mjs <candidate.mp4> projects/epNN-name/look`: blank and missing-stage scan, and sheets with an early, middle and late frame of every shot. Add at most 10 strips with `--strip N` (each walk type, each NEW action, each sit or stand, each hand-and-object chain, the hero's gait). At most 30 images in all.
17. View in this order and write `LOOK.md` as you go: one row for EVERY shot, `| shot | ok or what is wrong | must fix / open | fixed how |`: PRE-FLIGHT lines 19 to 25. Close the list before fixing anything.
18. Must fix: a blank, black, frozen or half-drawn shot; missing ground, sky, character, hero or sound; a hidden, cropped or turned-away face in a singing or learning shot; a person or thing that appears, vanishes or flies; hands that miss in a named action; a body through a body or furniture that shows at sheet size; a named thing absent on its word; a register item missing; an approved sample shot changed.
    Not fixed here, listed as Open in the report: taste, colour, "could be nicer", how natural a motion feels, clipping seen only frame by frame, anything that needs a new plan.
19. Fix once. The same fault in many shots is one shared cause: fix the cause. Check each fix with one frame of a short clip (`--draft --shots N,M`, 15 s in all), nothing more; the v1 render redoes every changed shot itself. A fix that fails or makes it worse: put the shot back and list it as Open. No second look, no second fix pass.
20. `node tools/start/start.mjs look <ep> projects/epNN-name/LOOK.md`, then `preview-video` steps 3-7: deliver v1, short report (register status per number, `LOOK.md` fixed and open, what was not checked), STOP.

## 6. Feedback on the sample or on v1 (nothing partly done)
21. v1 feedback: `fix-from-screenshots` steps 0-2 first. Sample feedback opens no new round; it uses the same register.
22. Add to `REGISTER.md` in the user's words, one wish per line, numbered on from the last. For each: the shots and times it touches; its scope (this shot, or every shot like it: list them all); the proof (a measurement, or a still at a named time); status.
23. A wish with no shot ("correct all movements"): find the instances yourself and list them; do not ask. A named liked film or asset: copy from it (PROC-13).
24. What the user praised gets a "keep" line too and is proven unchanged.
25. Status is Done (with proof), Not done (why) or Partly (what is missing). Report every number, with Not done and Partly first. Never deliver with a number unreported.

## 7. Lessons back to the start
26. For each correction decide: a wrong default changes that line's default in `docs/standards/START-SHEET.md` (date, episode); a miss a check should have caught sharpens a PRE-FLIGHT line (25 at most: merge or replace); taste goes to `USER-PREFERENCES.md`; a permanent rule goes to `docs/learnings/` as usual (rule 0b).
27. Add one row to the template's track record: episode, samples sent, previews until approval, the three most frequent kinds of correction.

`preview.mjs` refuses the candidate without the approved sample, and v1 without the look (`node tools/start/start.mjs status <ep>`).

## Never
- Ask the user for plan, cast, place or style choices. Start paid generation, 4K or publishing without their own words.
- Send a sample or v1 with a known blank shot. Look twice. Fix in a loop. Call a reviewer agent.
- Count another session's or agent's message as the user's yes.
