DIRECTOR MODEL: Fable 5.2 (claude-fable-5-2). Ep 71 v2 direction: corrections only.

## 1. Completed work
One corrections direction for v2 covering the five answers. Eight shots change: 35, 36, 40, 41, 45, 51, 54, plus one hand in 52. Song, 140.76 s, 54 shots and every cut time stay as v1.

## 2. Direction

Coordinates are PLAN.md section 3 as built (`engine-v1/Deck71Layout.js`). Lens notation L(from) to T(look).

### Answer 1: midnight outside, moonset, sunrise
Sky and faces can never share a frame, because the sky stage is north and faces are only seen by lenses looking south. So the beat is sky, then watchers, then sky.

| Shot | Time, lyric | Camera | In frame and action | Who watches |
|---|---|---|---|---|
| 40 NEW "Midnight outside" | 100.44-103.0, "Fast away the" | shot 45's lens exactly: L(0.45, 1.35, -7.95) to T(0.45, 1.79, -9.7), fov 48, static | Holly Arch board HAPPY NEW YEAR across the top, berry lights twinkling, deep-blue sky, stars, a big cream crescent moon under the word HAPPY, village with lit windows, firs, slow snow, v1's four silent pastel blooms low right. Moon rests 100.44-101.5, then slides down behind the firs and hill, gone by 102.9. | nobody in frame (anyone outside would be a back view); no mouth moves |
| 41 NEW "The old year passes: the card" | 103.0-105.04, "old year passes" | interior: L(2.6, 0.95, -2.0) to T(1.13, 0.80, -6.26), fov 28, static | W sings and shows the framed card; the open door behind her and the window at right show the sky turning from night blue to rose. | B on the window seat, paws on the sill (his v1 data for 103-105.04, unchanged) |
| 42-44 | frozen | frozen | the row at the door in the growing dawn, as v1 | W, O, P, G |
| 45 "The new" | 110.5-112.0, "new, ye" | v1 lens, unchanged | only the sun's motion changes: glow only at 110.5, top rim 110.8 (on "new", 110.76), half above the roof and hill line 111.2, fully clear 111.6, v1's end height (y 46) at 112.0. | their eyeline from 44 |

Shots 40 and 45 share one frame on purpose: the same picture with the moon going, then with the sun coming.

**Shot 41 staging.** All three stand on their shot-42 start marks, so 42 follows with no jump.
- W at (0.95, -5.55), heading 25 (to the lens). Left hand open-palm to the card 103.1-104.6; right hand in the home pose (answer 3). Gaze: lens, card 103.7, lens 104.2, door 104.75.
- P at (0.45, -5.4), bell at her chest, two small bounces, looks at the card.
- O at (-0.03, -5.55), home hands; at 104.3 he turns his head to the door (first to see the light, which motivates 42).
- G walks from the bench to (-0.7, -5.05), outside the frame.
- Expected frame positions (fraction from left): O 0.14, P 0.23, W 0.38, card 0.50-0.66, B 0.85. W fills about 72% of the height.

**Sky timing.** Only the v1 key at 100.6 moves to 102.4; everything before 100.44 and from 104.2 on is identical to v1.

| Time (s) | Sky (top / mid / horizon) | Moon | Stars |
|---|---|---|---|
| 100.44-101.5 | night #1D2B70 / #43549F / #98A2D6 | at rest, frame position 35% from left, 44% from top (azimuth -13, elevation 17 deg from the lens; about (-45, 63, -204)); core 5 deg, about 10% of frame height | 0.95, soft twinkle |
| 101.5-102.4 | night | sinking, half behind the fir line at 102.4 | 0.95 |
| 102.4-103.0 | night 1.0 to 0.77, horizon begins to warm | gone by 102.9 (elevation -5 deg, y about -17), hidden from 103.0 | 0.75 |
| 103.0-104.2 | to rose #7C9FE0 / #EDBFD2 / #FFDFC6 | none | fade out |

