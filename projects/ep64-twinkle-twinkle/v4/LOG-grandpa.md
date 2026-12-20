# LOG grandpa64 (19 Dec 2026)
- Built grandpa64 with the Granny pipeline (new files only): chars/specs/grandpa64.json, build_grandpa64.py, outfit_grandpa64.py, upgrade_grandpa64.py, run-grandpa64.sh, CAST-GRANDPA.md, measure64-grandpa.json.
- Outputs: storage/media/episode-64-cast/grandpa64.glb (26 bones) and v3/grandpa64.glb (71 bones). No existing file touched or overwritten.
- validate_rig.mjs: PASS on both (v3 with --ref the plain file: core bind identical, 40 morphs, weights sum 1). Bone list vs v3/granny64.glb: no difference (names, parents, order).
- Stills (grandpa64-*.png in chars/stills): viewed once. Fixed once: moustache too thin and low (thicker, higher), bow tie too small (enlarged), side hair hid the ears (hairline raised), felt noise on sleeves removed. Re-validated: PASS.
- Not run (gates removed): clipping, motion QA, v1 validation. No video rendered.
