# Where Is Santa? Version 2 (episode 36): report

Status: **awaiting your review.** Not approved, not version-locked, not published. Version 1 (episode 33) is unchanged.

## Deliverables
In `storage/media/exports/episode-36/final/`:
- `Where-Is-Santa-V2-4K.mp4`: 3840x2160, 30 fps, 2:34.17 (5 s intro + 2:24.17 song + 5 s end card), 375 MB
- `Where-Is-Santa-V2-4K.srt`: captions, shifted for the intro
- `thumbnail-1280x720.jpg`

In this folder (`projects/ep33-where-is-santa/v2/`):
- `DIRECTION-PLAN.md`: the creative plan
- `SINGER-MAP.md`: who sings each line and who listens
- `compare/`: Version 1 and Version 2 frames side by side
- `screenshots/`: representative frames

## 1. Selected direction and why
**"The Surprise We Share"** (Opus plan; the Sonnet draft is kept as `DIRECTION-PLAN-sonnet-draft.md`).
- Christmas Eve in a blue-hour village. Santa flies in, lands behind the meadow firs and walks right past the window while the children are still looking up at the sky.
- The viewer is in on the secret: every sung "Santa's here!" shows Santa somewhere new, closer each time.
- The family follows his trail: footprints, the toy shop (Mommy alone sees him wave hello), the sleigh, the reindeer munching hay, the red mitten patting its head, and a glimpse of red at the great tree.
- Santa lights the tree band by band and the boy counts the lights. On the final "Santa's here" the star lights, and Santa kneels to greet the children and pat his reindeer.

Why this direction:
- It gives every repeated chorus a new place and purpose.
- It makes Mommy active: she leads the song and shares Santa's surprise.
- It turns "Can you spot him?" into a real question for the child watching.
- It ends with warmth and kindness to an animal.

Options compared (scores in `DIRECTION-PLAN.md`): night village adventure, home to village, one village with zones, child's-eye mystery, hide-and-seek, snow-globe night, and the chosen plan.

## 2. What changed from Version 1
| Area | Version 1 | Version 2 |
|---|---|---|
| Story | Three people on fixed marks by one sleigh; Santa visible from second 0 | A journey through 5 zones (home, lane, toy shop, stable yard, tree square); arrival, search, meeting |
| Environment | Midday plaza, box houses, cone firs, sticker footprints | Blue-hour to starry evening; varied gabled houses with snow rolls, icicles, garlands, lit windows; drooping snowy firs; toy-shop display; stable; 7 m tree with four light bands and a star; footprint hollows in the snow; snowfall, moon, stars |
| Santa | Hidden at hip height behind the rail; separate boots, sleeve and mitten through a cut opening | His real rig: seated in flight with reins, rises, steps out, walks, peeks, waves, pats, kneels. Sleigh sides are solid; no openings |
| Sleigh | Tall red box with an opening | Swan sleigh with curled ends, gold runners and scrollwork, cream lining, seat, floor, presents; rigid shafts and reins to the reindeer |
| Reindeer | Rabbit-like ears, no legs seen, slid between marks | New four-legged reindeer: continuous body, front knees and hind hocks, planted hooves, four-beat walk, canter in the air, harness, breathing, blinks, ear and tail movement, chewing jaw, pat response |
| Mitten | Oversized prop on a separate sleeve | Knitted mitten with thumb, fluffy cuff and snowflake, worn on Santa's real hands |
| Mother | Stood still | Leads the song, kneels at the window and by the reindeer, shows gentle hands, sees Santa's hello, hand to heart at the star |
| Children | Turned and pointed | Girl notices things first (sky, prints, sleigh, mitten); boy is first out of the door, first to sing "Ho, ho, ho", counts the lights, spots the boots |
| Lip-sync | None | Mommy on every line; the children join the hooks, then the whole final chorus (`SINGER-MAP.md`) |
| Branding | No intro or end card | Intro v2 and end card B with the subscribe line; both watermarks |

## 3. Root causes of Version 1 (summary; full table in `DIRECTION-PLAN.md` section 1)
- **Planning:** a cue-sheet plan with no journey.
- **Rules applied too narrowly:** kids-first rules read as "static", and "one measured voice" read as "nobody sings".
- **Rig not used:** a staging trick instead of Santa's real rig.
- **Branding dropped:** a brief ambiguity removed the channel package.
- **Checks too narrow:** they only counted defects (overlaps, slides), not story, performance or beauty.

