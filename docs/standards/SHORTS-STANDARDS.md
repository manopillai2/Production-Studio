# Stage 6 - YouTube Shorts production standards (user, 10 Dec 2026; permanent, applies to every project)

Stage 6 turns a finished full-length film into 3-5 Shorts. These rules apply automatically to every future project; the user must not have to repeat them.
Workflow: `.claude/skills/make-shorts/SKILL.md`. Workspace and tools: `projects/shorts-bunny-meadow/` and `tools/render/shorts-vertical.mjs`.
Rule order of the studio still holds: low-quality PREVIEW first (the v-numbered preview), the user reviews, the final high-quality render only after the user approves it (the 4K/final gate rules in CLAUDE.md 0/0a/3). Originals of every earlier version are kept.

## 1. Content selection
- 3-5 unique Shorts per film (fewer if the film has less good material). Quality over quantity.
- Pick: the catchiest chorus, the most-known lyrics, funny moments, cute character reactions, story beats. Each Short is a different experience (e.g. classic opening verse / chorus anthem / funny incident / energy / cosy finale).
- Do not repeat the same lines or the same shots in two Shorts.
- Length follows the interesting portion (user, 22 Dec 2026, overrides the old 15-30 s): as long as the best moment needs, whole verses and whole actions, never cut a build, a countdown or a reaction short; Shorts need not match in length. Practical limit 60 s. Start on a phrase boundary; an instrumental lead-in is fine when it shows the action.

## 2. Video quality and framing
- Native 9:16, minimum 1080x1920 for final. Previews are 540x960 (preview size cap in `shorts-vertical.mjs`).
- **Re-render the scene with a vertical camera** (`tools/render/shorts-vertical.mjs`: same engine, scene and audio, portrait canvas) instead of cropping the 16:9 film. Crop-and-blur is the fallback only for material the engine cannot re-render.
- Never: blurred backgrounds, black bars, dead space, stretched characters.
- Every important character and action is fully visible (set by the vertical framing probe; a face or body cut by the screen edge is a defect).
- Same colourful 3D standard as the films (white light, unique cast, no interpenetration).
- YouTube UI safe zones on a 1080x1920 canvas: keep text and logo out of the top ~180 px and the bottom ~390 px, and out of the right-hand button column (x > ~940) between y 900 and 1500.

## 3. Opening hook and retention
- The first 1-2 s decide everything. Frame 1 already shows a clear character action, the lyric caption and the music already playing.
- No black frames, no fade-in, no logo intro, no title card, no leading silence. Audio starts about 0.08 s before the first sung word with a 20 ms de-click only.
- Do not start on a dissolve: check that frame 0 is a clean frame (a cut that starts inside an engine dissolve shows a ghost double image).
- Do not start on a wide, empty or far-away shot. Start on a face, an action or the sleigh close.
- No dead scenes: avoid scenic cut-aways with no character longer than ~1.5 s (trim the cut or choose another range).
- Pace: natural cuts of the film; no extra fast transitions, no unnatural movement.

## 4. Seamless loop
- Cut at phrase boundaries on the beat: end just before the next sung phrase, start just before the first sung word, so the restart stays in rhythm.
- No fade-out, no black end, no abrupt audio cut: only a 40 ms de-click at the end.
- Visual loop: the last ~0.28 s dissolves into the opening frame, so the restart is a continuation, not a jump.
- Prefer ranges whose last line leads naturally into the first (a verse that returns to its first line, a repeated chorus).

## 5. Channel promotion and subscriber growth (Made for Kids safe)
- NO subscription outro and no end card. The Short ends where the entertainment ends.
- Small consistent Bunny Meadow logo (top-left, below the top UI band, about 250 px wide at 1080), never covering action.
- A series badge under the logo ("Jingle Bells 2/5") so a viewer who likes one goes looking for the others.
- One subtle in-scene teaser in the last 2.6 s: Pip the bunny slides in from the right edge with a small bubble ("Sing with Pip! More songs on Bunny Meadow"). It does not tell children to click or subscribe; the viewer-facing ask lives in the description and in the channel's own pages.
- Better and future options (opt-in per shot, engine change rules apply): a Bunny Meadow sign, Pip in the background of a shot, a gift tag with the logo in the scene, Pip reacting in the finale.
- Consistent colours, fonts (Fredoka), mascot and look in every Short. Never excessive, repeated or manipulative promotion.
- Made for Kids rules: no comments, no personalised ads, no calls for children to leave the platform, no asking children for photos or videos, no misleading claims.

## 6. Lyrics and audio
- Child-friendly sing-along lyrics: Fredoka Bold, white with a navy outline, large (about 78 px at 1080), the sung words turn yellow word by word (karaoke).
- Lyric times come from the film's SRT; word times inside a line are an estimate (syllable weights). Verify every line against the vocal.
- Captions sit above the bottom UI band (bottom edge about y 1470 at 1080x1920), centred, maximum two lines.
- Loudness -14 LUFS integrated (accept -13 to -15), true peak under -1.5 dB, clear vocals, no distortion, nothing sudden.

