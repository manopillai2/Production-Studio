<!-- Creative Director, model(s) in transcript: claude-opus-5-5 -->
# Where Is Santa? Version 3: Creative Director plan (targeted rework of V2, episode 36)

## 1. Completed work
- Read the handoff, V2-REPORT, DIRECTION-PLAN, SINGER-MAP, the user's new `v3/FEEDBACK.md`, and the relevant learnings (story.md for V2 and Bells V2; scenes.md for Where Is Santa and Bells V2) and PRODUCTION-CAPABILITIES.
- Looked at all 12 screenshots and `compare/V1-vs-V2.jpg`.
- Read the parts of `Santa2.js` (SING table, story keys, face and lip-sync path), `Santa2Set.js` (LAYOUT, `tierGeometry`, `greatTree`), `v2/direction.mjs` (every camera), and the Meshy rig path in `server/src/meshy.js`.
- I edited nothing, spent nothing and rendered nothing.

## 2. Recommendations

### 2.1 Approach options (the story is kept; these are rework strategies)
| Option | Story | Learning | Emotion | Beauty | Feasibility | Cost | Total |
|---|---|---|---|---|---|---|---|
| A. Cameras only: re-aim V2 shots | 3 | 3 | 3 | 2 | 5 | 5 | 21 |
| B. Restage and re-shoot, local assets only | 4 | 4 | 4 | 3 | 4 | 5 | 24 |
| **C. B + a Meshy reindeer + a local premium tree (Little by Little V4 builder) + a "He's behind you!" finale** | 5 | 5 | 5 | 5 | 3 | 4 | **27** |
| D. C + Meshy tree, hero house and sleigh | 5 | 5 | 5 | 4 | 2 | 2 | 23 |
| E (mine). Reverse-angle grammar: every discovery is shot from the clue's side looking back at the faces | used inside C | | | | | | |

**Chosen: C with E.**
- A cannot fix the reindeer, the tree or the sightlines.
- D loses control of the tree lights (bands and star are the story) and spends the whole budget on assets the user did not criticise (sleigh, houses).
- **Challenge to my favourite:** "He's behind you" means Santa is not physically hidden in the final chorus; the family simply faces away. I accept that because the feedback asks that behaviour match what the children can see. The check becomes "blocked OR outside a 100° gaze cone", measured. It is also the most toddler-proof gag there is.