- **Moon:** a new crescent sprite used only for 100.44-103.0; the old sprite is hidden in that window and untouched before it.
- **Light:** shot 41 is an interior lens, so people keep the near-white hall rig. Shot 40 has no people.
- **Never frightening:** blue not black, warm windows and arch lights, no flash; mean luma of shot 40 at least 0.30.

### Answer 2: the framed Happy New Year card
- **Where:** on the music stand at (1.42, -6.45), on its ledge, covering the carol sheet, from 103.0 on. No frozen shot sees the stand after that time, so nothing frozen changes.
- **Size:** gilt frame 0.64 x 0.48 m landscape, moulding 4 cm, leaning back 12 deg, centre y 0.78.
- **Design:** cream paper, thin holly-green inner line. Left third: one picture, the gold bell with a red bow and a holly sprig. Right: two lines in the arch board's rounded bold face, "HAPPY" berry red (cap height 0.10 m) and "NEW YEAR" holly green (0.085 m). No year number, matte, no glass.
- **Readable in:** shot 41 only, for 2.04 s. Target: card at least 15% of frame width, cap height at least 4% of frame height (about 16 px at 360p).
- **Who shows it:** W, with the pointing gesture she already uses at this stand. Nobody carries or touches it.
- **Return at the end:** no. It stays in the hall; the same words return on the arch board above the final tableau, as in v1.

### Answer 3: hands
**One rule for every person in 35, 41, 51, 54.** A hand is either acting in clear air on the lens side (palm centre at least 2.5 cm outside any hair, hat or body surface) or in a home pose. The idle clip's arm channels are overridden for the whole shot; no hand goes behind a back or inside hair.
- Home poses: W and O on the skirt or trouser front at the hip, turned about 30 deg towards the lens; P both hands on the bell; G at the cardigan front.
- Check from the shot lens every 0.04 s: each hand at least 50% of its unoccluded area visible.

**Shot 51 (W).** "Hold on to your hat" with both hands, 126.9-128.8.
- Palms on the outside of the bob at temple height: the bell-hands anchor points, held still, moved in until they touch the hair surface (gap 0-1 cm, never inside).
- Fingers up, elbows wide, body leaning 5 deg into the gust as v1.
- At 128.8 the left hand leaves for v1's flake catch.
- The right hand keeps the same hold through v1's window (to 130.7), so shot 52 inherits that one hand; nothing else in 52 changes.
- G's hat hand uses the same recipe at his head side.

**Shot 54 (W).**
- Right hand: the v1 wave from the elbow, but wide. Elbow out at shoulder height; the hand's innermost point stays at least 4 cm outside the hair outline as seen from L(2.45, 1.0, -14.6), swinging 4 to 16 cm outside.
- Left hand: home pose on the skirt front for the whole shot.
- O and G: the non-waving hand in the home pose.

### Answer 4: the bell lift, 35-36
Cause, from `engine-v1/Deck71Props.js`: the cavity is 0.276 x 0.176 m with two brass straps built as solid boxes through the inside. The bell is 0.293 m long and 0.176 m wide, tilted 0.7 rad, so its mouth goes through the east wall and the hinge.

- **Chest, interior only (outside look unchanged):**
  - straps become outer bands, none inside;
  - the two long walls go from 12 mm to 6 mm on the inner face (inner depth 0.188 m).
- **Rest pose:** upright, mouth down, handle up, centred. Bell origin at (-1.35, 0.400, -4.05), rotation 0.
  - Clapper 6 mm above the chest floor; mouth rim clear of the long walls by 6 mm, the end walls by 5 cm, the open lid by 6 cm.
  - The handle and shoulders stand 18 cm above the rim, so it reads as a bell at once.
  - Visible from 86.95 as v1 (the lid is past 60 deg; the bell needs 55), with a 0.25 s fade under the existing glow.