## 4. Meshy
No Meshy calls. The reindeer, sleigh, mitten, tree and village are built in code; Santa and the family are the approved models.

## 5. Model use (checked from the session record, which tags every reply with its model)
| Period (UTC, 1 Dec) | Model | Work |
|---|---|---|
| until 04:37 | Sonnet 5.5 | Version 1; Version 2 audit; the first "Opus" plan (it really ran on Sonnet: your settings then allowed only Sonnet and Haiku); first drafts of `Santa2Set.js` and `Santa2Deer.js` |
| from 04:37 | Opus 5.5 (main session) | The creative director plan (Opus 5.5 confirmed in its own transcript) and all remaining Version 2 work: engine, shots, fixes, checks, render, report |

An earlier version of this report said the building was done on Sonnet; that was wrong. The main session switched to Opus around the time Opus was allowed; it was not a deliberate routing choice. The Opus plan's value was clear: it found that the Sonnet draft's search ended at 0:45, leaving 80 s with nothing to search for, and it gave Mommy the lead role.

## 6. Checks
| Check | Result |
|---|---|
| Hands in faces (whole film, 10 a second) | 0 |
| Pat contact | Verse 4 and finale: the mitten lands on the forehead in front of the antlers (seen in close-ups; wrist point 0.10 m from the forehead centre) |
| Bodies touching | Small head-to-body touches remained during walks; marks moved after the last check (to re-measure) |
| Fast head turns | Mostly at the ends of walks (150-250 degrees a second for a moment); the very fast values are Santa's off-screen moves |
| Walk speed | Children 0.6 m/s, Mommy 0.7 m/s (the plan asked for 0.45; the music timing allowed this much) |
| Release gate (`tools/checks/release-gate.mjs`) | All 9 pass: 4K 30 fps, audio, intro (picture match 55 dB), end card (52 dB), watermarks and lettering, singer map, direction plan, creative self-review, channel name |
| Final file | Decodes cleanly; loudness -16.2 LUFS, the same as your song; the only dark second is the starry low view of the tree (1:56 in the video), which is meant to be night |
| Frames from the final file | 42 moments across the film plus 16 singing moments viewed: no missing textures, no broken frames |

## 7. Creative self-review
- **Muted viewing:** on the 2-frames-a-second sheets the story reads without sound: sleigh in the sky, children at the window, Santa walks past, footprints, the toy shop, the sleigh, the reindeer, the mitten, the tree lighting up band by band, the meeting.
- **With sound:** every "Santa's here" shows Santa. The tree bands and the star land on the instrumental and the held final note.
- **Beauty:** the blue-hour village with warm windows is far richer than Version 1. The houses are still built from simple shapes, but now have snow rolls, trim and lights.
- **Performances:** each character has its own role and moments.
- **Weakest points (see limits below):** the yard scenes, where Santa stands in plain view of the viewer; some cameras at the stable wall; and the generated faces, which show less expression than our studio-built characters.

## 8. Remaining limits
- **Santa in the yard:** in the yard scenes Santa stands beside the stable's wing wall, hidden from the children but plainly visible to the viewer. This is deliberate ("the viewer is in on the secret"), but from the yard side he is not behind anything.
- **Santa's dashes between hiding places:** three times he moves off screen faster than he could walk (he is hidden during those moments).
- **Lip-sync:** spelling-based mouth shapes timed to the vocal loudness. The generated faces have no jaw or cheek shapes. In the final 4K, Mommy's singing reads in the window and close shots but the mouth movement is small. **In the final chorus the family is seen from the side and behind, so the three singing mouths hardly show.** This is the clearest thing to fix next: one camera change and a new render.
- **Other shots to improve:** at about 1:46 in the video the sleigh fills the left side of a tracking shot, and the last seconds of the crane into the sky are quite dark before the end card.
- **Reindeer and sleigh:** the reindeer is built from smooth code shapes (velvet-like coat, no fur). The sleigh trails behind it on the same path.
- **Not done from the plan:**
  - the boy's finger counting (he points at each band instead);
  - the girl patting the reindeer in the finale (Santa pats it);
  - hand-holding.
- **Not heard or watched by me:** I could not listen to the sound or watch the film in continuous motion. Please watch once with sound.
- **Song tags:** the song file says it was made with Suno; check that your plan allows this use.

On your final approval I will version-lock Version 2. I won't start a Version 3 unless you ask.
