# Ep 55 v2: realism 5 look sheet (characters and animals only)
Written by: Creative Director, model Claude Opus 5.5 (claude-opus-5-5), 12 Dec 2026. Task 2026-12-12T20-19-05-creative_director.
Input: user's own words in docs/feedback/2026-12-12-ep55-v1.txt ("now at 1 ... I want the grade number 5"; "everything else is perfect").
Scope: corrections only. Direction, camera, sets, staging, song, timing: unchanged. No paid generation (0 Meshy calls).

## 1. The target in one line
Real bodies, real skin and cloth, gentle child-friendly faces. Scale: v1 = 1 (`chars/check/lineup.png`); ep 50 v4 = about 7
(`ep50-deck-the-halls/chars/v4/stills-people/lineup_front.png`: natural, small eyes, slightly stern); level 5 = ep 50 bodies with
the Ep 44 v3 "sweet spot" face pushed one step softer. Fail if: anime eyes, ball heads, flat plastic colour (too low); pores,
wrinkles, glassy stare, open-mouth teeth, thin lips (too high / uncanny).

## 2. Build route (people): MPFB builder, cloned
- Copy `projects/ep50-deck-the-halls/chars/v4/build_cast.py` to `v2/chars/build_cast.py`; specs in `v2/chars/specs/<id>.json`.
  Bake head scale and repainted eyes into the GLB (ep 50 practice). Output `storage/media/episode-55-cast-v2/<id>.glb`.
- Same 26-bone rig (Lila 28 with HairL/HairR) and 28 shape keys, so the ep 55 stage loads them; only head calibration
  (`hr`, `headHalf`, `headPoint` from `<id>.head.json`) and the CAST.md loader table change. Old GLBs stay (PROC-04).
- New code needed (small): (a) ankle robe = `w4.dress` with `drop` 1.9-2.0 (hem 4 cm above sole), skirt weights split
  Hips/UpLeg/Leg as `outfit55.py` does; (b) `soft_beard` colour key (today hard-coded white); (c) port the hats/crowns from
  `outfit55.py`, refit to the scaled head (crown rim 1 cm above brow, never on the eyes); (d) a veil/cloak shell over head and shoulders.
- Every face: `eyes4.repaint` (iris 1.5x, two catchlights), vertex blush, held smile 0.45 in the engine, eyeWide 0.1,
  mouth closed at rest. Skin roughness 0.55, subsurface 0.08, metalness 0 (CAST.md rule 5 stays).

