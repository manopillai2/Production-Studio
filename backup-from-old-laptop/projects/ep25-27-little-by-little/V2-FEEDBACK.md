# Version 2 comprehensive rework — the user's brief (received 29 Nov 2026), condensed but complete
Applies to "Little by Little, Watch It Glow!". Version 1 stays separate and recoverable. Timestamps refer to the delivered Version 1 video.
Status column: ROOT CAUSE FIXED, preview checked; verify in render until the **rendered output** shows the fix (code changes alone never close an item).

## Rules
- Meshy: audit first (retain / modify / new, exact calls, credits, reason each), then wait for approval; never exceed. **No calls needed → proceed directly.** Only checkpoint; then run to the final 4K.
- Systemic defects are fixed in the studio itself (rig validation, gesture library, face and clothing validation, collision, interaction, vocal mapping, emotion, continuity), so future rhymes inherit them.
- Keep original music, lyrics, story, character identities (except authorised audio-gap fixes). No manual per-timestamp patching without a proven root cause. Do not hide intersections with camera angles. No known critical defect may go into the final render.
- Internal short test renders before the full 4K (list T1–T14 below). Final QA: continuous playback and frame-level review, automated full-timeline checks, and for every issue: time, defect, root cause, correction, evidence, status.

## Correction register
| # | Time | Required | Status |
|---|---|---|---|
| R1 | whole film; 0:11, 0:13–14, 0:37, 0:40, 0:58, 1:42–43, 1:48–50, 1:54, 2:10–12, 2:34, final chorus | Hands/wrists twisted, backward or outward on all five. Find the real cause (bone axes, rest pose, roll, mirroring, IK/pole, twist, weights, quaternions, gesture definitions); anatomical joint limits shoulder→thumb; validated pose library (relaxed, walk, point, wave, clap, hold ornament/bell/ribbon, receive, give, lift, support baby, carry, reach up, celebrate, sit, lap, excited, affectionate), tested on all five | DONE in V2 render (see V2-REPORT.md) |
| R2 | 0:37 and all faces | Girl's lower face/chin shatters. Check topology, skinning, mouth layer, jaw, normals, overlapping meshes. Close-up expression + phoneme test per character | DONE in V2 render (see V2-REPORT.md) |
| R3 | 0:49 and all garments | Boy's T-shirt stretches when arms rise (others too): weights, corrective shapes, armpit geometry; permanent pipeline fix | IMPROVED / PARTLY, see V2-REPORT.md |
| R4 | 0:52–53 girl, 0:55 boy, 0:57 Mommy, 0:58 Daddy, 2:10–13 baby | No body/face/limb penetrates the tree; hands reach branches, ornament attaches at its point; collision volumes | DONE in V2 render (see V2-REPORT.md) |
| R5 | all choruses | Real clap: open → approach → palms face each other and touch, finger give → part; on the beat; baby softer and less coordinated; check front, side, three-quarter | DONE in V2 render (see V2-REPORT.md) |
| R6 | 0:21 and whole song | Singer must match the voice (user hears the **young girl** at 0:21, animated as Daddy). Timestamped voice→character map; only singers move mouths; staging shows who sings | DONE in V2 render (see V2-REPORT.md) |
| R7 | whole film | Remove the oversized switch; small natural controller / inline / wall switch; clear that Daddy switches the lights on | DONE in V2 render (see V2-REPORT.md) |
| R8 | whole film, 0:07–0:25 | Tree: denser natural layered branches, better needles, silhouette, top, stand, materials, depth; better bells (metal), balls, bows (fabric), cane, snowflake, lights, star; natural placement. Starts bare of anything not yet introduced; stable decoration state; star only appears on top when the baby places it | IMPROVED / PARTLY, see V2-REPORT.md |
| R9 | 1:25–26 | Counting bulbs far smaller, integrated in the tree; gentle emphasis; readable numbers; no fast flashing | DONE in V2 render (see V2-REPORT.md) |
| R10 | whole film | Smaller carpet with better texture and edge (stays **pink**, earlier instruction); richer inhabited living room (sofa, fireplace + flames, windows, curtains, floor, walls, lamps, cradle, decorations, architecture), depth, no clutter; cradle supports the baby | IMPROVED / PARTLY, see V2-REPORT.md |
| R11 | 1:42–43 | Mommy lifts the star: notice, reach, orient hand, grip point, close fingers, carry weight, lift out of basket, present; no floating or penetration; fix Daddy's and toddlers' hands | DONE in V2 render (see V2-REPORT.md) |
| R12 | 1:48–50 | Daddy lifts the baby: approach, warm look, bend knees, correct hands under torso and seat, lift smoothly, bring close, stable carry, affection; baby notices, looks, excited, reaches, supported, smiles | DONE in V2 render (see V2-REPORT.md) |
| R13 | 1:54 | Star transfer: ownership changes only after the receiving grip; baby stays supported (Mommy may guide the star into the baby's hands) | DONE in V2 render (see V2-REPORT.md) |
| R14 | 2:10–14 | Baby places the star: anatomical baby hands, finger contact, never into own face/body, outside the tree, star held until placed, aligned and stable; progression curiosity→anticipation→joy→pride→celebration; keep the good 2:14 composition; enough time | DONE in V2 render (see V2-REPORT.md) |
| R15 | 1:32–35 | Awkward silence: find the cause; fix gap with musical continuation/gentle Christmas sound; meaningful reactions | DONE in V2 render (see V2-REPORT.md) |
| R16 | 2:23–30 | Disconnected family after the placement: individual warm celebration (no identical gestures), fix audio gap if unintended | DONE in V2 render (see V2-REPORT.md) |
| R17 | 2:34, 2:37–55 | Sitting: natural hips/legs/contact, resting hands, supported baby, no intersections | IMPROVED / PARTLY, see V2-REPORT.md |
| R18 | 2:58 | Visible joy and connection (Daddy smiles and looks at the baby; all five distinct) | IMPROVED / PARTLY, see V2-REPORT.md |
| R19 | final chorus | Keep the expressive gestures; fix wrists/palms; add eye contact and faces | DONE in V2 render (see V2-REPORT.md) |
| R20 | whole film | Emotional performance plan per character per scene: eyes, eye contact, brows, lids, blinks, cheeks, mouth, head, posture, breathing; not constant smiling | IMPROVED / PARTLY, see V2-REPORT.md |
| R21 | whole film | Materials: skin variation and soft face shadow, eyes, hair, cloth thickness, contact shadows; Daddy overall, boy's hair/clothes, Mommy's expressions, baby close-ups; not plastic | IMPROVED / PARTLY, see V2-REPORT.md |
| R22 | whole film | Lighting: bounce, soft and contact shadows, key/fill/rim, light reflections, fire, cool outside, tree grows more beautiful, emphasis on the star moment, no heavy bloom | IMPROVED / PARTLY, see V2-REPORT.md |
| R23 | 0:43, 0:49–58, 1:25–26, 1:42–54, 2:10–14, 2:23–30, 2:37–58 | Camera: bell and hanging readable; ornaments not obscured; counting focus; star discovery/transfer readable; star placement the highlight; individual reactions; satisfying family view with the tree; no cropping, repetition, fast cuts | DONE in V2 render (see V2-REPORT.md) |
| R24 | ending exterior | Richer house: architecture, roof, snow, windows with interior light, trees, depth, ground, light; matches the interior | IMPROVED / PARTLY, see V2-REPORT.md |
| R25 | 3:07–3:23 | Shorter static branding; family, tree, baby, house, snowfall, concise logo; don't cut music | DONE in V2 render (see V2-REPORT.md) |
| K1 | whole film | Family kitten (reuse approved one): watches set-up, near toddlers, looks at cradle, watches ornaments, reacts to bells, looks up, reacts to lights, follows the star, gentle excitement, rubs/sits near a family member, curls up at the end; natural animal motion; never distracts; no penetration. No added singing; soundtrack unchanged except authorised fixes | DONE in V2 render (see V2-REPORT.md) |

## Engine work (permanent)
A joint validation · B character rig validation before approval · C hand gesture library · D face deformation check · E clothing deformation check · F collision / self-intersection detection (intended contact vs penetration) · G grips, transfers, placing, lifting, carrying, sitting, hugging, clapping · H voice identity and lip sync · I emotional behaviour incl. instrumental passages · J scene continuity (decoration state).

## Internal test renders before the 4K
T1 arms up/down (all five) · T2 hand orientations · T3 walking · T4 clapping · T5 holding/transferring ornaments · T6 singing face · T7 smile/laugh · T8 clothing under arm motion · T9 decorating without penetration · T10 star retrieval · T11 lift and carry · T12 receiving the star while supporting the baby · T13 baby places the star · T14 sitting and celebrating.

## Targets (aspirations, never auto-scored)
Hands 10, face stability 10, collisions 10; clothing, interaction, expressions, movement, emotion, tree, environment, lighting, camera, audio sync, education, overall 9.5.

## Deliverables
V2 4K video (3840×2160, 30 fps); timestamp correction report; root causes (hands, face, clothing); permanent engine improvements; collision and interaction improvements; before/after pictures; learnings; QA report; Meshy usage; honest remaining limitations.

## Every other piece of feedback in this project (the final report must give each a status in one table)
| # | From the user | 
|---|---|
| E1 | Match the song: who sings is animated singing; the song has priority over the lyric sheet's singer tags |
| E2 | Lengthen the music only where the direction needs time, to make the video very warm; not blindly |
| E3 | Keep closing unneeded processes; keep enough memory until the project finishes |
| E4 | Meshy: only with approval; approved option B, then Meshy toddlers; new, unique characters |
| E5 | Carpet pink |
| E6 | Update learnings and log the work, continuously |
| E7 | First review: Daddy's clothes stretching with open arms; strange hand movements; bodies hidden behind the tree; too many props on the tree |
| E8 | Version 2 pet brief (K1) |
| E9 | Complete everything; no item may remain open; do not miss any feedback; end with a status table of all feedback |
| E10 | Deliverables 1–12 of the Version 2 brief; engine items A–J; test renders T1–T14; targets never auto-scored |
