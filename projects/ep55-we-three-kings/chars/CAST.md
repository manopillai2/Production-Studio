# Ep 55 cast (code-built, own geometry, no third-party assets)

Files: `storage/media/episode-55-cast/<id>.glb` (+ `.blend`, `.info.json`), served at `/media/episode-55-cast/<id>.glb`.
Rebuild: `python make.py` (specs), then `bash run.sh all` or `bash run.sh <id>`. Check stills: `render55.py` (see its header), output in `check/`.

Builder: cloned from the ep 54 cast builder (the ep 52 builder plus the v2 outfit path and `v2hands`, as PLAN.md section 3 asks).
`build_cartoon.py` differs from ep 54 only in which outfit file it runs; `v2helpers.py` is a copy of ep 54 helpers; `outfit55.py` is new.

## Loader values (same pattern as `Nick6Stage.create()`: `new Person(clone(g.scene), id)`, `a.k = 1`)
| id | height (specs, m) | headRatio | build | top of hat (m) | arm (shoulder to wrist) | shoulder y | hip y |
|---|---|---|---|---|---|---|---|
| melchior | 1.55 | 0.30 | 1.28 | 1.70 | 0.481 | 1.01 | 0.45 |
| caspar | 1.68 | 0.27 | 0.84 | 1.78 | 0.507 | 1.14 | 0.55 |
| balthazar | 1.62 | 0.28 | 1.14 | 1.78 | 0.503 | 1.09 | 0.50 |
| tobi | 1.00 | 0.43 | 1.06 | 1.09 | 0.246 | 0.52 | 0.24 |
| lila | 0.92 | 0.45 | 1.00 | 0.93 | 0.210 | 0.46 | 0.22 |
| mary | 1.50 | 0.28 | 0.86 | 1.53 | 0.466 | 1.01 | 0.47 |
| joseph | 1.64 | 0.27 | 1.04 | 1.66 | 0.523 | 1.12 | 0.51 |

## Rig and face
- Same bone names as the ep 52 cast. 26 bones; Lila has 28 (`HairL`, `HairR` carry the pigtails; they can sway or stay still).
- 28 face and viseme shape keys, same names as the newest cartoon cast.
- No `assets` rig clip row is needed if `Kings1.js` loads the GLB directly, as `Nick6.js` does. If it goes through the asset/clip path, the lead must add one (CAST-05).

## Special node names (all skinned in the GLB; nothing to attach or animate)
| id | nodes |
|---|---|
| melchior | `m_crown`, `m_crownball*`, `m_crowngem*`, `m_capelet` |
| caspar | `m_turban`, `m_turbanwrap*`, `m_circlet`, `m_turbanjewel*`, `m_plume` |
| balthazar | `m_crown`, `m_crowndome`, `m_crownrib*`, `m_crowngem*`, `m_crownknob`, `m_crowntip`, `m_beard` |
| tobi | `m_cap`, `m_capband`, `m_capbutton` |
| mary | `m_veil`, `m_veiledge`, `m_veildrape`, `m_mantle`, `m_mantleedge*` |
| joseph | `m_cloak`, `m_cloakcape`, `m_beard` |

## What the engine must do
1. Hats are part of the head mesh set. Head-clearance and head-on-screen checks must use the "top of hat" column, not the height.
2. Keep hands, gifts and lids away from the hats and beards, not only from the head sphere.
3. Robes are skinned to hips and legs (kneel and walk checked in Blender poses, not yet in the engine). Capsule gates should use the hem radius:
   about 1.5 x (0.1 x height x build) for melchior, 1.3 for caspar, balthazar and joseph (joseph's cloak adds a little), 1.45 for mary.
4. Fingers: one bone drives all four fingers and one the thumb, so Tobi's 1-2-3 finger count (PLAN-B section 8) cannot be done. Use the lantern-nod fallback.
   For the same reason the Star Gesture cannot spread fingers; use an open palm with a wrist twinkle.
5. Keep material metalness at 0 for this cast (crowns and trims are bright matte-gloss yellow and do not need an environment map).
6. Props (gift boxes, lantern, baby, crook) are not part of these files; the set builder owns them.

## v2 cast (realism, opt-in: shot setting `kings1Cast: 'real'`)

Files: `storage/media/episode-55-cast-v2/<id>.glb` (+ `.json`, `.head.json`) and `baby.glb` (static MPFB infant head; the swaddle is code in `Kings1Set.js`).
Builder: `v2/chars/build_cast.py` (clone of ep 50 v4) + `kings_outfits.py`; `bash run.sh all`; baby: `build_baby.py`. Same bone and shape key names as above.
The stage reads head size and centre from the GLB extras (`headH`, `headC`, `torsoR`), so head clearance follows the model.

| id | height (m) | headRatio measured (plan) | head height (m) | top of hat from the floor (m) | arm | shoulder y | hip y |
|---|---|---|---|---|---|---|---|
| melchior | 1.55 | 0.165 (0.17) | 0.256 | 1.595 | 0.419 | 1.20 | 0.84 |
| caspar | 1.68 | 0.159 (0.16) | 0.267 | 1.749 | 0.480 | 1.30 | 0.91 |
| balthazar | 1.62 | 0.163 (0.165) | 0.264 | 1.702 | 0.474 | 1.25 | 0.88 |
| tobi | 1.00 | 0.231 (0.235, after draft 5) | 0.231 | 1.034 | 0.256 | 0.69 | 0.47 |
| lila | 0.92 | 0.254 (0.26, after draft 5) | 0.233 | 0.93 (no hat) | 0.240 | 0.62 | 0.41 |
| mary | 1.50 | 0.170 (0.17) | 0.255 | 1.523 | 0.405 | 1.14 | 0.78 |
| joseph | 1.64 | 0.158 (0.16) | 0.259 | 1.64 (no hat) | 0.475 | 1.27 | 0.89 |

Hem radius (m): melchior 0.29, caspar 0.25, balthazar 0.25, tobi 0.14, lila 0.15, mary 0.25, joseph 0.25.
