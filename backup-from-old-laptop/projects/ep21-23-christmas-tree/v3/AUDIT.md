# Christmas rhyme version 3: audit and root causes (28 November 2026)

Brief: the user's "Version 3 Quality Improvement Instructions" (target 9/10, 17 sections) and `Downloads/Bunny_Meadow_Character_Assessment.pdf`.
Versions 1 (episode 21) and 2 (episode 22) stay untouched.

## Measured
| | Mommy (card 93) | Leo (card 94) | Kitten (95) |
|---|---|---|---|
| Triangles | 31,271 | 31,228 | 31,095 |
| Textures | one 2048 colour map | same | same |
| Normal / roughness maps | none (flat roughness 0.8) | none | none |
| Blend shapes | none | none | none |
| Face, brow, jaw, eyelid bones | none (head only) | none | none (and no ear or tail names) |
| Named finger bones | 0 | 30 | – |
| Head share of the texture | 33% (about 960 px square, incl. hair, hat) | 64% (about 1300 px) | – |

Machine: Intel Iris Xe graphics, 8 GB RAM, no Blender. Renderer: three.js (raster), MSAA 4×, one 2048 shadow map, JPEG 0.92 frames, x264.

## Root causes
| Deficiency | Cause | Where |
|---|---|---|
| Grainy faces | Asked for: the card prompt requested "needle-felted wool, fuzzy fibres"; the grain is painted into the colour map. Not render noise | generation prompt |
| Doll look | "needle-felted doll" prompt; proportions fixed in the mesh | generation prompt, mesh |
| Weak expressions, no eyebrows | Eyes and mouth are painted into one texture; no shapes or bones to move. The engine only paints over them | asset pipeline, face rig |
| Flat materials | Colour map only: no skin, hair, cloth or eye materials | asset pipeline, shader setup |
| Kitten cannot twitch ears, tail, whiskers | Skeleton not recognised; loads as a still model | rig recognition |
| Stage-like room | Built from plain shapes in `Xmas.js` | scene construction |
| Limited lighting | No global illumination or area light; contact shadows are blobs | renderer |
| Head cropped near 0:20; shoe under train | Shot Doctor warnings are advice only; no head-in-frame or prop-penetration gate | quality checks |

## Routes for the human characters
| Route | Cost | Gives | Does not give |
|---|---|---|---|
| A. Built in code (recommended first test) | free | Smooth skin, real eyes, lids, brows, mouth shapes, defined curls, chosen proportions, reusable | Sculpted richness of a hand-made model; still needs skeleton work to use the move library |
| B. New Meshy models | about 3 per preview image, about 35 per rigged model (measured on version 1) | Richer sculpt and textures | No blend shapes, brows or separate eyes: expressions stay limited |
| C. Artist or Blender model with blend shapes | artist fee or Blender work on a stronger PC | Best result | Not possible on this setup today |

## Limits that must be stated
- Global illumination, subsurface scattering of film quality and fur grooms are not available in this renderer on this machine; they can only be approximated.
- A 9/10 result is a goal, not a promise.
- The PDF calls the adult figure an "older girl"; the version 3 preview follows that.