## 3. People (identity colours and heights unchanged; head ratio = head height / body height without hat)
| id | stage height | head ratio (v1 -> v2) | headScale | MPFB macro (gender, age, weight, race) | eye-scale / eye-height2 | iris colour |
|---|---|---|---|---|---|---|
| melchior | 1.55 | 0.30 -> 0.17 | 1.16 | 1, 0.80, 0.75, cauc 1 | 0.55 / 0.15 | #2f5f9a |
| caspar | 1.68 | 0.27 -> 0.16 | 1.14 | 1, 0.45, 0.35, asian 0.5 + cauc 0.5 | 0.65 / 0.15 | #3a2414 |
| balthazar | 1.62 | 0.28 -> 0.165 | 1.15 | 1, 0.55, 0.65, african 1 | 0.65 / 0.15 | #2b1608 |
| tobi (~6 y) | 1.00 | 0.43 -> 0.25 | 1.26 | 1, 0.10, 0.35, cauc 0.6 + asian 0.4 | 1.25 / 0.40 | #5a3618 |
| lila (~4 y) | 0.92 | 0.45 -> 0.28 | 1.30 | 0, 0.06, 0.35, cauc 1 | 1.35 / 0.45 | #3f7a4a |
| mary | 1.50 | 0.28 -> 0.17 | 1.14 | 0, 0.40, 0.40, cauc 0.6 + african 0.2 + asian 0.2 | 0.80 / 0.25 | #4a2a14 |
| joseph | 1.64 | 0.27 -> 0.16 | 1.12 | 1, 0.50, 0.45, cauc 0.7 + african 0.3 | 0.65 / 0.15 | #4a3020 |
Tolerance: head ratio +-0.01, stage height +-1 cm, measured on the T-pose GLB. headScale is the starting value: tune until the ratio hits.
All faces: `head/head-round` 0.35 (kids 0.5), cheek volume 0.3 (kids 0.45), `mouth/mouth-angles-up` 0.5, `nose/nose-point-up` 0.3
(kids 0.45), `head/head-age-decr` 0.3 (Melchior 0.45, so "kind grandad", not "old"). Iris repaint `irisR` 178 adults, 195 kids.
Skin: base mhmat then `skinTint` to the v1 identity hex: melchior #f3c7a6 (old_caucasian_male), caspar #c98f64, balthazar #7a4a30
(young_african_male), tobi #e9b48c, lila #f8d3bd, mary #e3ab84, joseph #d29a70 (young_* of matching gender).
Blush amount: kids 0.45, Mary 0.3, kings and Joseph 0.25, Melchior 0.35 + nose. Freckles: Tobi 40, light (#b86a3c, 0.25).

Hair, beards, clothing (fabric `kind` from the w4 set: weave, knit, leather, velvet-like = weave with sheen 0.5):
- **Melchior**: white soft curls (`curls`, #f4f2ec, count 700) round the ears and nape; short soft beard (length 0.06, white,
  mouth fully clear), white brows. Red robe #d2232f weave sheen 0.4, cream ermine capelet (fur trim fluff 0.004), gold matte
  crown #ffd23f with 5 points, 3 red/blue cabochons. Belly 0.12 (round, gentle). Folds 0.03.
- **Caspar**: tallest, slim. Clean-shaven, black short hair at sideburns only. Teal turban #0f9a96 with 5 visible wraps (tube
  ridges r 0.012) and white plume; long coat of teal/white vertical stripes (keep his identity), stripe width 4 cm, sash #0b6e6b.
