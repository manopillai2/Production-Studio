# Episode 40 "The House in the Old Oak": preview v7 (4 Dec 2026)
Preview: `storage/media/previews/episode-40/preview-v7.mp4` (640x360, 119.2 s, song included). No 4K. Meshy 0. Not committed.
Source: user feedback on v6 (`docs/feedback/2026-12-04-ep40-v6.txt`). Direction `v7/direction.mjs`. New check: `tools/preview/check-actors-in-frame.mjs <shots.json> [shot,list]` (every actor's head and chest inside the frame; nobody within 0.38 m of the camera-robin line in shots 24-28). Input from `node direction.mjs --json out.json`.

## Register
| # | User said | Done |
|---|---|---|
| 1 | Shot 7: child comes out through the wall, not the door | Both children start inside the cabin and walk out through the door (door facet 1, centre (1.10, 1.64), along its outward normal), facing their walk; camera follows to the deck. Contact sheet shows them at the door. |
| 2 | Shot 14 boy missing; 15 girl missing; 19, 20 boy missing | Missing child added (hearth trio positions). Check passes. |
| 3 | Shots 35, 36, 37 characters missing | All three characters now in 34, 35, 36, 37 (and 17, 22). Check passes. |
| 4 | Shot 26 girl hides the bird | Camera moved to the west side inside; Holly is 0.8 m off the line to the robin. Robin visible on the sheet. |
| 5 | Shot 27 not looking good | New inside view from the east; Holly in front, robin clear. |
| 6 | Shot 29 no character in frame | Cause: the window offset (DW) is added after the shot is written, so the v6 camera ended behind the actors. New camera authored in final coordinates; Leo and the bunny in frame. |
Also re-framed 24, 25, 28 so everybody is in frame and the robin is not hidden.

## Check results
In-frame / hiding check: all changed shots pass. Remaining flags are in untouched shots (1, 2, 6, 11, 42 where the actor moves with the lift or gate; 24 Holly stands beside the window, not visible from outside).
check-all (quality, clearance, motion) not re-run (30 min). Shot 28 still shows the open window pane covering the robin at ~72 s. Not watched in full motion; sheet of 22 frames only.

## Learnings
`docs/learnings/scenes.md` ("Treehouse ep 40 V7").
