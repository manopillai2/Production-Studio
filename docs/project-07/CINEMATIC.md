# Project 07 — two cinematic versions of "My Little Home" (asked 28 Nov 2026)

## The request (user's words)
"Overall the rhymes looks very mechanical/cold… do a complete different direction without doing any more meshy calls… reuse any
creation from project 6 or 7… complete cinematic level direction, take your time, 2 different styles of direction, both very much
cinematic but kids have to follow it, keep the existing 4k file, do not delete it, and do 2 new pair of direction."
Added mid-work: "both the characters are holding cup — the cup hides their hand or goes through their hands. Always update the
learnings and always refer to learning before you do anything."

## Rules
- NO Meshy calls. No other paid calls. Sonnet/Haiku only.
- NEVER delete or overwrite `storage/media/exports/episode-18/final/My-Little-Home-4K.mp4`; leave episode 18 as it is.
- Deliver 4K only. Read docs/LEARNINGS.md first; add learnings as they appear.
- Pause at the usage limit and resume automatically (cron job recreated each session).

## The two styles
A. **Golden Day** (warm storybook film): one day told by light (morning living room → soft afternoon nap → golden kitchen →
   sunset recap → lamp-lit goodnight). Floating eye-level camera, shallow focus and rack focus, window light shafts and dust motes,
   tender contact (hand on shoulder, cuddle), soft dissolves.
B. **Starlight Show** (magical bedtime adventure): moonlit blue rooms; each object "wakes up" in a warm spotlight with sparkles
   as it is named (the light points where the child should look). Low child's-eye camera, push-ins on the beat, iris between rooms.
Both: performance layer (eye contact, looking at the object then each other, weight shift), cup held with BOTH hands beside it
(measured: no hand inside the cup, hands never hidden), one action per shot, calm movement.

## NOW
**RESUMED 28 Nov (user: "kill any unnecessary process, no more questions, complete the project to 100%").** Run heavy jobs one at a time, as detached processes.
Reviews done (overlap + 1 frame per second), all fixes in. NOW RENDERING 4K one at a time: export.mjs 19 then 20; logs in the session scratchpad cine/x19.log, x20.log; verify the newest folder in storage/media/exports/episode-NN/ with ffprobe, then copy to final/.
Starlight check finished all 33 shots first: only resting contacts (sofa, pillow) plus shot 17 walk (head touched Mommy once at 2.47 s; paths widened 0.18 m, shots rewritten, recheck pending). Golden walk recheck (ONLY=16) not run.
Engine features built; episodes 19 (Golden Day) and 20 (Starlight) created; both directions written (cinematic/golden.mjs, starlight.mjs; run to rewrite shots). Now: overlap checks and 1 fps preview review, then commit, then two 4K renders (export.mjs 19 <dir> 4k, detached, GPU=1), copy to storage/media/exports/episode-19|20/final/.

## Log
- 28 Nov: plan written; resume cron created.
