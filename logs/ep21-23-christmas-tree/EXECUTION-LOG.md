# What's Beneath the Christmas Tree? — execution log (app project 10, episode 21)

## Meshy (approved up to 200 credits)
| Step | Calls | Credits |
|---|---:|---:|
| Preview images: Mommy, Leo, Kitten, Tree (needle-felt style) | 4 | 12 |
| 3D from preview: Mommy and Leo with two-legged rig + walk/run; Kitten with four-legged rig | 3 | 105 |
| 3D from preview: Tree | 1 | 30 |
| **Total** | **8** | **147** (no retries) |

## Done (28–29 Nov 2026)
- Cards 89–92 approved and saved to My World. Lyrics version 32 (as sung, couplets twice) and line timing approved to drive the video. NOT final approval.
- Song `Sway to the Left.mp3` (user, made with Suno, 117.56 s): 24/24 lines matched, ~129 bpm detected (felt pulse half).
- Engine, all opt-in: `Xmas.js` (felt room, snow window, fire, gifts, bell, ride-on train, basket, tree lights), `Perform.js` (hand targets, lean on the word, carrying boxes/bell, painted-over sleeping eyes for a still animal).
- Direction: `direction.mjs`, 29 shots.
- Checks: overlap check on all shots; three contact-sheet rounds; motion frames; face and contact close-ups.
- Remaining reported contacts: walking foot 2–3 cm into the rug (3 shots); Leo's stroking hand touching the kitten (intended).

## Delivery (28 Nov 2026) — Awaiting User Review (not approved, not published)
- `storage/media/exports/episode-21/final/Whats-Beneath-the-Christmas-Tree-4K.mp4` (+ captions.srt): 3840×2160, 30 fps, 117.57 s, 3,527 frames, 302 MB, −16.0 LUFS, decodes without errors. Render 1,534 s.
- Reviewed from sampled frames and face crops; sound and real-time motion not heard or watched.
- Known limits: kitten is a still model (sways, closes its eyes); in "Sleepy kitten" Leo's hand stays just short of the fur; walking foot dips 2–3 cm into the rug in 3 shots; Mommy has few finger bones.
- Licensing evidence for this project is still missing (Suno plan proof, Meshy terms): the app warns.

## Version 2 (app project 11, episode 22), from the user's review; 0 Meshy calls
- 34 shots in `direction-v2.mjs`; episode 21 and its 4K file untouched.
- Checks before render: quality.mjs (character at 0.07 s, no crossfades), clearance (only the two intended stroking contacts, no foot dips), expression and kitten close-ups.
- Delivered 28 Nov 22:54, **Awaiting User Review** (not approved, not published): `storage/media/exports/episode-22/final/Whats-Beneath-the-Christmas-Tree-v2-4K.mp4` (+ captions.srt, copied from episode 21: same song and lines). 3840×2160, 30 fps, 117.57 s, 3,527 frames, 284 MB, −16.0 LUFS, decodes without errors; render 2,617 s.
- Reviewed from sampled frames only; sound and motion not heard or watched.
- Found in review, not fixed: a red shoe pokes out under the toy train between the wheels (~69 s, side view; check all ride shots).
- Shot Doctor notes: tree/characters cut off or out of frame in several shots, repeated "full" framing, shot 34 long still camera.
## 30 November: rework version 4 (episode 30)
version4.mjs; segmented render 7,293 s (low memory); delivered. See projects/ep21-23-christmas-tree/REWORK-REVIEW.md.

