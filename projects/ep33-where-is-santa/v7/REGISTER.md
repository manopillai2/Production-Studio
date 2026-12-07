# Ep 42 preview-v1 feedback register (user, 6 Dec 2026; verbatim in docs/feedback/2026-12-06-ep42-v1.txt)
Shot numbers = preview numbers (1-based) = scene_shots position+1. Times from scene_shots.
| # | Feedback | Shot / time | Class | Status |
|---|---|---|---|---|
| 1 | Shots 1, 2 are fine: keep unchanged | 1-2 (0-5.6) | - | keep |
| 2 | Mommy only sits behind the kids: give her different standing/sitting/posing, several ideas across the shots | 3-4 (5.6-10.66) and where she is idle | story/performance | todo |
| 3 | Santa coming "from the magical world to here": frame as the kids' IMAGINATION for a few shots until they really see him | ~1-14 (until the real meeting) | story | todo |
| 4 | Daughter's hand comes from nowhere; shot also not good | 11 (23.3-27) | character/scene | todo |
| 5 | Home cozy, warm, bigger; nearby houses and surroundings; fix outer-world trees | interior + village | scene | todo |
| 6 | Daughter comes through the wall, not the door | 12 (27-29.85) | movement | todo |
| 7 | Mother also not through the door | 13 (29.85-32.15) | movement | todo |
| 8 | Different dance step for Santa | 17 (38-41.75) | performance | todo |
| 9 | Shot 20: Santa must visibly walk and hide, not pop-hide | 20 (44.4-46.75) | movement | todo |
| 10 | City: a few people, pets; every house looks different; all trees different | village | scene | todo |
| 11 | Decorate the reindeer much more | reindeer | character | todo |
| 12 | Black circle around daughter's right eye (seen at 1:26, many shots, all characters) | whole film | render/character | fixed in Santa8 (shadow on face layers), stills in v7/stills-eye |
| 13 | Black thing near Santa's nose in some shots | whole film | render/character | fixed in Santa8 (eyelid layer nose walls), stills v7/probe/snf0.5 |
| 14 | Christmas plaza: fix tree, outer world | 39-62 (89-144) | scene | todo |
| 15 | Shot 48: Christmas tree stuck through Santa's body | 48 (114.2-116.4) | scene/movement | Santa marks pushed out (Santa8 TREE_FIX); camera framing of shot 48 changed, to be re-composed |
| 16 | Before the gifts: kids run to hug Santa, excited faces | ~54 (124.2-125.9) | story/performance | todo |
| 17 | Ending: Mommy waves bye looking at Santa; must look at camera | 61-62 (139.5-144.16) | performance | todo |

## Performance builder status (Santa9.js + direction.mjs, 6 Dec 2026; no video rendered)
Rows 2,4,6,7,8,9,15,16,17: built in Santa9.js (stills in v7/stills-perf/d, e; numbers in v7/perf/measure4.json, gates/). Row 3: dream camera on shots 4-6 (direction.mjs). Rows 5,10,11,14: set/fx builders. Open: lipsync gate script needs S.line (not run), kid-kid door gap 0.52 m, boy-Mommy door 0.34 m, mommy.l backpat9 one frame 22 cm, gift side gaps 9 cm.

## FINAL STATUS (preview-v2 delivered, 6 Dec 2026): storage/media/previews/episode-42/preview-v2.mp4 (960x540, 144.17 s, 62 shots)
Rows 2-11, 14, 16, 17: built per PLAN-V7 (stills v7/stills-perf/f, stills-fin). Rows 12, 13, 15: Santa8 fixes. Row 1 kept.
Not fully met / open (honest): shot 53 boy hidden behind Santa ~0.4-0.7 s at 122.4 (check-vis 9/9); shots 12 (28.4), 55/56/58 partial overlaps (gift hand-over); Santa overlaps barn H4 by ~14 cm (bbox) at 88.1-88.5; girl/boy/Mommy still 0.3-0.4 m from tree foliage in places; lip-sync metric 0.47 for BOTH v6 and v7 (metric baseline, not a regression; gate 0.7 unmet); dream grade is a warm veil, not a post pass; robins not built; reindeer decor strict clip check 0.2-50% points within 1.5 cm (antler wires); wide shots +57-78% frame time. Not watched in motion by a person.
