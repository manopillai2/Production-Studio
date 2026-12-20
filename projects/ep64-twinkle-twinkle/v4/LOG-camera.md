# Ep 64 v4 CAMERA/CAST builder log (18 Dec 2026)

Owned: shots data (shots.json + the 47 stored shots), sky-grammar cameras, shot-10 shooting star + cloud-boat elevation, Ama door entrance/exit, Pip removal. No 4K, no delivered preview, one look at my own stills (plus one small re-look at the door timing after the first look found Ama lagging).

## Files
- projects/ep64-twinkle-twinkle/v4/build-cams-v4.py (camera specs; reads shots.json.bak-2026-12-18-cam4, writes shots.json + v4/cams-v4.json; `--check` prints an NDC projection check, |x|,|y|<=1 = in frame). store-shots.mjs PUTs shots.json into episode 64 through a studio server (STUDIO_URL; I used 5203, now stopped). camstills.mjs = stills driver that can override a camera live and prints actor head positions (V2 frame).
- shots.json (47 shots, backup .bak-2026-12-18-cam4) and the stored episode-64 shots (same data, 47 PUTs).
- client/src/engine/Twinkle64V2Sky.js (backup .bak-2026-12-18-cam4): second shooting-star instance `twinkle64v4_shootingStar_walk` az -95 -> -70, el 32 -> 22 at 50.2-51.4; cloud-boat elevation 15.5 -> 19 deg.
- client/src/engine/Twinkle64V2Town.js (backup .bak-2026-12-18-cam4): Ama door at (0.85,-2.4): `twinkle64v4_amaDoor` group = swinging door leaf (hinge east edge, 0 -> 75 deg), lit hall quad in the doorway, light pool on the lane; `doorUpd(t)` called from update. Door open 126.6-127.4, closes 133.6-134.2; open 210.9-211.7, closes 216.6-217.3.
- client/src/engine/Twinkle64V2Cast.js (backup .bak-2026-12-18-cam4): WINDOWS.ama.show [[124.6,135.2],[208.8,218.6]]; WINDOWS.pip.show [] and no Pip wave; MARKS_V2.AMA (0.75,-2.8) (inside the wall behind the door); S.ama events: walk out to (0.75,-2.05), wave, turn, walk back in (x2).
- client/src/engine/Twinkle64V2.js (backup .bak-2026-12-18-cam4): one token, `MARKS_V2.AMA = [0.75,-2.8,0,0]` (it overrode the Cast.js mark with (1.0,-1.8), in front of her door).
- Builds: client/dist-twinkle64-cam (logs/ep64-twinkle-twinkle/vite-build-cam-1..4.log). Stills: logs/ep64-twinkle-twinkle/stills-cam-0 (baseline), -2/-3 (all changed shots, sheets), -4/-5 (door timing).

## Ama door trick (why there is no visible pop)
Her holder is "visible" from 124.6 / 208.8 but she stands at (0.75,-2.8), inside the cottage wall volume, so the solid wall and the closed door hide her; the door opens first, she walks out through the lit doorway quad, waves, walks back in; the door closes; her visibility ends 2 s later still behind the wall/door. Pip: removed from all shots (window empty, `_cast` P and K letters stripped, shot 41 retitled "Meadow bright, the lane sleeps", shot 40 `_cast` = A). Kitten/ducks were never wired.