### 2.2 Change list, ordered by impact
| # | What changes | Where | Why (feedback item) |
|---|---|---|---|
| 1 | **Final chorus restaged as "He's behind you!"**: family faces the viewer with the lit tree behind them, Santa peeks behind them, reverse shots from the tree side for "spot him" and "Ho, ho, ho", the meeting mark moved south-east so the children face the camera | song 112.12-124.2 | Faces at the reveal, story payoff (3, 6) |
| 2 | **Meeting and outro restaged**: Santa kneels south-east of the family; children 3/4 to camera; "family portrait" goodbye with everyone facing the lens; the reindeer is out of the hero frame at the climax (pet rule) | 124.2-144.16 (video 2:09-2:29) | Backs of heads at 2:10-2:18 (3) |
| 3 | **Premium reindeer** from Meshy (quadruped rig plus skin-weight joint mapping as in `GlowPet.js`), with a code harness fitted to the measured body | whole film | Angular, mechanical reindeer (1) |
| 4 | **Premium great tree and firs**: port the Little by Little V4 bough builder (`GlowSet.js christmasTree`), with smooth snow pillows on the boughs and no intersecting cones | Santa3Set | Triangle foliage, fragmented snow (2) |
| 5 | **Real hiding in the yard**: Santa's waiting mark moves behind the stable's east wall; the hay rack is mounted at the south-east corner; sightline and camera raycasts | 53-84 | Santa visible at video 1:12 (4) |
| 6 | **Pat re-staged and re-shot**: two-shot from Santa's side with the reindeer's head 3/4 toward the lens; a separate reverse on the children's faces; contact and clearance measured | 79.54-83.9 (video 1:24.5-1:29) | Pat unreadable at 1:26 (5) |
| 7 | **Yard reaction shots reversed** (shot from the clue's side) | 55.7, 65.2, 67.62, 70.02, 74.68 | Backs of heads at 1:12 (3) |
| 8 | **Lip-sync from word times plus a measured sync check**; bigger reaction shapes; an eye-iris layer trial | Santa3.js, FaceRig opt-in | Small mouths, no eye movement (6) |
| 9 | **Ending stays warm**: pull back to about 4 m with the star and group in frame, no crane into dark sky; brightness floor | 139.5-144.16 | Dark ending |
| 10 | **Walk speed ≤ 0.5 m/s on screen** by moving characters across cuts | 27-38, 46-51, 61-66 | Toddler pacing |
| 11 | **Foreground clean-up**: lamp post off Santa's face; pumpkin and pine cones removed; yard and sleigh hidden from the shop shot; sleigh off the counting track; hay wisp redesigned so it no longer reads as whiskers; hay rack wall-mounted, no longer a "tray" at Santa's belly | 38-41, 61, 99.5 | Seen in the screenshots |
| 12 | Branding confirmed (section 2.11), no change | cards | (7) |

### 2.3 Revised shot list (changed shots only; song seconds, video = +5 s)
Key: M = Mommy, G = girl, B = boy, S = Santa, R = reindeer. EL = camera eye height in metres. Singers in [ ].

| Time | Lyric [singer] | Action and emotion | Camera | Purpose and gate |
|---|---|---|---|---|
| 8.2-10.66 | Where is Santa? [M] | As V2, but M turns from G to the lens on "where, oh where" (9.4), playful | Window three-shot moved 12° toward M | M face yaw ≤ 45° |
| 27.0-29.85 | Where is Santa? [M] | Door scene as V2; kids then walk **one continuous slow move** along the lane | Same; door must not cross M's face | Speed ≤ 0.5 m/s |
| 32.15-33.82 | Ho, ho, ho [M+B] | "Ho, ho, ho" stop moved to about x = -7.4 (shorter walk) | As V2 | — |
| 33.92-36.75 | Santa peeks (voice-over, VO) | Family out of frame; they cover the rest of the lane off screen (cut ellipsis) | As V2 | The jump is allowed only while they are off screen |
| 38.0-39.6 | Red hat, black boots [M], VO | S leans out hat first, then steps out on "boots" | Re-aimed so no lamp post crosses S; yard and sleigh hidden by the 1.3 m wall and fir; pumpkin and cones replaced by snow and a small gift crate | Foreground-obstruction check |
| 39.6-41.75 | …what a show [M] | Open "theatre" staging: M foreground-left 3/4 (hand to chest, singing); S beyond her doing the heel-toe show, cheated toward M and the lens | Medium two-shot, EL 1.4 | Both faces ≥ 3/4 |
| 46.75-48.95 | Where is Santa? [M] | G leads along the tiptoe prints | **Leading** front-3/4 track (camera ahead, 35-40° off their heading), not side-on | M's mouth visible while walking |
| 55.7-59.3 | Two long ears… [M] | Reverse from behind the sleigh at child height: R's ears rise in soft foreground top-right; the three faces freeze, eyes wide; B bounces | EL 0.85, fov 36 | Discovery shown on faces |
| 61.0-63.0 | …munching hay [M], VO | R close: slow chew; new hay wisp (6-10 strands drooping from one mouth corner) | Children-side camera must not show Santa (raycast) | Fixes the "whiskers" read |
| 63.0-65.15 | (cont.) [M] | Family walks along the sleigh (M starts at 60.2; ellipsis inside 61-63) | Leading 3/4 track | Speed ≤ 0.5 |
| 65.2-67.62 | Where is Santa? [M, G+B on "where, oh where"] | M kneels and shows a flat palm, G copies; R's nose stops 3-5 cm from G's palm | **Reverse over R's neck**, EL 0.8: M 3/4, G front, B beside | Gentle hands; faces (video 1:10-1:12) |
| 67.62-68.7 | Can you spot him… [M] | R looks to corner K; G's eyes follow, B 0.4 s later | From near K looking back west at the faces | Gaze following |
| 68.7-69.82 | …over there (VO) | Their point of view: corner K with lantern and wall-mounted hay rack, **no Santa** | POV | Camera raycast: Santa 100% blocked |
| 70.02-71.74 | Ho, ho, ho [all] | R shakes its collar bells in the foreground; tummy bounces | Reverse from R's head side, bells foreground right | "The bells are near" |
| 71.76-74.68 | Santa listens (VO) | S at his **new mark** behind the east wall, hand on heart | Secret side; corner edge in frame | Children's sightline blocked |
| 74.68-77.4 | See that mitten… [M] | Mitten and sleeve come round the corner to R's forehead. G gasps and points toward the lens; B 0.4 s later; M 3/4 behind them, knowing smile | **Reverse from the corner**, mitten soft at frame edge, EL 0.9 | Faces at the clue |
| 77.4-79.54 | (soft and red), VO insert | As V2 | As V2 | — |
| 79.54-81.0 | Santa pats… [M] | M singing, kids watching the arm (they see only mitten and sleeve) | Reverse, medium three-shot | Singer visible |
| 81.0-83.9 | …a reindeer's head (VO, 2.9 s) | The full pat (section 2.6) | **Secret-side two-shot from east-south-east, EL 1.25, looking slightly down**: S 3/4, R's head 3/4 toward the lens, mitten on top of the forehead, clear of S's face | Pat readable; contact measured |
| 83.94-86.5 | Where is Santa? [all] | "It's him!"; walk round K | Leading 3/4 track | Faces while singing |
| 99.5-105.5 | (wordless line) | B beside R's shoulder, the two look at each other; band 3 | Leading front-3/4 from ahead; sleigh behind R, out of frame or ≤ 15% of frame and never between lens and a face | Fixes the 1:46 sleigh |
| 109.0-112.12 | (instrumental) | Family arrives and turns **outward** to search the plaza; the dark star is above them | Low view; lift the foreground fill | Brightness floor |
| 112.12-114.2 | Where is Santa? [all] | Family faces the viewer in a shallow arc 1 m in front of the skirt; palms up, staggered left/right looks. 112.8-113.9: S leans whole-body out at the tree's west edge **behind them**, waves and winks to the viewer, ducks back | Medium-wide from the south, EL 1.0, fov 40, faces in the lower half, tree edge in frame | "He's behind you!" Santa outside every gaze cone |
| 114.2-116.26 | Can you spot him over there? [all] | B turns and spots two black boots under the lowest boughs and points; G and M turn to look | **Reverse, low, beside the boots** (EL 0.5): three faces turning to the lens, B's point toward the camera | Callback to "black boots"; boots clear, body blocked by foliage |
| 116.4-118.24 | Ho, ho, ho [all] | Tummy bounces facing the tree; tree light on their faces. R stays out of frame (it jingles off screen right) | Same reverse axis, medium three-shot | — |
| 118.24-119.56 | Look who's coming! [all] | S steps out from the trunk past the camera: shoulder and hat enter the right foreground. Family brightens | Over S's shoulder at EL 1.0 | Faces see him |
| 119.56-120.8 | (pause) | **B close**: eyes wide, round "oh" (open 0.5), brows full, then a big open smile and two small toe bounces (2 cm) | Close, child eye level | Reveal reaction |
| 120.8-121.96 | (pause) | **G close**: hands together at the chest (not at the chin), rises on her toes, happy-arch eyes, small shy wave. M soft behind her, hand to heart, eyes on S | Close, child eye level | Reveal reaction |
| 121.96-124.2 | Santa's here! (held) [all] | S at the **meeting mark south-east of the family**, arms open below the shoulder. Family faces him, which turns them 3/4 to the lens. Star ramps 121.96-122.8 and the gold light swells on the faces | Hero low wide from the south, EL 0.75, fov 54: S back-3/4 right foreground, three faces centre-left, tree and star above; slow 4% push | Star and faces in one frame; R out of frame |
| 124.2-129.5 | (voice tail) | S kneels (one knee down, filmed so the down knee reads). Kids stop 0.6 m away; S waves; B waves back first, then G | Reverse: S 3/4 front kneeling; kids entering at frame edges in 3/4; M at the side, not in the foreground | No back of a head over 12% of frame |
| 129.5-135.0 | (outro) | R walks in from the east and lowers its head beside S. S's validated pat; G offers a flat palm and R nuzzles it, eyes closing | Low frontal on G's face with R's head in profile between G and S, EL 0.85 | Contact measured; R's head ≥ 8 cm from every human head |
| 135.0-139.5 | (outro) | **Family portrait**: S kneels centre facing the lens; kids at his sides half-turned to the lens; M kneels behind-left; R behind S's shoulder (antlers ≥ 0.4 m from heads). All wave to the viewer at their own tempo | Front wide, EL 1.0, star in frame | Goodbye |
| 139.5-144.16 | (last notes) | Waves slow; snow; windows glow | Pull back and rise to EL about 4 m, star, group and village in frame; hold the last 1.2 s; soft dip to end card B | Last-3 s brightness ≥ 0.9 × film median |

### 2.4 Singer-visibility plan (all 32 lines)
**Rule (proposed and measured):**
- A singer who is in frame on their line: face yaw to the lens ≤ 50°, face not covered, open-mouth peak ≥ 24 px tall at 4K.
- A line may play over a **voice-over (VO) insert** only if it is Mommy's solo and the insert shows the thing named or Santa's "here!", for ≤ 3.0 s.
- A group line is never VO.

Lines 1-32 (VO = Mommy heard over an insert):

| # | Song s | Line | Singer(s) | V3 picture |
|---|---|---|---|---|
| 1 | 8.20 | Where is Santa? | M | Window, M turns 3/4 |
| 2 | 10.66 | Can you spot him? | M | VO: point of view, landing |
| 3 | 13.04 | Ho, ho, ho | M | VO: meadow, bells |
| 4 | 15.00 | Santa's here | M | VO: Santa waves |
| 5 | 19.75 | Footprints… | M | VO 1.65 s, then window: M 3/4 at frame edge |
| 6 | 23.44 | Which way… | M | M close (V2 kept) |
| 7 | 27.45 | Where is Santa? | M | Door, M 3/4 |
| 8 | 29.90 | Can you spot him? | M | VO: high wide |
| 9 | 32.15 | Ho, ho, ho | M+B | Front medium (kept) |
| 10 | 33.92 | Santa's here | M | VO: Santa peeks |
| 11 | 38.00 | Red hat… | M | VO 1.6 s, then open two-shot |
| 12 | 42.35 | Santa waves… | M | VO 1.8 s (wave), then M medium-wide |
| 13 | 46.75 | Where is Santa? | M | Leading 3/4 track |
| 14 | 48.95 | Can you spot him? | M | VO: sleigh wide |
| 15 | 51.05 | Ho, ho, ho | all | Front medium (kept) |
| 16 | 53.05 | Santa's here | M | VO: secret side |
| 17 | 57.20 | Two long ears… | M | Reverse from the sleigh |
| 18 | 60.98 | …munching hay | M | VO 2.0 s, then leading track |
| 19 | 65.20 | Where is Santa? | all on "where, oh where" | Reverse over R's neck |
| 20 | 67.62 | Can you spot him? | M | Faces 1.1 s, then VO point of view |
| 21 | 70.02 | Ho, ho, ho | all | Reverse from R's head |
| 22 | 71.76 | Santa's here | M | VO: Santa listens |
| 23 | 76.00 | See that mitten… | M | Reverse from the corner (1.4 s), then VO insert |
| 24 | 80.23 | Santa pats… | M | Faces to 81.0, then VO pat 2.9 s |
| 25 | 83.94 | Where is Santa? | all on "where, oh where" | Leading track |
| 26 | 86.50 | Can you spot him? | M | VO: glimpse over G's shoulder (cheek visible) |
| 27 | 89.05 | Ho, ho, ho | all | Reverse (V2 kept; verify) |
| 28 | 90.98 | Santa's here | M | VO: Santa lights the tree |
| 29 | 112.12 | Where is Santa? | all | Front medium-wide |
| 30 | 114.20 | Can you spot him? | all | Low reverse at the boots |
| 31 | 116.40 | Ho, ho, ho | all | Reverse three-shot |
| 32 | 118.24 | Look who's coming! Santa's here! | all | Over-shoulder, reaction close-ups, hero wide |

**Strict alternative for the user:** if "keep the heard singer in the picture" must hold on every line, split VO lines 2, 3, 8, 14 and 26 into about 1.1 s of Mommy plus the insert. That gives faster cutting, which I don't recommend for ages 1-5.

The singer map itself does not change (`SING` in `Santa2.js` carries over).

### 2.5 Characters and arcs (changes only)
- **Boy (enthusiast, reacts in 0.15 s):** the boots spotter, then the biggest reveal reaction (round "oh", toe bounces, first to wave).
- **Girl (noticer, 0.3 s):** clue reactions now face the lens; her finale is the palm nuzzle; at the reveal, hands at the chest (nothing raised beside the head).
- **Mommy (0.5 s):** never a foreground back in emotional shots; her direct look to the lens on line 1; hand to heart at the reveal.
- **Santa:** the peek behind the family is a new comic beat; kneels facing the lens for the goodbye.
- **Reindeer:** same beats as V2, plus readable pleasure under the pat (lids close, head lifts 1.5-2 cm, ears ease back 20°).

### 2.6 Map, staging and interactions
```
 z  -6  ........ stable (centre 2.45,-3.75) ..........  GREAT TREE (9.7,-3.6), skirt about 2.4 m
 -3.3          E wall | W2 = Santa waits (about 4.3,-3.3), raycast-tuned
 -2.9          rack on E wall at SE corner K; R's head reaches past K
 -2.4  ---- south wall ----K        S peek edge W (about 7.4,-2.6)   boots E skirt
0     lane ->  family marks (65-75 s)            family arc (about 8.6..9.6, -0.6..0)
 +0.9                                            S meets at about (10.3,+0.9), facing NW
 +3..4                                           hero / portrait cameras (south)
```
- **Yard order:**
1. Place the children's marks.
2. Place the pat mark from Santa's measured arm (0.8 × arm length shoulder-to-forehead, small spine lean, never stretch).
3. Place W2 so that every child's eye-to-Santa ray is blocked: 9 body points (hat tip, head, both shoulders, belly sides, hips, boots) on every frame of 48.7-84.3. Only the mitten and forearm may show, 75.9-83.9.
4. Adjust marks, never the camera.
- **Pat (song 79.6-83.9):** V2's 7-step timing is kept, plus these measured limits:
- shoulder lifts 10° before the elbow opens;
- wrist within ±25°, palm down;
- mitten within 5 mm of the forehead pad at contact, never inside;
- ≥ 3 cm from eyes and antlers, ≥ 2 cm from ears;
- Santa looks at the head, eyes leading by 0.15 s, smiling lids;
- the reindeer's reaction (above) starts within 0.1 s of contact;
- screen test: the mitten's box overlaps the reindeer's head box and is ≥ 10% of frame height away from Santa's face box.
- **Nuzzle (129.5-135):** nose-to-palm gap 0-5 mm at contact; the reindeer's head ≥ 8 cm from every human head except planned contacts. V2 at video 2:17 had the muzzle at Santa's eye.
- **Walk speeds (computed from V2 keys; peaks are higher because of easing):**

| V2 walk | Who | Speed |
|---|---|---|
| 29.9-32.1 | B, G | 1.11-1.12 m/s |
| 28.6-30.4 | M | 1.07 m/s |
| 33.9-37.4 | G, B | 0.77-0.79 m/s |
| 33.9-37.4 | M | 1.08 m/s |
| 61.6-66.0 | M | 0.99 m/s |
| 46.9-50.9 | G | 0.68 m/s |

V3 limit: on screen (character ≥ 5% of frame height) children ≤ 0.5 m/s and Mommy ≤ 0.55 m/s, both at peak. Distance is covered off screen across cuts (33.92-36.75, 48.95-51.0, 61.0-63.0) or by starting earlier. Santa's off-screen dashes stay listed as a limit.

### 2.7 Camera plan rules (V3)
- Every discovery is shot from the clue's side looking back at the faces (reverse); the clue sits in soft foreground or gets its own insert.
- No back of a head and no Mommy body over 12% of the frame in any shot carrying a sung line or a reaction.
- Over-the-shoulder shots only with the foreground shoulder ≤ 20% of the frame and the far face ≥ 3/4.
- Child eye level (EL 0.75-1.0) for every reaction.
- Walking singers get leading 3/4 tracks, not side tracks.
- No set piece (sleigh, post, wall) may sit between the lens and a face, or fill more than 35% of the frame within 1.5 m of the lens.

### 2.8 Lighting and materials
- **Finale reverses:** the tree is the warm key on the faces, plus V2's camera-side warm fill. Brightness floor on face crops.
- **Tree:**
- boughs with soft needle cards (rounder tips than Little by Little's spiky sprigs; alpha-to-coverage so they don't shimmer at 4K);
- snow as smooth lofted pillows on each bough's top (no coplanar cones; this is the likely cause of the triangle and snow fragmentation, from `tierGeometry` caps intersecting lobed, double-sided cones; confirm in the preview);
- bulbs on bough tips (keep the four counting colours);
- baubles with clearcoat and environment reflection, fabric bows;
- bevelled gold star with an emissive core, halo and a slow gentle glint (no flashing).
- **Firs:** 3 instanced bough-fir variants near the camera; distant firs keep the smoothed cone form, but single-sided, with no sheen and no cap intersections.
- **Reindeer:** Meshy texture plus velvet sheen 0.35 and a cream sheen tint; roughness about 0.7; soft micro-normal noise (no fur simulation: Not supported).
- **Harness:** collar and girth fitted to the measured neck and barrel cross-sections, riding the neck and spine bones, 0.5-2 cm off the skin (V2's hoops float). Bells keep pendulum motion.
- **Ending:** exposure +0.08 on the last shot; lighter cobalt near the horizon; the tree is the brightest thing in frame.

### 2.9 Assets and Meshy (no calls made; needs the user's go-ahead)
**Recommended request: reindeer, 4 calls, about 41 credits, cap 76 credits (6 calls).**

| Call | Type | Count | Credits |
|---|---|---|---|
| 1-2 | Preview image (two prompt variants: A toddler-cute proportions, B more natural deer) | 2 | 6 |
| 3 | Image-to-3D from the chosen preview | 1 | 30 |
| 4 | Rig, `animation_type: 'quadruped'` (adds a jaw bone per movement.md) | 1 | about 5 |
| Contingency, only if the asset gate fails | Image-to-3D + rig | 2 | 35 |

**Tree fallback (separate, not recommended up front):** 1 preview + 1 image-to-3D = 33 credits, only if the local tree fails its still gate. Absolute ceiling for everything: 109 of the 150 approved. Nothing for the sleigh or houses (the user did not criticise them; the code sleigh reads well in `v2-010s`).

**Reindeer prompt draft:** "A gentle young reindeer for a toddler cartoon, standing square, side-on, neutral pose, head straight, mouth closed, all four legs straight and slightly apart; warm caramel coat with cream belly, chest, muzzle and rump; short upturned white tail; large dark friendly eyes; dark brown nose; leaf-shaped ears set sideways; short, thick, soft velvet antlers with three rounded tines; slender legs with clear knees and hocks; dark split hooves; smooth stylised 3D. No harness, no collar, no bells, no saddle, no red nose, no rider, no text, plain light background."

**After generation:**
- `remove-islands.mjs`; map the joints by skin weights (`GlowPet.js` method) if the rig names are unusable.
- Procedural four-beat walk with locked hooves (calm, per the pet rule); flight canter; trot-to-stop; head aim, peek and shake; jaw chew at 1.2 Hz (jaw bone, else a head-bob fallback); FaceRig blinks; ear and tail cues.

**Asset gate before animating** (one tiled sheet beside the girl and V2's reindeer):
- one connected mesh;
- black-silhouette test;
- texture ≥ 2048;
- knee and hock bent ±40° with no collapse;
- neck turned 90° cleanly;
- antlers rigid.

**Local fallback** (if the user declines or the gate fails twice): rebuild the reindeer as one welded loft (body, neck, head) with blended leg skirts, smooth normals and sheen. I'd expect "good toy", not premium; I will report it that way.

**Code-built (free):**
- tree and firs (port of `GlowSet.js christmasTree`, scaled by bough size, not count);
- wall-mounted hay rack;
- hay wisp;
- fitted harness;
- gift crate replacing the pumpkin;
- eye-iris layer trial.

### 2.10 Faces and lip-sync (the underlying limits looked into)
**Root causes:**
- Family and Santa are generated faces: a painted or carved smile under a drawn mouth decal, no jaw or cheek shapes, eyes painted so only blinks are possible (PRODUCTION-CAPABILITIES).
- The mouth shape is spelling-based across the line.
- The V2 framing was side-on.

**V3, opt-in in `Santa3.js`:**
- (a) Visemes from the measured word times in `music/words-vocals.json` (closed in gaps ≥ 120 ms, lips together on m/b/p).
- (b) Mouth-open gain ×1.2 on children only, width unchanged (faces.md warns that a bigger mouth reads as a grin); approve on full-resolution crops.
- (c) Head micro-nod tied to stressed syllables, and a breath lift before phrases.
- (d) Reaction shapes enlarged and timed per character (2.3).
- (e) Trial: a code-drawn iris on FaceRig's eye layer, offset for small looks and eye darts. Dropped if it looks pasted on; then reported as a limit.

**Validation on the rendered file:** crop the mouth boxes (head positions written to a sidecar during the render), measure the dark-pixel area per frame and correlate it with the vocal envelope per line. Pass if r ≥ 0.6 with best lag within ±50 ms.

### 2.11 Branding (item 7)
The faint middle-left watermark is **intended**: the INDEX "Always true" channel package specifies "bright watermark bottom-right + faint middle-left". It appears consistently in every screenshot. No change. Re-run `release-gate.mjs` for the intro, end card B, the subscribe line, both watermarks and the shifted captions.

### 2.12 Risks and prevention
| Risk | Prevention |
|---|---|
| Meshy legs fused or antlers broken | Legs-apart prompt, thick antlers, still gate, one contingency, local fallback |
| Generated reindeer's mapped joints candy-wrap at knees and hocks | Bend test before animating; keep bends in the tested range |
| Its painted face can't chew or close its eyes | Quadruped jaw bone plus FaceRig lids; check both on stills first |
| 7 m bough tree is too heavy for memory | Instancing and merged boughs; measure the heaviest finale shot first; segmented render |
| "He's behind you" confuses toddlers | Santa is whole, smiling and waving, the tree edge is in frame, and the gag pays off within 2 s (boots) |
| Reverse shots break screen direction | Cut on a gaze or a turn; keep the clue in the foreground for orientation |
| Bigger mouths look puppet-like | Children only, ×1.2 cap, full-resolution crop review |
| Faster cutting | Shots ≥ 1.1 s; only the reveal uses two close-ups |

### 2.13 Quality gates (before any 4K render)
1. Asset stills: reindeer and tree sheets against the Little by Little V4 tree and the V2 reindeer.
2. Children's sightline raycast plus a 100° gaze cone, every hiding window.
3. Camera visibility: Santa 100% hidden in children-side shots (55.7-79.54, except the mitten and forearm).
4. Face visibility per sung line (2.4 rule) and back-of-head ≤ 12%.
5. Foreground obstruction.
6. Contact and clearance for the pat and nuzzle; reindeer head ≥ 8 cm from human heads.
7. On-screen walk speed and foot or hoof slide ≤ 3 cm.
8. Mouth sync r ≥ 0.6 on the render.
9. Luminance floor on faces and on the last 3 s.
10. `anatomy.js` for every human hand.
11. `check-all.mjs <episode>`, then `release-gate.mjs`.
12. Muted 2-frames-a-second story sheet, plus one continuous viewing with sound.

### 2.14 Feedback register (status at plan time)
| # | Item | Plan section | Status |
|---|---|---|---|
| F1 | Premium reindeer | 2.9 | Planned; needs Meshy approval |
| F2 | Tree and foliage | 2.8 | Planned, local |
| F3 | Faces at 1:12, 1:26, 2:10-2:18 | 2.3, 2.7 | Planned |
| F4 | Sightlines | 2.6, gates 2-3 | Planned |
| F5 | Pat | 2.6 | Planned |
| F6 | Lip-sync and reactions | 2.10 | Planned; the iris layer is a trial |
| F7 | Branding | 2.11 | Confirmed intended |
| F8 | Model routing | Opus for this plan only; Sonnet to build | Open |
| F9 | Internal QA | 2.13 | Planned |
| F10 | Learnings | Next actions | Open |
| F11 | Deliverables | — | Open |
| H1 | Dark ending | 2.3 last row | Planned |
| H2 | Sleigh fills the tracking shot | 2.3 at 99.5 | Planned |
| H3 | Walk speed | 2.6 | Planned |
| H4 | Simple houses | — | Not changed; not raised by the user |

## 3. Evidence
**Screenshots** (`projects/ep33-where-is-santa/v2/screenshots/`):
- `v2-044s`: lamp post crossing Santa's face; pumpkin; sleigh visible before its discovery.
- `v2-066s`: Santa visible behind the reindeer from the children's side; hay reads as whiskers; faceted body plates; floating red hoops.
- `v2-087s`: mitten reads as being at Santa's nose; reindeer seen from behind its head.
- `v2-106s`: sleigh fills about 60% of the frame.
- `v2-124s`: backs of all three; Santa seen through triangle foliage.
- `v2-128s`: star cropped out of frame; Mommy in profile.
- `v2-137s`: reindeer muzzle at Santa's eye; kneel reads as a raised leg.
- `v2-145s`: children's backs at the goodbye.

**Code:**
- `client/src/engine/Santa2Set.js` lines 161-181: lobed, open, double-sided cones with snow caps intersecting them (the probable source of the triangles).
- `client/src/engine/Santa2Set.js` line 32: `LAYOUT` (stable 2.45,-3.75; rack 3.86,-2.95; tree 9.7,-3.6 at scale 1.95).
- `client/src/engine/Santa2.js` lines 99-131: walk keys used for the speeds above.
- `client/src/engine/Santa2.js` lines 146-151 and `v2/direction.mjs` lines 74-77: final cameras behind the children.
- `server/src/meshy.js` line 224: quadruped rig option exists.

**Feedback file:** `projects/ep33-where-is-santa/v3/FEEDBACK.md`.

## 4. Assumptions
- Credit figures (3 / 30 / about 5) are from past runs; the actual `consumed_credits` decide.
- The stable's east wall is near x ≈ 3.85; W2 and the meeting coordinates are first blocking, to be tuned with the raycasts.
- Family and Santa are generated (Meshy) faces, as the V2 report states.
- The colour-coded tree bands are kept (the user did not object, and they help counting).

## 5. Unresolved issues
- The user must approve the Meshy reindeer (41 credits, cap 76) and, separately, the tree fallback (33 credits) if needed.
- The user's choice on VO inserts versus the strict singer rule (2.4).
- Eye movement on generated faces is a trial and may stay "Not supported".
- No fur simulation (Not supported).
- Santa's off-screen dashes remain.
- I did not hear the audio or watch V2 in motion.

## 6. Technical dependencies
- Freeze V2: new `Santa3.js`, `Santa3Set.js`, `Santa3Deer.js` behind an opt-in `setting.santa3`.
- `v3/direction.mjs` generated from V2's by script, on a duplicated project.
- FaceRig opt-ins (word visemes, gain, iris layer) per shot.
- New checks: sightline and gaze cone, camera-hide, face-visibility per line, foreground obstruction, rendered mouth-sync, last-seconds luminance. Reuse `v2/check-v2.js` contact code.
- Port of `client/src/engine/GlowSet.js christmasTree`.
- Message before every preview run (two-session rule).

## 7. Next actions
1. Ask the user for the Meshy go-ahead (4 calls, 41 credits; cap 76).
2. Meanwhile, on Sonnet: duplicate the version, freeze the engine, build the tree, firs and checks, and do the grey block-through of the changed shots with the raycasts.
3. Generate, gate and rig the reindeer; fit the harness.
4. Lip-sync opt-ins and the reaction pass.
5. Run all gates, then segmented 4K render, `finish.mjs`, and a viewer review.
6. Learnings to add (once each): quadruped asset gate; "premium foliage = boughs plus snow pillows, no intersecting cones"; face-visibility-per-line check; foreground-obstruction check; "reverse from the clue" grammar; gaze cone as hiding.

## 8. Validation status
- **Inspected:** 12 V2 screenshots, the V1-vs-V2 sheet, the V2 plan, report and singer map, the user's feedback, and the code ranges listed in section 3.
- **Not inspected:** the V2 MP4 in motion or with sound; other V2 frames (lines 7 and 27 are marked "verify"); the Little by Little V4 tree visually (only its builder code); the `Santa2Deer.js` body code beyond its header; the Meshy credit balance.