## 7. SEO and discoverability
- For every Short write its own title, description, hashtags (3 visible, relevant) and tags (relevant only), saved in `projects/shorts-bunny-meadow/<film>/METADATA.md`.
- Use the recognisable song name and the lyric hook naturally, e.g. "Jingle Bells Chorus Sing-Along | Kids Christmas Song". Research with real search suggestions where possible and record what was used. No keyword stuffing, no misleading titles, no irrelevant hashtags.
- Choose the cover frame: a character face or action with the lyric caption, readable at small size.
- Copyright check before publishing: the composition (public domain or not), the recording/arrangement (our own?), any third-party sound, fonts and images. Set the video as Made for Kids.

## 8. Quality assurance (local technical checks before the user sees a Short)
Check and record in `QA-vN.md`: opening hook (frame 0 and 0-2 s); vertical framing and resolution; character movement and expressions; no clipping, interpenetration or artefacts; lip-sync and lyric sync; audio level and tail; loop (last frame to first frame, audio on the beat); logo and branding consistent; no intro, no promotional outro. Use local numbers only (`ffprobe`, `ebur128`, frame difference); items that need eyes are left to the user unless they ask for a review (CLAUDE.md rule 0c). State honestly what was not checked.

## 9. Publishing and continuous improvement
- Rank the Shorts by expected appeal and recommend the order (`PUBLISHING-PLAN.md`). Seasonal Shorts are scheduled to their date.
- Start with one Short per day, same time each day, all in one playlist.
- Track per Short: engaged views, viewed vs swiped away, average view duration and percentage, the retention curve, repeat views (views per viewer), subscribers gained. Review at 48 h and 7 d.
- Feed real numbers back: record what worked in `docs/learnings/shorts.md` and change the next production. Starting targets (to be replaced by our own data): swiped-away under about 40 %, average viewed over about 90 % (a loop above 100 % is good), subscribers gained rising with the series.
- Analytics API connection is a separate, later job (the user postponed it).

## 10. Additional rules the studio added
- A Short is a taste of the whole film: link the full film in the description.
- Same posting time every day; same playlist; same series badge.
- Show the cover/frame 0 on a phone-size preview before delivery (small text must stay readable).
- The first caption word is highlighted on frame 1 so the sing-along starts instantly.
- Keep all rendering low-memory: one browser, 540x960, frames at 30 fps; the studio server runs while rendering, and the client dev server (`npm run dev --prefix client`, port 5173) is used because the production bundle can fail on an import-order error.

## 10. Camera motion and framing rules (user, 10 Dec 2026; permanent for every Short)
1. **Per-shot focus:** each shot features one character or a small group, all fully visible; hide characters that would be half cut (a slight cut at the extreme left/right edge is fine). Do not pin characters to the centre: the camera FOLLOWS them as they move, with a gentle lag, so movement stays natural.
2. **Smooth camera, no judder:** any sampled camera plan (centre, distance, direction, fov) must be interpolated between samples every rendered frame. Never apply the nearest sample.
3. **Mandatory motion QA before showing a Short:** run a frame-difference check on the finished MP4 (consecutive gray frames at 135x240; compare the mean of every third frame against the others; the phases must be balanced and the median change low, about 6 for the Jingle Bells Shorts). A time strip is viewed only when the user asks (CLAUDE.md rule 0c).
4. **Foreground props** (garlands, lamp posts, candy canes) that cover a face are fixed with a per-shot camera angle override; no empty shots (a seat or snow only); a moon/silhouette ending is allowed.
5. **Process:** finalize ONE Short with the user first, then apply the same method to the others (the user's way of working for Shorts).
6. **Files:** upload-quality 1080x1920 in `v3-final` style folders; make a smaller share copy (about 7.5 Mbps) when a file is over 30 MB; keep superseded versions.

## 11. Upload package per Short (user, 10 Dec 2026; permanent for every Shorts project)
Build one folder per Short: `storage/media/shorts/final/<Rhyme name>/Short N - <name>/` (user, 16 Dec 2026: previews live in `storage/media/shorts/preview/<Rhyme name>/...`, finals in `.../final/...`; a Short's folder moves from preview/ to final/ when its final render is made; the dashboard reads both) containing (a) the latest version video (`<Rhyme> - Short N - <name> - vX.mp4`), (b) the thumbnail (`... - thumbnail.jpg`, vertical 1080x1920, B5c sticker style from `node tools/render/shorts-thumbnail.mjs --in <RAW engine frame, no captions> --out cover.jpg --title "Line one|Line two" --sub "<Rhyme name>"`; pick a frame with a clear, expressive face or the story moment, check it at small size) and (c) a notepad `... - upload details.txt` (Windows line endings) with: publish order and day, Made-for-Kids = Yes, playlist, attractive title (under 100 characters, about 60 is best), detailed description (hook line, lyrics, link line, channel line, hashtags), tags (under 500 characters in total) and the pre-publish checklist. Describe only what is truly in the video (Pip is the end teaser, not a sleigh rider). Files over 30 MB cannot be sent in chat: make a share copy (about 7.5 Mbps) and say which is which. Earlier versions stay in a `...-superseded` folder.
