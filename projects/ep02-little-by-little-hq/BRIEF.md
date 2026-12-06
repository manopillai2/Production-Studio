# Brief: "Little by Little, Watch It Glow!" Version 7, Studio Quality (episode 2) — 5 Dec 2026

## What the user asked (own words, 5 Dec 2026)
"create a new version of episode 1, use this machine hardware as its higher end.. i want to see how much this can be improved.. use all the learnings and recreate this from the beginning like new project"

## Interpretation (decided by the build session; tell us if the director sees a better reading)
- A complete NEW film (direction mode: COMPLETE NEW WORK) for the same song and the same approved characters. Not a re-skin of V5 "The Lantern House" (episode 1) or V6 (glasshouse). Show how far the studio can go on better hardware.
- Two kinds of improvement are wanted: (1) CREATIVE: richer story, set, staging, camera, performance; (2) TECHNICAL: a high-quality render tier that is only possible on this machine (RTX 5060 Ti 16 GB, 21+ GB RAM). The tier is opt-in per episode (`look.hq`), so delivered videos render exactly as before.
- The user will review a LOW-QUALITY PREVIEW first (preview gate: max 960x540). Quality-tier proof goes into 4K stills/contact sheets next to V5 (stills are not a final render). 4K only after the user approves.

## Fixed (do not change)
- Song: the user's untouched mp3 (asset 318, 'Twinkle_1_.mp3'), lyric timing in `episodes.timing` (43 lines, first sung line at 12.16 s, last line ends 141.4 s, video 147.6 s). Singer map: see `projects/ep25-27-little-by-little/v5/DIRECTION-PLAN.md` (girl, boy, Mommy, baby, Daddy silent on solos; the user named the daughter for L4 "Baby peeks from the cradle bed" and L29 "Come, little baby, up we go!").
- Cast, approved identities and models (NO Meshy generation; paid generation is not approved): Glow Daddy, Glow Mommy, Glow Girl (3 y), Glow Boy (2.5 y), Glow Baby (1 y), Christmas Kitten. Their rigs, walk/run clips and face-shape strengths are in the engine (`Glow5*.js`, `Glow6*.js`, `glow5-data.json`).
- Story arc from the lyric: decorate the tree together, lights on, the tree looks lovely but the star is missing, Daddy lifts the baby who sets the golden star on top, family sits together. Channel package (intro, brand lettering "Little by Little, Watch It Glow!" / "Merry Christmas!", watermarks, end card) is added at 4K only.

## Free to reinvent
Place, time of day, set, camera language, shot list, props, light story, chorus choreography purposes, the kitten's role, how the star is found and set. Nothing from V5/V6 is protected except the song and identities. Look at the old frames only to move away from them: `projects/ep25-27-little-by-little/v5/review/`, `previews.jpg`, and the V5 and V6 plans.

## What the render tier can add (build session will deliver these; plan for them)
Real PBR environment reflections (glass, metal, wicker, ornaments), ambient occlusion, 4096+ shadow maps with soft penumbra and contact shadows, 8x MSAA + supersampling, volumetric light shafts, dense instanced snow/dust/sparkle particles, higher-detail geometry (needles, weave, bulbs), 16x anisotropic textures, subtle depth of field. NOT possible: cloth/fur/hair simulation, global illumination baking, new character models, finger bones on the Meshy rigs, jaw bones.

## Lessons the plan must respect (all in docs/learnings; the handoff copies "Always true")
Kids first: one action per shot timed to the lyric word, few props, named object fully in frame; nothing passes through anything; hiding and head overlaps are measured; singers face the camera on their lines; every contact (hands on ornaments, lift, star hand-over) has a measurable gate; no loops on deterministic randoms; furniture must not hide children; camera obstruction check; cameras inside CLOSED rooms for interior shots; no code after `//` on a line; a first contact sheet of every shot before detailed checks; adding an item shifts equipment indexes; ONE v1 preview, no fix loops.

## Output wanted from the director
A buildable PLAN (like `v5/DIRECTION-PLAN.md`): concept and why it beats V5/V6, story map with times, singer map, per-character arcs, set map with dimensions, ALL shots (time, camera, one action, props, lyric word cue), chorus choreography and purposes, contact gates with numbers, light and material story, asset list (code-built only), the render-tier features each shot needs, risks, and a prioritised "what to cut first if time runs short". Name the learnings applied.
