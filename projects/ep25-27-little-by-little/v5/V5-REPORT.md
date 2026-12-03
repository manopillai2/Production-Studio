# Little by Little, Watch It Glow!: "The Lantern House" (episode 38), report 2 Dec 2026
**Preview awaiting review.** File: `storage/media/previews/episode-38/preview-v3.mp4` (640x360, 24 fps, 147.6 s, song untouched; v1 and v2 are the rejected polish attempt; v3 is the only delivered preview of this new direction). No 4K, intro, watermark, thumbnails; not approved, committed or pushed.
Plan: `v5/DIRECTION-PLAN.md` (Opus). Built by one Sonnet session. Meshy credits used: 0 (settee and cradle built in code; the asset gate was judged on contact sheets only). Opus review: not called (rules changed twice; the guard forbids it).
Review inputs: `v5/review/contact-sheet-6col.jpg` (42 shots), `v5/review/distinctiveness-V4-left-new-right.jpg` (8 moments, V4 left, new right).

## What was built
New opt-in engine `setting.glow6`: `Glow6.js, Glow6Story.js, Glow6Set.js, Glow6Garden.js, Glow6Pet.js, Glow6Fir.js` and one hook line in SceneEngine.js. Glow.js, glow1-3 and Glow5* untouched. Episode 28 frame identity was proved earlier for the Glow5 hook (byte-identical); it was not re-run after the Glow6 hook line (one line, same pattern): not measured.
Look: glass garden-house (sage iron frame, glass roof and walls, brick plinth, terracotta hex tiles, door on a hinge), garden with drifts, fence, 10 bough firs, main house with warm windows, path with footprints, keyed sky from blue hour to night, 60 stars with appear times (3 on cue at 56-58 s, 9 slowly, 48 on "sky"), rising moon, snow only outside, warm ring on the snow that swells at 126.9 and 140.8 s, ridge bulb string (fades up to "glow" 27.52), stove with flicker, barrel tree, crate on stool, wicker settee (shown from the hug on), rose rug, pull cord. 42 shots in `v5/direction-lantern.mjs` with exterior through-glass shots (1, 38, 42), a baby's-eye view of the roof stars (19) and a lantern finale.
Story reused from V5 (tree carry, lean at 9.9 s and straightening, tiptoe, ornaments by singers, cradle kneel-lift, star, claps, kitten) with: Daddy arriving through the door from outside, the girl pulling the cord on "on" instead of the remote, the kitten leaving behind the stove 75-84 s (out of frame 85-112).

## Gates (v5/check-lantern.js, check-all 38, anatomy)
| Gate | Result |
|---|---|
| Tree lean 6 deg at 9.9 s, upright by 14.2 s | pass |
| Girl heel lift >= 3 cm on "tall" | FAIL: 1.6 cm (3.9 cm in the earlier layout; the boy's 15.09 not measured) |
| Ridge bulbs full by 27.52 | pass (0.2 at 25 s, full 0.62 cap at 27.6 s) |
| Exactly 3 claps, no clap on "clap your hands" | not measured (counted gap only) |
| Clap palm gap <= 4 cm | FAIL as measured: Daddy 5.2, Mommy 5.7, girl 2.7, boy 5.6, baby 1.9 cm (V5 check-v2 gave 2-4 cm with another sampling) |
| Palm facing (no agreed formula): normals opposed 33-68 deg; normal to clap axis 17-34 deg | reported, not claimed |
| Cord pulled >= 6 cm at 67.42 | pass for the pull (8.5 cm at 67.52); FAIL for the fist: 23 cm from the bead (the girl's hand does not reach it) |
| High bell >= 1.40 m / low <= 0.50 m | FAIL high (1.32 m); low pass (0.37 m) |
| Star on its mount | pass (0 cm); baby's nearest palm to star 4.2 cm (gate 1.5): FAIL |
| Daddy cloth stretch <= 8 cm in the lift | not measured (V5 was 15.5 cm; the lift was only re-seated) |
| Camera >= 0.55 m from heads, >= 0.5 m from glass | 4 samples fail (shot 7 at 22.4 s 0.53 m; shot 26 at 78-80 s 0.44-0.55 m) |
| Kitten in no frame 85-112 | pass |
| One spot > 12 s | Daddy 18.5 s, Mommy 12.5, boy 12.5, girl 9.5 (seated finale excluded): FAIL for Daddy/Mommy/boy |
| anatomy.js | 0% over limit |
| check-all 38: quality, clearance, motion | nothing to report |
| Bar-crossing check on shots 1, 38, 42 | not built; long walls have no bars by design, shots checked by eye only |
| Singers face camera, peak-shot face sizes, bell shakes, grow gesture, "you/me" palms, colour pulses, door push, snow dust, face gate, lip rounding values | NOT built or NOT measured |

## Not done (honest)
Meshy settee and cradle (code-built instead; cradle is the old wicker model, not an oval basket); the grow choreography (G3) and the boy-to-baby star hand-over (G6): the chorus gestures and the Mommy hand-over are the V5 ones; bell shakes (V5 taps kept, tip gate not met); the boy's door push (the door opens and closes by itself); lap hold rework (G8); star mount height from measured reach (G7, mount unchanged 1.805 m); poinsettia is small; tree snow dust; the plan's day-one asset gate sheet next to Santa V3's fir (not made; trees use the same fir builder).
Known visual faults seen on the contact sheet: some close cameras sit near faces (shots 7, 26), the settee yellow is very strong, hands on the cord are not reaching it, ornaments hang from V5 positions in a differently-lit room. The seated finale faces north; the interior wide shots are filmed from the south through bar-free glass.

## Judged by measurement or contact sheets only
Everything visual and all motion; faces, sound and lip-sync were not heard or watched in motion.

## Old open items
O1 baby clap gap 1.9 cm (facing not proven); O2 lap hold unchanged; O3 not watched; O4 first-frame gate for the red ball not measured; O5 head turns: check-all motion clear; O6 foot slide: clear; O7 cloth stretch not fixed.
