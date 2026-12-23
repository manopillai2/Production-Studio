# Register: the user's own wishes (ep 70)
The user gave title, song path and lyrics only (`/start-project`, 22 Dec 2026). Sample 2 feedback, 22 Dec 2026, below.

| # | The user's words | Shots / times | Scope | Proof | Status |
|---|---|---|---|---|---|
| R1 | "puppy or mice or mouse? ... not complete at all. There is no legs for that pet" | 1, 2, 15, 22, 29, 34, 43; every shot with Tam | same thing in all 49 shots | New model tam70 (chars/build_tam70.py), four legs with paws, smooth coat; stills/fix-check.png | Done in sample 4 (seen in the rendered video) |
| R2 | "the fence of the house ... not complete here and there" | 1, 2, 11, 14, 15, 43; every garden shot | same thing in all 49 shots | One picket fence from the cottage wall to the gate and on to the garden corner (Auld70Set.js) | Done in sample 4 (seen in the rendered video) |
| R3 | "the grandma's shirt ... Christmas vibe ... looks not fit on her" | 1, 15, 29, 34, 43; every shot with Mae | same thing in all 49 shots | Tartan shawl removed, own cardigan with cream collar; stills/fix-check.png | Done in sample 4 (seen in the rendered video) |
| R4 | "the daisy flowers ... detail it well and ... more real" | 22, 29, 34; all meadow daisies | same thing in all 49 shots | 21 separate petals in two rings, raised button, green cup, facing the lens (Auld70Flora.js) | Done in sample 4 (seen in the rendered video) |
| R5 | "increase the width of the pathway" | 2, 34; all paths | same thing in all 49 shots | Garden and hill path 1.44-1.76 m (was about 0.6 m) | Done in sample 4 (seen in the rendered video) |
| R6 | "some park, some shops, some ice cream shops here and there. Not Do not fill it ... 5 more percent" | 2, 15, 22, 29, 34, 43 | same thing in all 49 shots | Ice cream kiosk, bakery, flower shop, small playground, all 17 m or more away (Auld70Village.js) | Done in sample 4 (seen in the rendered video) |
| K1 | "The rest of the things are good (KEEP)" | all | same thing in all 49 shots | Cast, story, cameras, movement unchanged | Kept |
| R7 | "The pet leg is very big. That's very awkward" (22 Dec 2026, sample 4) | every shot with Tam | all 49 shots | build_tam70.py: ep 62 leg length, slimmer legs, small paws; stills/tam-legs.png | Done in sample 5 (seen in the rendered video) |
| R8 | "apply the same concept for all the flowers there in the all frames ... purple flower, blue flower, and all" | every outdoor shot | all flower kinds, window boxes too | real petals per kind (Auld70Flora.js headGeo), stems with leaves | Done in sample 5 (seen in the rendered video) |
| R9 | "and also the grass" | every outdoor shot | all grass | thin bent blades, light tips, about 5 times as dense near the action | Done in sample 5 (seen in the rendered video) |
| R10 | "the stone path ... at 0 seconds ... make it more natural as well" | 1, 11, 14, 15, 43 | whole terrace | irregular flat garden stones with worn edges, earth joints, moss and grass | Done in sample 5 (seen in the rendered video) |
| R11 | "You both can work together on the pet creation" | ep 70 and ep 71 | both films | leg fix, model and settings sent to the ep 71 session | Done |
| K2 | "similar to Daisy, a great work" (KEEP) | all | daisies | daisy head unchanged | Kept |