## Version 5 (episode 39), 1 Dec 2026 (build session, Sonnet)
1. Read plan v5/DIRECTION-PLAN.md (Opus creative director, 1 Dec). No re-planning. Episode 39 = copy of episode 30; cards 175 Mira, 176 Leo, 177 kitten, 178 felt tree (not used: replaced by the code-built fir).
2. New engine files (all opt-in by item or actor id, nothing existing changes for ids already in use): Xmas5.js (xroom5, fir5, treelights5, gift5, bell5, train5, basket5), Tree5Fir.js (frozen copy of the Bells V3 bough fir, no snow), Tree5Pet.js (Kitten5: sit/curl, look, tail flick, ear twitch, head lift, yawn, purr, sleep, hand contact), Xmas5Perform.js (word-timed mouths, kitten layer), xmas5-data.json (measured word times). Toon.js: new ids mira5 and leo5 (jaw drop, 20% wider child mouth); Perform.js: optional third value in shake [from, to, k] (harder shake); SceneEngine.js: 4 small hooks (import, buildXmas5, post5, word mouth line).
3. v5/direction.mjs written (37 shots to the song's word times, singer map on cards 175 and 176 via usages). Contact sheets looked at; asset gate: tree and room judged by close-up sheets (code-built, Meshy 0).
4. Measurements: v5/check-v5.js (faces, framing, camera clearance, hiding sightline, head speed), v5/check-events.js (lean, clap, bell, star, shake, lid, carry, chug, stroke, back, shoulder).
5. 2 Dec: the user ruled V5 a COMPLETE NEW WORK; the polish film (preview-v1) is superseded (v5/direction.mjs, kept untouched). New plan "The Lantern Tree" (Opus, v5/DIRECTION-PLAN.md, 43 shots).
6. New engine (opt-in): Den.js (denhouse, denfir, denquilt, denlights, dennest, dengift/denbell/dentrain via Xmas5), Tree5Fir.js `dome` (lowest tiers bulge up then sweep to the floor) and `gap`, Toon ids mira_den / leo_den (no hats), SceneEngine hooks (buildDen, word-mouth condition). v5/direction-lantern.mjs (43 shots), v5/check-den.js.
7. Dome measured from the built tips (check-den.js): underside tips at r 2.0 = 1.48 m, r 2.5 = 0.0 m, r 1.5 = 3.9 m (the planned 0.97 m at r 2.0 was not reached; cameras and children stay at r <= 2.3). Contact sheets looked at 4 times; cameras clamped inside the den, tree scaled R 3.4.
8. Preview: storage/media/previews/episode-39/preview-v3.mp4 (final); v2 and v1 earlier. Meshy 0. Episode 30 frame proof (3 frames identical) was done on the polish engine before Den.js; not repeated for Den.js or for episode 23.
9. Opus stills review fix round done: clipping plane for needles, riders seated, act 3 restaged, lantern glow and act grades, preview-v4. Open faults in V5-REPORT.md. Gates, check-all and ep23 proof not run.

## 7 Dec 2026: episode 39 preview rebuilt (user request; the 3 Dec 4K file was not found on this PC)
- Delivered `storage/media/previews/episode-39/preview-v1.mp4` (640x360, 24 fps, 117.58 s, 37 shots). It is the 3 Dec final's saved shot data on today's engine; earlier previews v1-v6 are not on disk, so numbering restarted.
- Built in an isolated copy: database from `storage/studio.branch-full.sqlite` (ep 39 shots identical in `storage-ep41` and the old-laptop snapshot), media from `media-full-original` plus `storage/media`, own port and client build. Live database not changed. No shot or engine edits. No 4K, no paid calls.
- check-all, nothing fixed: quality 5 (repeated framing 8, 18, 31, 32; short shot 29), clearance 5 cm hand contacts (28, 32, 33), motion 8 shots (foot slides on the train ride 20-23 and 28, head turns up to 276 deg/s, copy motion 4).
- Not verified: frame-for-frame match with the 3 Dec 4K; full watch with sound. Warm light is as originally made (predates the near-white rule).

## 7 Dec 2026: preview v2 from the user's feedback on v1 (Sonnet only; no helpers, no paid calls, no 4K)
- Register: 1 mouth (new ids mira9/leo9, singer faces lens) 2 continuity (three standing places, two shown walks) 3 cat (alive9) 4 tree (felt tree of v1-v4, card 178) 5 warm-white light 6 full review including train.
- Direction: v7/make-direction.cjs builds v7/direction.mjs from v6. Engine (all opt-in): Toon.js, SceneEngine.js (one line), Tree5Pet.js, Xmas5.js, Xmas.js, patch-v7-engine.cjs.
- Delivered storage/media/previews/episode-39/preview-v2.mp4 (117.58 s). Built in a temporary copy of storage (port 5190); the live database does not hold episode 39.
- Checks (draft 7; final differs only in shot 1 gaze): clearance clean; quality 1 (shot 29 short, 1.06 s); motion 3 (Leo "foot slide" 7/52/43 cm while seated in the moving train); camera: Leo's head hidden 20.87-21.04 s; lip sync median 0.60, 4 of 34 lines under 0.5 (Mommy lines 1, 9, 21, 23); light R/B median 1.24. Hand-world list: Leo's arms cross the bell and box he holds (not re-judged).
- Not verified: full watch with sound; the stroking hand may still show a very small gap; no older episode re-rendered after the engine edits (all gated by new flags or ids).

## 8 Dec 2026: ep 39 4K final
User asked for 4K with updated intro and outro cards. Approval 26796f21c7d8852e357b; 2 browsers, 320 s; release gate 9/9. Report: projects/ep21-23-christmas-tree/v7/FINAL-REPORT.md. Not published, not committed.

## 11 Dec 2026: Stage 6, five Shorts previews (episode 39)
11 Dec 2026: ep 39 What's Beneath the Christmas Tree: 5 YouTube Shorts PREVIEWS (540x960) built and checked: `storage/media/shorts/whats-beneath-the-christmas-tree/ep39-preview/`; METADATA, PUBLISHING-PLAN, QA-v1 in `projects/shorts-bunny-meadow/whats-beneath-the-christmas-tree/`. Builder `build-ep39.mjs` + `director-ep39.page.js`, private storage copy `storage-ep39` (:5199). Waiting for the user's approval; 1080x1920 / 4K not started. Not published, not committed.
The project moved to the OneDrive Desktop folder during the build (OneDrive backup). Model: Sonnet 5.5 (main session), no helpers.

11 Dec 2026: ep 39 What's Beneath the Christmas Tree: 5 Shorts FINAL vertical 4K 2160x3840 (user: "proceed with 4k"), upload folders in `storage/media/shorts/Whats Beneath the Christmas Tree/`. Not published, not committed. `shorts-vertical.mjs` gained an opt-in `--approved-4k`.
