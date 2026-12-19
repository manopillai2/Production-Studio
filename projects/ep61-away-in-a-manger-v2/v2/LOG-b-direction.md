# Ep 61 draft-11: stream DIRECTION log (17 Dec 2026)

Brief (user, draft-10): "most of the second part of the video is also looking very repetitive ... consider having this thing in a kind of
a second place ... a direction like moving." Code marked `v2b-direction`. No vite / preview / check-clipping / render run (lead does).

Backups: `client/src/engine/Manger61.js.bak-2026-12-17-v2b-direction`, `direction.mjs.bak-2026-12-17-v2b-direction`,
`v2/measure/positions61.json.bak-2026-12-17-v2b-direction`.

## Timeline

| time | step |
|---|---|
| 18:07 | read V2B-CONTEXT, V2-CONTEXT, USER-FEEDBACK-draft10, REPORT-v2 s5, LOG-story, direction.mjs, Manger61.js STORY / timelines / LOOK / TOUCH |
| 18:09 | backups; Manger61.js: `V2B_OUT` flag + `OUTING` table (the children's outing to the yard), Teo/Ama/Pip events, looks, TOUCH (exact-match edits) |
| 18:09 | first load failed (V2B_OUT used in STORY before its declaration): fixed in 1 min by moving the flag above STORY; `node --check` + stage load OK |
| 18:10 | positions61.json re-dumped on the new stage (1156 frames); window gate W1 started (222-264 s, 12 fps + in-betweens, declared contacts skipped) |
| 18:10-18:11 | direction.mjs: shots 59 / 61 / 62 / 66 restaged, 60 / 64 titles; DRY=1 gate ok x3 (framing notes acted on: lens moves) |
| 18:12 | the girls' exit moved to 207.4 / 208.5 (after the hearts 200.6 and Joseph's point 203.6-206.4) so the outing covers 207-261; Pip points at the Star in the yard 228.6-231.6 |
| 18:12-18:13 | shot 59 lens tried from the east (Pip behind Ama), north-east (Pip behind Ama), then low inside the east end of the open front: clean; DRY gate ok |
| 18:13 | W2 window gate (206-232.5, girls) and check.mjs (205-264, children) started; learnings appended to docs/learnings/story.md (backup .bak-2026-12-17-v2b-direction) |

## The second half, after this stream (`V2B_OUT = true`)

| stretch | place | camera (shot) | action |
|---|---|---|---|
| 2:30-2:55 | manger | gifts, as draft-10 (41-46) | Pip's and Ama's gifts, prayer |
| 2:55-3:27 | manger | as draft-10 (47-53) | lamb comes to Teo, his gift, hearts, Joseph points at the Star |
| 3:27-3:40 | stable -> yard | 54 KH low from the yard; 55 B; **56 PL yard break 3** | **the girls walk out down the east aisle and through the open front into the yard** (207.4-221.0); Teo stays with the lamb |
| 3:38-3:48 | manger (Teo) | 57 TB push-in (as draft-10) | Teo strokes the lamb (stream PETS owns the touch; unchanged here) |
| 3:48-3:56 | yard | 58 C Mary; **59 TB low lens inside the front looking up at the girls against the sky** | **Pip points at the Star, Ama follows her finger** (228.6-231.6) |
| 3:53-4:01 | sky | 60 SK-4 | beam onto the roof and yard |
| 3:52-4:01 | yard | **61 TB slow arc from the south-west** | **Teo toddles out by the west lane to join them** (232.6-241.4) |
| 4:01-4:04 | yard | **62 KH reverse angle from inside the front** | the halo peaks; **all three look up, Teo points at the Star** (242-245) |
| 4:04-4:13 | gate / garden | 63 PT Biscuit; 64 PL SW yard; 65 PL garden | the children in the yard before the lit shelter |
| 4:08-4:21 | yard -> stable | **66 PT from the west side of the shelter** | **the three walk back in** (248.0-261.3), past the cow on "lowing" |
| 4:22-4:49 | manger | 67-75 as draft-10 | waves, climax, dawn |

Removed while `V2B_OUT` is on: Ama's cow stroke (252.1-253.9, TOUCH + her turns + look at the cow) and Teo's 223.5 step back to his gift.
The cow's own reaction keys for that stroke (look 250.9, eyes 250.7-256.2, flick 252.8) belong to the animals stream and are untouched:
PREDICTED she lowers her head and opens her eyes at nobody for 5 s; the animals stream or the lead should drop them if it reads oddly.

## Measurements (node stage; gate replica 1.5 cm self/body/set, 2.5 hand-hand; declared contacts skipped)

| id | time | what | cause | fix | before | after |
|---|---|---|---|---|---|---|
| D1 | 3:30-4:49 | second half all at the manger (user: repetitive, same place) | no second place | OUTING: girls out 207.4/208.5 -> yard (arrive 220.1/221.1), Pip points 228.6-231.6, Teo out 233.4 -> 243.0, points 243.4-246.4, all back 247.6/248.6/248.6 -> 260.2/261.3/258.4 | 0 s of the last 82 s away from the manger | children in the yard 220-248 (28 s), walking 207-221 and 247.6-261.3 |
| D2 | 4:16 (256.1) | first return: Ama and Pip heads 21 cm into each other (73 frames < 5 cm), closest 0.15 m | Pip went back first and stopped at PM in Ama's way to AM | Ama first, Pip 1 s behind (the 86.6/87.6 order) | 0.15 m, -21.2 cm | closest 0.51 m (pip-teo 244.4), ama-pip head gap 17.4 cm min, 0 frames < 5 cm |
| D3 | 3:52-4:03 | Teo's walk started late (yawn runs to 233.4), arrived 243.0, after his point began (242.0) | clip length | walk 233.4 -> 243.0, point 243.4-246.4, the 244.38 Biscuit insert folded into shot 62 (now 6.3 s) | point while walking | point after arrival |
| D4 | 206-232.5 | window gate, girls (W2, 12 fps + in-betweens) | | | | 2 pairs, both at 206.08 BEFORE the walk: Joseph's left hand / Ama torso 1.6, head 1.5 (pre-existing: draft-10 real gate 3:26.1 Ama torso / Joseph hand 1.6) |
| D5 | 205-264 | check.mjs, children | | | | handInBody 0 / 0 / 0.1 cm (Teo 231.3, his yawn, pre-existing); foot slides > 1.5 cm: Pip 3/93 (max 1.8 @ 249.8, the turn starting her return), Teo 1/103 (2.3 @ 244.0, the stop/turn at F_T), Ama 0/82 |

direction.mjs DRY=1: gate ok, 74 shots (was 75), 0-288.92 covered, shortest >= 2.2 s, interior share 44 % (limit 45), eight sky places, words framed.
Notes left: shot 59 "near south fence 1.04 m" (an estimate note; lens is at z -3.8, the fence at z 2: probably a ray note, watch the still); shot 62 Teo faces 83 deg away while he arrives.
