# Little by Little, Version 4 (episode 28): hands, claps, contact (29 November 2026). Awaiting user review.
Video: storage/media/exports/episode-28/final/ (4K, 30 fps, 152.6 s = 5 s intro + 147.6 s song; captions .srt shifted 5 s; thumbnails/).

## Root cause and difference from earlier productions
Projects 6-24 (Perform.js) kept each model's own relaxed hand pose: wrist roll under 26 deg, forearm under 43 deg (episodes 17, 24).
This rhyme's engine (Glow.js) rolled each hand toward a "palm faces" wish from an assumed thumb-up neutral and left half on the wrist:
wrist roll up to 90 deg; the girl over limit about 85% of the time. A first fix that moved all roll to the forearm gave up to 180 deg and was rejected.

## Corrections (Glow.js, GlowStory.js; Version 3 engine frozen in glow3/)
Hand starts from the bind pose; forearm turn limited (35 free, 75 hold/touch, 89 clap); wrist never rolls, bends 34 (49 clap); new clap hand and elbow angles; softer, separate baby clap.

## Test results
| Test | Result |
|---|---|
| Wrist/forearm, whole film, 5 characters, both hands (tools/checks/anatomy.js) | 0% over limit |
| Clap palms facing (0 = perfect) | daddy 17, mommy 15-17, girl 7, boy 4-7 deg; baby 36-45 deg (partly) |
| Palm gap at clap | 2.2-3.9 cm (palm thickness) |
| Decoration pick-up/hang | within 7.4 cm |
| Star and baby support | hands on baby (0 cm); baby hands 6-17 cm from star centre (its edge) |
| Clearance / motion checks | nothing to report / 0 shots; quality: one repeated framing (shot 48) |
| Final file | decodes fully; audio -16.5 LUFS in the song part |

## Open, not claimed fixed
- Baby's clap: palms less aligned than the others.
- Daddy's hand under the baby on the sofa (about 120 s) still looks odd in a close view.
- Checked on frames and measurements, not watched in full motion. Walking, waving and pointing had no separate test clips (covered by the whole-film angle check).
- From Version 3, unchanged: red-ball shot opens on the tree alone; quick girl head turn; flagged foot sliding.
- Daddy cardigan stretch on the lift (about 102 s) unchanged (17.6 cm in the cloth measure).
Evidence: v4-before-after/ (left V3, right V4). No Meshy calls.