- **Lid:** unchanged (east hinge, 100 deg, stays open).
- **Hands:**
  - W's right hand rests on her right thigh on the lens side from 86.1 to 87.35 (it went behind her back in v1);
  - both hands clasp the handle by 87.8, before the bell moves.
- **Path:**
  - 88.0-88.35 straight up 12 cm, sideways drift 3 mm or less; the mouth ends 2.4 cm above the rim;
  - 88.35-88.95 an arc west and up to v1's high point, upright all the way (v1's tilt-out rotation is removed);
  - from 88.95 the approved v1 path, unchanged, so shot 37 starts exactly as v1.
- **Check:** bell vertices against walls, floor, straps and lid every 0.04 s from 86.95 to 90.0: 0 inside, clearance at least 3 mm.

### Answer 5: shots that change

| Shot | What changes |
|---|---|
| 35 | bell rest pose, chest interior, W's right hand |
| 36 | bell path to 88.95 |
| 40 | new exterior midnight shot |
| 41 | new interior card shot |
| 45 | sun rise curve only |
| 51 | W's two hands, G's hat hand |
| 52 | W's right hand only (continuity of the hold) |
| 54 | W's wave and left hand; O's and G's resting hands |

Every other shot is frozen: same shot data and poses.

### Movement table (changed actions only; `motionVersion: 'v2'` as v1)

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 41 | W | child | show the card with an open palm | h71-point (Left, target card) | emotion-happiness-child | no contact |
| 41 | P | toddler | two bounces, bell at chest | dance-toddler + teddy-toddler hold | emotion-happiness-child | both hands on the bell |
| 41 | G (off frame) | elderly | bench to (-0.7, -5.05) | sit-bench-elderly, walk-elderly | emotion-happiness-adult | none |
| 35, 41, 51, 54 | W, O, G | child, elderly | home hand on the garment front | NEW (easy): home-hand-front (handOn); fallback: hip hand as in shot 39 | as the shot | palm on cloth, not inside |
| 36 | W | child | two-hand clasp, vertical lift, then arc | h65-raise-two-mira (v1 giveBell), path only | emotion-excitement-child | both palms on the handle from 87.8 |
| 51, 52 | W, G | child, elderly | hold the hat on at the head sides | NEW (easy): h71-bell-hands-child / -elderly anchors without the twist; fallback: h71-open-arms | emotion-happiness-child | palm on hair or hat surface, gap 0-1 cm |
| 54 | W | child | wide wave from the elbow | h71-wave, wide anchor (NEW easy variant); fallback: slow h71-bell-hands-child | emotion-affection-child | none |

### Unchanged planning items
- Thumbnails: PLAN.md section 12, concepts A, B, C, pick A.
- Duration: 2:21 (140.76 s).
- Retention plan: PLAN.md section 14 stands; shots 40-41 add two visible developments (moon sets, card) in the 100-105 s stretch.
- Singer map: line 9 now has W in the picture in 41 instead of 40; no mouth moves in 40.
- Sample shots: unchanged from PLAN.md section 6 (none of them changes).

## 3. Evidence
**Files read**
- `projects/ep71-deck-the-halls-new-year/handoffs/2026-12-22T23-35-58-creative_director.md` and `RULES-creative_director-e252a587.md`
- `v2/FEEDBACK-FACTS.md` and the three stills
- `PLAN.md`, `DEVIATIONS.md`, `REGISTER.md`, `LOOK.md`, `direction.mjs` (the built lenses)
- `engine-v1/Deck71Layout.js`
- `engine-v1/Deck71Score.js` (marks, walks, hand jobs, puppy)
- `engine-v1/Deck71Set.js` (sky keys, moon, arch, trees)
- `engine-v1/Deck71Props.js` (chest, bell, lid)
- `engine-v1/Deck71Hands.js` (bell path)
- `engine-v1/Deck71Extras.js` (sun, blooms)
- `engine-v1/Deck71Lights.js`
- `docs/animation/MOTION-CATALOGUE.md` (h71 ids)