## Preview v1 feedback (22 Dec 2026; full words in FEEDBACK-V1.txt)
| # | The user's words | Shots / times | Scope | Proof | Status |
|---|---|---|---|---|---|
| R12 | "shot 3, one hand is missing for the character ... in blue color costume" | 3 (7-11 s) | every shot: both hands of each person in view or clearly holding something | v2 pictures at 8.2, 9.6, 10.6 s: both of Isla's hands visible | Done in v2 |
| R13 | "the shaking of head at shot 6 is not actually good for both" | 6 | 6 | v2 sheet: arm touch, then finger to temple; no head shake | Done in v2 |
| R14 | "clipping issue at shot 7 nearby the gate for the grandma and the blue character" | 7 | every walk near gate, fence, table, posts | clear.mjs: no body through gate, fence or pole in 7; v2 pictures 22.6-25.4 s | Done in v2 (Rafi is mostly behind Pip there, open) |
| R15 | "suddenly the fence disappears on the shot 19 and 20" | 19, 20 | every view of the garden from the side | fence on west and south side; seen in 19 and 20 in v2 | Done in v2 |
| R16 | "both the characters are doing the same movements at shot 22" | 22 | 22 | v2 pictures 80-82 s: Isla up with her daisy while Rafi still picks | Done in v2 |
| R17 | "both the grannies ... same ... 22, 23, 24 ... 25 ... hand movement, how they look, bending" | 23-28 | every shot with both grannies | v2 pictures 90-93 s: different hands, looks, bending | Partly: 24-28 seen; shot 23 is spoiled by a lamp in front of the lens (fixed in code, not rendered) |
| R18 | "the other two child characters ... same thing, like 29" | 29-31 | every shot with both children, dance moves may match | v2 pictures 108-109 s: Isla arms wide on one leg, Rafi looks down and stands | Done in v2 |
| R19 | "a general movement should be unique to each other" | all | own stance, idle, walk, sit, gesture and timing per person | Auld70Person.js: own stance, weight, hands, timing | Partly: walk cycles are still shared |
| R20 | "something wrong with the dog on 32" | 32 | every shot with Tam | slide hidden 116.8-120.34; v2 pictures 117.6-119.8 s | Done in v2 as understood (slide behind his head); user did not say what was wrong |
| R21 | "Clipping issue at 34 ... the bench and the boy" | 34 | 34 | clear.mjs 34 clean; v2 picture 126.5 s: Rafi in front of the bench | Done in v2 |
| R22 | "sung by only one character ... avoid the lip sync movement for other characters" | all choruses | only Isla's mouth sings, whole film | singers() sampled every 0.05 s: only isla | Done in v2 |
| R23 | "shot number 41 ... very repetitive ... different angle or a different shot ... carrying a teapot somewhere else ... serving the tea" | 40, 41 | 40-41 | v2 sheet 40, 41: Mae carries the pot and pours for Pip, new angle | Done in v2 |
| R24 | "the character is hidden at 47" | 47 | 47 and every shot: no half hidden person | v2 sheet 47: Isla, Rafi, Pip and Tam all in view | Done in v2 for 47 (Rafi hidden in 7 is open) |
| R25 | "first shot ... they noticed them coming from the long side itself, and they were waving their hands. They are welcoming them" | 1, 2 | opening | v2 sheet 1, 2: guests on the lane, Isla and Mae turn and wave, Fern waves back | Done in v2 |
| R26 | "Try to avoid the repetitive shots, repetitive motions, especially among the characters" | all | list similar camera views (9, 16, 19, 40, 41) and vary | new view or framing in 1, 6, 12, 16, 25, 26, 40, 41, 42, 44-47 | Partly: 9 and 19 still share the wide table view |

## Preview v2 feedback (22 Dec 2026; full words in FEEDBACK-V2.txt)
| # | The user's words | Shots / times | Scope | Proof | Status |
|---|---|---|---|---|---|
| R27 | "Shot 23: Remove the large grey triangular geometry" | 23 | lens check on all shots | block.mjs: nothing near the lens | Done in v3 (seen in the file) |
| R28 | "Shot 37: Fix the floating orange cup" | 37, also 13, 29, 34, 38 | every prop, whole song | audit.mjs; draft-3 frames | Done in v3 (seen in the file) |
| R29 | "Shot 43: gentle synchronized swaying ... hand contact and grounded feet" | 43 | 43 | hands 0-1.7 cm, foot slide 0 | Done in v3 (measured; how it feels is for the user) |
| R30 | "final farewell with a subtle natural gesture and smooth fade-out" | 48, 49 | ending | draft-3 frames 184-187.4 s | Done in v3 (seen in the file) |
| R31 | "Check all remaining shots for floating props, camera obstruction, ankle twisting, foot sliding and character intersections" | all | all | audit, block, clear, check | Partly: 41 Mae's back to the lens about 1 s, 48 Rafi behind the gate post at the end, small foot pivots in quick turns (12, 15, 19, 23, 33) |
| R32 | "Remove debug shot labels from the final production output" | all | v3 file too | --no-labels | Done in v3 (seen in the file) |
| K3 | "Preserve the existing creative direction, music, timing, scenery and successful shots" (KEEP) | all | all | cameras, times, song untouched | Kept |
