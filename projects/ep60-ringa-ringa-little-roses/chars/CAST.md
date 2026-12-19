# Ep 60 cast (spring outfits on the ep 57 v4 people)
Built by `bash run.sh [ids]` into `storage/media/episode-60-cast/` (never older folders; `pup.glb` and `kitten.glb` are copies as in ep 57). Served at `/media/episode-60-cast/<id>.glb`.
Same identities, drawn faces v3 (specs from `make.py`, face numbers unchanged from ep 57), same rig (26 bones, 40 face shape keys, identical bone names, checked with `checks.py` REF = ep 57 v4), same height convention (crown of the head = spec height; hair and buns go higher). MEASURED arm lengths equal the ep 57 v4 values.
Code: `outfit60.py` (copy of outfit57.py helpers plus six new outfits and helpers `short_sleeve60`, `short_leg60`, `thigh_w`, `shoe60`, `sandals60`, `floral`), `build_cartoon.py` (loads outfit60.py; `legStart` spec key), `stills60.py` (adds squat, palms, gsit, join views), `checks.py`.
Checks: `blender -b --python stills60.py -- <castDir> <outDir> body,side,back,face,hand,squat,palms,gsit,join,raise,crouch,expr,preset [ids]`; `REF=<ep57 v4 dir> blender -b --python checks.py -- <castDir> <out.json>`.

| id | file | height | headRatio | build | MEASURED arm (shoulder-wrist, m) | shoulder y (m) | shoulder x (m) | head radii x/y/z (m) | hip joint y (m) | outfit |
|---|---|---|---|---|---|---|---|---|---|---|
| pip | pip.glb | 1.00 | 0.375 | 1.00 | 0.293 | 0.575 | 0.092 | 0.176 / 0.188 / 0.188 | 0.235 | two puff buns; white tee, red pinafore with white star pocket (skirt weighted to thighs, mid-thigh), bare legs, yellow sandals |
| teo | teo.glb | 0.90 | 0.40 | 1.14 | 0.244 | 0.495 | 0.094 | 0.205 / 0.180 / 0.180 | 0.211 | curly mop; yellow/orange striped short-sleeve tee, green cord dungaree shorts with knee patches and cookie pocket, orange canvas shoes |
| ama | ama.glb | 1.15 | 0.35 | 0.90 | 0.362 | 0.690 | 0.090 | 0.172 / 0.201 / 0.201 | 0.270 | two braids with yellow bows; teal tunic dress (mid-thigh, thigh-weighted) with lilac yoke and short snug sleeves, lilac leggings, coral canvas shoes |
| nico | nico.glb | 1.08 | 0.36 | 0.96 | 0.331 | 0.637 | 0.095 | 0.197 / 0.194 / 0.194 | 0.254 | round glasses, freckles, swept fringe; sky-blue short-sleeve buttoned shirt with star pocket, navy shorts, white canvas shoes |
| granny | granny.glb | 1.45 | 0.27 | 1.10 | 0.463 | 0.986 | 0.147 | 0.216 / 0.196 / 0.196 | 0.450 | grey bun with pins; lavender cable cardigan with snug below-elbow sleeves, floral calf-length cotton dress, apron with pocket and spoon, bare shins, plum shoes |
| bea | bea.glb | 1.60 | 0.25 | 0.90 | 0.524 | 1.120 | 0.133 | 0.180 / 0.200 / 0.200 | 0.512 | afro puff, print headwrap, hoops; butter-yellow jumpsuit (collar, pockets, green sleeve trim, green tie belt), wide legs, green flats |

Extra nodes: none (no bells, no hat or hood nodes; every garment is a skinned mesh, small parts merged by material). Sleeves end well before the wrist (0.11 to 0.20 H), so joined hands never meet cloth: Granny 0.108 H (below elbow), others at mid upper arm.

## What the engine must do
- Same loading as ep 57 v4: `specs = [['pip',1.00,0.375,1.00], ['teo',0.90,0.40,1.14], ['ama',1.15,0.35,0.90], ['nico',1.08,0.36,0.96], ['granny',1.45,0.27,1.10], ['bea',1.60,0.25,0.90]]`; `a.k = 1; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82`, metalness 0, `measureBody(a)`; `receiveShadow = false` on face layers.
- Forearms and hands are bare skin in all six: hand IK targets the real wrist; use the MEASURED arm lengths above. Nico, Pip, Teo, Ama have short sleeves ending at about 72 percent of the upper arm.
- Squat, palms on ground, ground sit: Pip's pinafore skirt and Ama's tunic are weighted to the thighs (hem rides the thighs; knees show below the hem, nothing pokes through in the stills). Nico's shirt hem and Teo's shorts follow the hips and thighs. Do not squat Bea or Granny (both seated all film; Granny's calf-length skirt is weighted half to the legs).
- Bea: long wide trousers, so a seat on the bench is fine; keep thighs about 80 degrees.
- Pip and Teo have bare legs and (Pip) a bare foot in sandals: the foot is one skin blob, toes not drawn.
- Nico and Teo: no hat. Heights unchanged; Nico's top (hair) is lower than ep 57 (no bobble hat).
- Pets: `pup.glb`, `kitten.glb` copies, unchanged.