**Rule ids applied**
- PROC-06, PROC-04: corrections only, v1 untouched, new version.
- PROC-01, PROC-02: one preview v2, no 4K.
- PROC-11 and the cost boundary: 0 paid calls, 0 credits, all code-built.
- STORY-03: song untouched; W in the picture on her line in 41.
- STORY-04: the moon moves, the sky changes, B and P act.
- CREATE-01: cut times unchanged, gentle pacing.
- TEACH-01: the card is one picture and three words.
- CAM-04: no back views; the card beside W, not in front; hands protected.
- SCENE-08: moon and sun large, facing the lens, on "Fast away" and "new".
- MOVE-01: hat hold at the height her arm really reaches; bell clearances designed in.
- MOVE-15: catalogue ids, NEW items easy with fallbacks.
- CAST-*, SCENE-03, SCENE-07: n/a, no new cast or world.

## 4. Assumptions
- "Midnight on the outside" is read as showing the night outdoors at twelve; no outdoor clock is added.
- "Card on the board, card on the frame" is read as one gilt-framed card on the music-stand board.
- Shot 40 is a time-lapse, so the cut to 41 is an ellipsis: W, O and P are on new marks at 103.0 without a shown walk. W covers about 3.6 m and P 2.0 m in 2.56 s off screen. v1 already cut between marks here.
- Sprites and the sun disc are depth-tested against hills, houses and firs, so the moon sets and the sun rises behind them.
- Thinner inner chest walls are not noticeable in frozen shots 37-39.

## 5. Unresolved issues
- The card is on screen 2.04 s and does not come outdoors. Keeping it in view to the end would need an easel on the porch, which changes frozen shots 46-54 (46, 49 and 53 are approved sample shots). That is the user's call.
- The sunrise has only shot 45's 1.5 s; it now starts hidden, but it is quick.
- In 41, P stands close in front of O's shoulder. Fallback: O's mark 0.15 m further west.
- The hat rail may cross W's shins in 41: use the per-shot hide list, or lens height up to 1.05.

## 6. Technical dependencies
- A sky key list with the 100.6 key moved to 102.4.
- A separate crescent sprite gated to 100.44-103.0.
- A sun curve for 110.5-112.0.
- Card texture and frame as a time-gated prop (from 103.0).
- Chest interior edit; `bellAt` rest pose and two-phase path.
- Arm override for the home pose in 35, 41, 51, 52, 54.
- Shot 41 uses the interior light rig.

## 7. Next actions
1. Save this as the v2 direction; record the changes in `DEVIATIONS.md` (PLAN.md stays locked).
2. Build in this order: bell and chest; hands in 51, 52, 54; sky keys, moon and sun; shots 40 and 41 with the card.
3. Run the local checks:
   - hand visibility from the lens;
   - bell vertex test;
   - moon, star and sun projections with times;
   - card size in pixels;
   - luma of shot 40;
   - identity of the frozen shots' data and poses.
4. Deliver preview v2 with the user's words as `--feedback`.

## 8. Validation status
- **Inspected:** the documents, stills and v1 source listed above.
- **Hand-computed, not run:** every angle, frame fraction, clearance and pace here comes from the v1 coordinates. The builder's probes must confirm the moon's clear patch of sky between the firs, the frame positions in 41, and the bell clearances.
- **Not inspected:** no engine code was run and no render opened. I did not re-read the two director playbooks this round; I relied on PLAN.md's checkable lines, which already carry them. Motion ids were read from the catalogue; their behaviour in the new poses is untested.

**Paths**
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\v2\FEEDBACK-FACTS.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\PLAN.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\engine-v1\Deck71Score.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\engine-v1\Deck71Set.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\engine-v1\Deck71Props.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\engine-v1\Deck71Hands.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep71-deck-the-halls-new-year\engine-v1\Deck71Extras.js