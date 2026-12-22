# Ep 65 v2: new Mary, Joseph and baby (`mary65b`, `joseph65b`, `baby65b`)

GLBs: `storage/media/episode-65-cast/<name>.glb` (with `.blend`, `.info.json`), loaded by path `/media/episode-65-cast/<name>.glb`.
v1 files are untouched. No paid service, no third-party assets.

Build: `python make65b.py`, `bash run65b.sh [names]`. Check: `node verify65b.mjs` then `node verify-baby65b.mjs` (writes `verify65b.json`, `verify-baby65b.json`, `RIG-ROWS.json`, `baby65b-poses.json`). Stills for the user: `bash stills65b.sh` -> `stills/<name>-sheet.png` (not looked at or judged by AI).

## Mary and Joseph

Same 26 MotionCast bones, finger bones, `Palm` sockets, curl axes, pose presets and morph keys as `../../chars/CAST.md`. Child-only `cheekPuff` is not on them.

| m | mary65b | joseph65b |
|---|---|---|
| height to crown / with hair | 1.57 / 1.605 | 1.78 / 1.814 |
| head chin-crown (ratio) | 0.416 (.265) | 0.427 (.240) |
| eye / shoulder height | 1.339 / 1.075 | 1.541 / 1.264 |
| hip / knee (= seat) | 0.487 / 0.263 | 0.552 / 0.298 |
| upper arm / forearm / hand | 0.265 / 0.242 / 0.133 | 0.321 / 0.293 / 0.174 |
| thigh / shin | 0.224 / 0.192 | 0.254 / 0.218 |
| triangles / bones | 85k / 45 | 91k / 36 |

Curl axes (left; right negates z, thumb negates y and z): Index1 (-.616, 0, .788), Curl2 (-.307, .023, .951), Point1 (-.540, -.081, .838), Point2 (-.307, -.072, .949), Thumb1 (-.456, -.673, .583), Thumb2 (-.308, -.662, .683).

Spring bones (mary65b only): `BraidL1>2>3` (Head; the braid lies over her LEFT chest), `VeilBack1>2` (Spine2), `HemFront/Back/Left/Right` (Hips). joseph65b has none.

- Mary: oatmeal veil (one surface), midnight-blue mantle with cream star border (open at the front, behind the arms), pale-sand dress, dusty-rose sash, long loose braid, sandals. Hazel-green iris. Mouth closed all film.
- Joseph: linen tunic with sleeves rolled to mid forearm, rust sleeveless coat with olive-and-cream band, leather belt with pouch and mallet, sandals, dark curls, striped headband, short soft beard. Amber iris. No staff.

## baby65b (skinned, 31 bones, 103k triangles)

**Frame:** lies along x, **head at -x**, face up (+y), **baby's LEFT is -z**, underside y = 0 (lowest point -0.004).

| m | value |
|---|---|
| length (crown to feet) | 0.579 |
| height lying | 0.156 |
| head width / crown to chin | 0.146 / 0.133 |
| eye (white) width x height | 0.0286 x 0.0308 |
| head centre | (-0.212, 0.074, 0) |
| eyeL / eyeR, mouth | see `baby65b.info.json` |

Placement: put the group origin at `babySlot head position - headCentre` (before the pillow tilt). For head (2.95, 0.40, -5.0) and no tilt that is (3.162, 0.326, -5.0). The tilt must be checked in the stage.

**Bones:** `Root > Chest > Neck > Head`; `Root > Kick` (legs and foot end of the blanket); per side `Chest > <Side>Arm > <Side>ForeArm > <Side>Hand > <Side>{Thumb,Index,Middle,Ring,Pinky}1 > ...2`. There is no shoulder bone: `<Side>Arm` pivots at the shoulder. `joints` (head and tail at rest) and `palmNormal` are in `baby65b.info.json`.

**The GLB rests in an A-pose with the arms out. Apply a pose.** `baby65b-poses.json` gives local bone quaternions for `rest`, `waveUp`, `reach`, `sleep`, `grasp`, plus `finger_curl_axis_local` (positive angle bends to the palm). Slerp between poses.
- Wave: from `waveUp`, turn `LeftForeArm` / `RightForeArm` about world +y of the lying baby by +-0.4 rad at 2 Hz. Open and close by adding curl 0..0.9 on the finger bones.
- The wave and grasp poses were checked at the pose itself, not along the blend between poses.

**Morphs** (set by name on every mesh that has the key):

| key | what | largest movement, mm |
|---|---|---|
| `eyeBlinkL`, `eyeBlinkR` | lids close to a soft downward bow (2 % of the eye left open) | 21.5 |
| `sleepyHalf` | upper lid half down (55 % of the eye left) | 14.5 |
| `happyArc` | both eyes become upward arcs, cheeks lift | 17.3 |
| `smile` / `openSmile` | closed smile (lips 28 mm wide) / open laugh (inside 15 mm) | 6.0 / 12.4 |
| `coo`, `yawn`, `pout`, `suck` | round "o" (8 mm) / yawn (19 mm, chin drops) / pout with inner brows / suckle | 5.6 / 14.4 / 5.2 / 5.1 |
| `browUp` | brows lift | 5.2 |
| `breathe` | chest and tummy rise (gown, collar, blanket) | 5.7 |
| `eyeLookLeft/Right/Up/Down` | both eyes (+Left = baby's left) | about 2 |

Mixing rules, because the eye keys add up:
- blinking while sleepy: `eyeBlink = b`, `sleepyHalf = s * (1 - b)`;
- blinking while happy: `happyArc = h`, `eyeBlink = b * (1 - h)`;
- never `happyArc` and `sleepyHalf` together.

**Engine note (FACE-03):** `HeadSkin` and the face meshes (`*Eye_*`, `*Lid`, `*Brow`, `mouth_*`) need `receiveShadow = false`.

## Numeric results

- People: all `verify65b.mjs` checks pass. Face covered share 0 (Mary), 0.004 (Joseph). Mouth corner rise 0.144 (limit 0.15). Hand vertices buried in clothes with the arms hanging 12 deg out: 0.
- Baby: all `verify-baby65b.mjs` checks pass. Eye layers out of order 0; skin over the eyes, brows or mouth 0 in nine expressions; face covered 0; gown through blanket 0; hands vs head at least 1.79 head radii; hands under cloth 0 mm in the five poses.
- Not measured: how it looks (the user judges), arm sleeve against blanket or mantle during motion, sitting and kneeling in the long clothes, spring bones in motion, finger contact with props.