- **Balthazar**: short black hair, neat close beard (length 0.025, #17100c, chin and jaw only, lips clear). Purple robe #7a2a78
  weave sheen 0.5, lilac front panel, gold collar beads (r 0.009, 12). Purple dome crown with gold ribs and top knob.
- **Tobi**: dark-brown curls (#5a3119, count 520 like ep 50 Teddy) under a red/yellow felt cap. Knee tunic #f2ad12 (knit, folds
  0.02), brown belt, star appliqué on chest (flat, 6 cm), leggings #c9a27a, leather sandals.
- **Lila**: brown pigtails (#8a4f22) on HairL/HairR, pink ties; sky-blue dress #55b4ee (drop 0.9, flare 0.05), white shawl collar,
  dotted hem trim. Sandals. Never fat: snug bodice (ep 50 Bo rule).
- **Mary**: long dark hair (#33200f) showing at the face edge only; veil shell #e9f0f8 over head and shoulders, edge trim blue
  #3f6fc0 and thin gold; gown #fbf8f1 (drop 2.0, folds 0.035) with blue mantle. Calm closed-mouth smile 0.45.
- **Joseph**: brown short hair and full short beard (#5b3318, length 0.04, mouth clear). Tunic #d9bd8a weave (rough 0.85),
  green cloak #3d7a3a over the shoulders, rope belt. Kind brow (brows-trans-up 0.15).

## 4. The baby (Kings1Set.js, `baby` prop, same place, same swaddle size 0.42 m)
- Keep it code (no rig needed: asleep). Replace the 0.06 ball head with a small MPFB infant head exported static
  (age 0.0, head-round 0.7, headScale baked; eyes closed via `eye-blink` shape 1.0, lashes #5a4038), cheeks blush 0.5.
- Swaddle: wrapped-cloth mesh with 3 diagonal folds (not tori), cream #f1ece0 knit roughness 0.95; hood as one shell.
  Fine dark-brown hair tuft at the hood edge. Breath scale as now (`body.scale`).

## 5. Animals: smooth skinned Blender meshes, same pose API
- New builder `v2/chars/build_beasts.py` (Blender, our own geometry): one fused skinned mesh per animal (subdivided metaballs
  or sculpt-free sweep, remeshed, 15-30k tris). Bone names = the groups `Kings1Beast` drives: `body, neck, head, tail, jaw,
  lid_L/R, ear_L/R, FL/FR/BL/BR_H, _K, _F` with the same rest offsets (hip, a, b, c, pz) so `pose()` and leg IK run unchanged.
- `Kings1Beast.js` is not edited (PROC-04): copy to `Kings2Beast.js` whose constructor loads the GLB and maps bones to the same
  fields (`this.legs[name] = {H,K,F,contact,...}`, `this.lids`, `this.ears`); `pose()` copied as is. Opt-in per shot.
- Fur: painted albedo (soft gradient belly-to-back, 2-3 tone patches), a normal map of fine fur strokes (tile 3 cm), sheen 0.5
  rough 0.9, plus shell tufts only at mane, hump top, ears, tail tip (ep 50 lesson: not all-over clumps). Metalness 0.
- Eyes, all animals: real anatomy layout (sclera barely visible, dark iris filling the eye, round pupil for camel/donkey,
  horizontal-oval pupil for lamb), one catchlight + one small fill glint, lid rim 2 mm darker than coat, lashes long for camels.
  Eye diameter / head length: camel 0.11 (v1 ~0.36), donkey 0.12, lamb 0.15 (gentle, still clearly real). No blush discs.
| animal | anatomy (keep v1 length, headTop, stride) | coat | tack (keep identity colours) |
|---|---|---|---|
| camel 0 | one hump (dromedary), long curved neck, split upper lip, padded two-toe feet, knobbly knees | #d8c6a4 / belly #efe7d6 | red/gold/cream striped blanket, tassels |
| camel 1 | same body, head tipped 0.13 | #e4dccb / #f5f1e8 | teal/white blanket |
| camel 2 | rounder, low neck, sleepy lid 0.36 | #b9a79b / #e6ded4 | purple/lilac blanket |
| donkey | big upright ears (0.42 of head length) with dark rims, pale muzzle and eye rings, dark dorsal stripe and shoulder cross, short upright mane | grey #9a948c / muzzle #e8e2d8 | simple rope halter |
| lamb | wool as 40-60 clustered lumps + fine wool normal, face and legs bare and smooth (cream #efe6d8, pink inner ears), short tail | wool #f4efe4 | none |
Proportion guard: no oversized heads (head length / body length camel 0.22, donkey 0.28, lamb 0.30), hooves on the ground plane.

## 6. Light and look
White light stays (SCENE-02): no warm grade to make skin "real"; skin warmth comes from albedo only. Check frame R/B 0.85-1.3.

## 7. Gates before any preview (CAST-05, MOVE-04, MOVE-09, FACE-02/03)
1. Close stills, Standard view transform: each face front and 3/4 beside ep 50 Teddy and v1 at the same framing; animals side and head.
2. Head ratio, height, top-of-hat table measured and written into chars/CAST.md v2 section (CAST-01, CAST-02 silhouette check).
3. Five-finger hands in close still; `anatomy.js`, `check-hand-body.js`, `check-hand-head.js` with the new head radii.
4. Lip-sync `check-lipsync.js` on every sung line (mouth >= 85%); eyelid/mouth layers receiveShadow false.
5. Hem radius gates for robes re-measured (CAST.md rule 3); kneel and walk posed in Blender first.
6. Show the user the lineup in the studio with no viewer overrides (CAST-03); one `--draft` preview, then stop (PROC-01/02).