## Shot table (all times/durations unchanged)
| shot | was | now |
|---|---|---|
| 1 | 2.6 m high, looking down | eye height low 3/4 front, they walk toward the lens, sky above |
| 3 | 1.4 m, south, Granny/sky mix | OTS-L from Teo's west side (Granny on the far side), faint star upper left of centre |
| 4 | 2 m, sky only | close OTS-L, star blooms 15.62 in frame with Teo |
| 5 | south of them | FACE two-shot from the north, eye height, up-turned faces |
| 6 | blue clothing filled frame | low rise (0.5 -> 1.0 m) from the west, gold trail + Milky Way, Teo/Granny at the bottom right |
| 7 | 2.7 m high | FACE of Teo from the north, eye height (pairs with 3/8 eyeline) |
| 8 | 0.4 m at x -7.7 | low OTS-L from the west looking up, star centre |
| 10 | static, far | leading linear track (-3.6,0.5,-0.9) -> (-3.3,0.5,-1.6), WNW sky el 22, shooting star 50.2-51.4 seen in the 50.8 still |
| 13 | 1.3 m | OTS-L, eye height, moon upper left |
| 14 | 1.6 m looking far away | low OTS-L: moon, star, drifting clouds, Teo + Granny |
| 15 | 2.5 m | eye height at the cot |
| 16 | ceiling shot | eye-height CU from the NE of the cot (bunny foreground, Teo behind) |
| 23 | 2.4 m | linear eye-height track beside the walk (plan route x -0.4 -> 1.1) |
| 25 | 3 m high | from the east: Teo + Granny left, Ama's door right, door/lit hall/Ama visible |
| 26 | 6.5 m high | eye height, walkers toward the lens, string lights overhead |
| 31 | 2.6 m top-down | FACE of Teo from the NW at the nest (plan layout) |
| 32 | looked at Pip's window | two-shot front-left of Teo + Granny |
| 33 | 2.3 m | OTS-R clear of the rose arch, cloud boat (az -44 el 19) upper right |
| 34 | 1.1 m | wide low OTS-R from the east, moon on the boat |
| 35 | 9 m top-down | low OTS-L, moon above Teo |
| 36 | west side | eye-height 3/4 front of both |
| 38 | 2.2 m | OTS-R, star upper right |
| 39 | 3 m | wide low, star centre, wish-lights + shooting star 210.5 |
| 40 | looked at the sky | Ama waving at her open door |
| 41 | Pip's window | Teo foreground right, lit sleeping lane ahead |
| 42 | 7.5 -> 9.5 m crane | rising OTS 0.5 -> 1.9 m ending on town + sky |
| 43, 46 | 2 m | FACE of Teo, Granny MCU |
| 44, 45 | 2 m | low OTS of both facing the night sky |
| 47 | 9.5 m crane into the void | rise 0.5 -> 3.2 m, ends on the star over the town |
Untouched: 2, 9, 11, 12, 17-22, 24, 27-30, 37 (eye height or not on a sky lyric).

## Remaining weaknesses (honest)
- Cameras 31, 35, 43, 46, 47 and the other nest shots are composed for the PLAN nest layout (Teo (7.9,-0.35) facing NW, Granny (7.12,0.43), bunny (8.25,-0.7)). The performance builder was still editing while I built: at 165 s the FACE camera saw Teo's back and at 171 s Granny's dress blocked shot 32, so Teo's heading / Granny position were not final. Re-look at 31-36, 43-46 once the performance builder finishes: `STUDIO_URL=http://localhost:<port> node v4/camstills.mjs 64 <outdir> <jobs.json> 640x360` with jobs like [{"name":"s165","t":165}] (shot cameras are stored; change a camera by editing v4/build-cams-v4.py, `python build-cams-v4.py --write`, `node v4/store-shots.mjs` after pointing it at a running studio).
- Same dependency for shots 5 and 7 (FACE from the north): Teo currently faces Granny (south), so those two show his back until his gaze/heading goes to the star; in shot 5 his raised arm covers his mouth.
- Shot 23 was composed for the plan route (walk x -0.4 -> 1.1) but checked only against the old route; re-look.
- Shot 4 and 8 have Granny's pose (arm out) in frame at the right; the arm pose is the performance builder's.
- FACE shots cannot also show the star (it is behind the lens); the star shows in the paired OTS shot of the same line.
- Ama walks slower than the clip timing I assumed (about 0.5 m/s): she is still at the doorstep 1-1.5 s later than planned, so the door close and her visibility end were moved later (door closes 134.2 / 217.3, visible until 135.2 / 218.6); in shot 26 the door is still closing at its start. In the second visit she is tiny in shot 41 until about 216.5.
- The "lit hall box 1 m deep" is a lit quad in the doorway (the cottage is a solid box): she appears to step out of the light, there is no room behind the door.
- Shot 10: the performance route is NE (z -1.2 -> -1.9), not the plan's straight east lane walk; the camera leads on their east side and the shooting star is faint at 640x360 (visible in the 50.8 still).
- Shot 12/11 untouched; shots 27-30 untouched.
- Clipping gate, night-luma gate and frame-time not rerun (Ama now stands inside the cottage wall volume while hidden: if the clipping tool counts that, declare "ama hidden behind her door" in the contact manifest).
