# Episode 43 final 4K report (7 Dec 2026)

User words (approval and 4K request): "looks good to me, still i trust you so you run the video by yourself and apply any fixes required and directly proceed with 4k including intro and outro"

Final: storage/media/exports/episode-43/final/ring-your-little-bells-v4-4k-final.mp4 (3840x2160, 30 fps, 149.68 s = intro 5 s + song 139.68 s + end card 5 s), .srt, thumbnails 1920x1080 and 1280x720. Direction fingerprint f4b0b8246ace3629f137 (preview v3). Claude Sonnet 5.5 main session, no helpers, Meshy 0.

## Fixed after preview v2
- Hands inside heads (11.3-15.8 s): the hand-away-from-face guard overwrote the target before computing the push direction, so it snapped the hand to the head centre. Fixed in Bells6; lid now lifts away from the face. From 5 events of 13-15 cm to 3 grazes of 1.6-2.4 cm.
- Lamp posts and arch post out of the way in shots 15, 19, 28; shot 31 no longer cuts the front child.

## Singer map (vocal responsibility)
Girl sings the verses and the "Hear our little bells" and "Come and ring" lines alone. All three sing "Ding-a-ling" and "Ding-a-dong" in choruses 2 to 6. Leo and Boy listen on the solo lines. Toymaker, Mommy and Baby never sing.

## Checks
- check-all: clearance and motion nothing to report; quality: shot 44 same framing as shot 43 (kept: the star lights up in the same view).
- check-hand-body: 0. check-hand-head: 3 grazes (above).
- Final file: no black stretch detected; audio mean -17.9 dB, peak -2.9 dB; intro, title, greeting, watermarks, end card seen in frames.

## Creative self-review
Done on frames only, which is a muted viewing: the story reads (shop, gifts, street, bridge, tree, star, goodbye), each child has own moves, choruses change place and framing. The final was NOT watched in real time and NOT listened to, so lip timing, motion smoothness (robins, scarves, dances) and sound sync are unconfirmed by me. Preview v3 was not shown to the user before the 4K render, as the user asked to proceed directly.

## Known limits
- Shots 3-6: at the gift table the children are partly behind boxes or the Toymaker at moments.
- Shirt stretch judged by eye only.

## Final v2 (7 Dec 2026): Toymaker performance only
- File: storage/media/exports/episode-43/final-v2/ring-your-little-bells-v4-4k-final-v2.mp4 (3840x2160, 30 fps, 149.68 s, with intro and end card), .srt, thumbnails (same as v1). v1 in final/ untouched.
- Register: FEEDBACK-V3.md, all 5 items done. Built from direction-v3.mjs; preview storage/media/previews/episode-43/preview-v4.mp4.
- Release gate 9/9 PASS. check-all: clearance and motion clean; quality note shot 44 framing (intentional, as v1). Hand-body 0 samples; hand-head the same 3 child grazes as v1 (1.6-2.4 cm). Audio -17.9 dB mean, -2.9 dB peak, no black stretches.
- Measured (v1 -> v2): peak hand speed 9.1 -> 3.8 m/s, peak head turn 1225 -> 255 deg/s, palms within 4.3 cm of each carried box.
- Creative self-review (muted, from still frames): the hand-over reads as giving; his face and the children are visible; goodbye wave reads in both places. Limits: not watched in real time or listened to; children partly overlap each other at moments in shots 4-5; from the high angle his hat hides his face during the third bow.
- Model: Claude Sonnet 5.5 (main session); no helpers.

## White-light version, preview v5 (7 Dec 2026)
Request: "make the entire video white light, now its dull or bit orangish" (reference ep 5 4K v2). Status: done in preview, awaiting review.
- Changed: lights and grade, shop lamps, snow tint, skies, sun, reflections, window glow, shop walls, ceiling and floor. No change to acting, cameras, timing or sound.
- Red/blue on 15 stills: 1.35-3.04 -> 0.84-1.29. No clipped pixels in those stills.
- Delivered final v1 and v2 files untouched; the v3 direction renders the same picture on the new build.
- Not done: motion/clearance checks not re-run (no movement changed); not watched in real time with sound; thumbnails not remade (with the 4K).
- Preview: storage/media/previews/episode-43/preview-v5.mp4

## Final v3 (7 Dec 2026): white light
- File: storage/media/exports/episode-43/final-v3/ring-your-little-bells-v4-4k-final-v3.mp4 (3840x2160, 30 fps, 149.68 s), .srt, thumbnails, PUBLISHING.txt. Built from direction-v4.mjs; preview-v5 approved.
- Release gate 9/9 PASS. check-all: clearance and motion clean; quality note shot 44 framing (as before). Audio -17.9 dB mean, -2.9 dB peak, no black stretches.
- Red/blue at 7 song times: v2 1.23-2.32 -> v3 0.78-1.11 (matches preview-v5).
- Not done: not watched in real time with sound; hand checks not re-run (movement unchanged from v2).
