# Shorts (YouTube Shorts production, Stage 6)

Rules: `docs/standards/SHORTS-STANDARDS.md`. Workflow: `.claude/skills/make-shorts/SKILL.md`.

## Jingle Bells v1 -> v2 (10 Dec 2026, user feedback on the first five)
- **Crop-and-blur was the weak point.** The v1 Shorts cropped the 16:9 4K film over a blurred backdrop, with a 2.8 s subscribe outro and fades. The user wanted native vertical, no blur, no outro, no fades, a loop and better promotion. The engine already renders a true portrait canvas: `E.setSize(540, 960)` + `renderAt(t)` frames the shot for the new aspect without any engine change (rule 4 respected). 754 frames at 540x960 take about 18 s.
- **The film's intro offset must be applied.** Film time = scene time + 5.0 s for ep 49 (the intro). The SRT is in film time; the engine and the mp3 use scene time.
- **Frame 0 can be inside an engine dissolve.** A range that began on a shot boundary with a dissolve opened with a ghost double image (and the loop dissolve then blended into the ghost). Check frame 0 on a contact sheet; move the start to a clean shot.
- **Open on a face or an action, not a landscape.** A far field with a tiny sleigh in the first 2 s is a weak hook; the range was moved to start on Santa mounting the sleigh. Measure: contact sheet at 0.03 s, 1.5 s and 3.5 s.
- **Scenic cut-aways with no character exist in the film** (duck pond, wide night shot): about 2-3 s each in the chorus Short and the finale. Flagged as a known gap; fix by choosing another range or an opt-in shot edit.
- **Karaoke captions:** one Edge screenshot per lyric line holds all word states as 300 px rows; ffmpeg crops each row and overlays it for the word's time window (word times by syllable weight, line times from the SRT). `drawtext` crashes without a fontfile, so captions are PNG overlays.
- **Loop:** audio cut at phrase boundaries, a 20 ms in / 40 ms out de-click only, and the last 0.28 s dissolves into the first frame (a looped still with `fade=alpha=1`). The audio restart relies on the phrase being on the beat; it is not crossfaded.
- **Promotion without an outro:** logo + series badge (always), Pip teaser sliding in from the right in the last 2.6 s (top right, clear of the Shorts buttons). Engine-native integration (sign, Pip in a scene) needs an opt-in engine change.
- **Tooling:** the production client bundle crashed on load (`Cannot access 'ay' before initialization`, an import cycle in the uncommitted engine tree); the Vite dev server on port 5173 works with `STUDIO_URL=http://localhost:5173`. The studio API on 5175 was stopped by a memory warning twice; if the page shows no engine, check `curl localhost:5175/api/episodes`. The build retries a render up to 4 times.
- **Loudness:** `loudnorm=I=-14` on the cut audio gave -13.3 to -14.0 LUFS on all five.
- **Research (10 Dec 2026):** YouTube's made-for-kids Shorts guidance and kids-channel SEO notes; the composition Jingle Bells (1857) is public domain but a recording/arrangement can be protected, so the audio's origin must be confirmed. No reliable public data was found on hashtags or loop retention for kids' Shorts: our own analytics must decide.

## Jingle Bells v3: per-shot vertical director (10 Dec 2026, user feedback on v2)
- **Feedback:** drop the "n/5" badge (logo only); in every shot focus on a specific character or group, remove characters that are half cut (e.g. Santa), centre the focus, all shown characters fully visible (a slight cut at the extreme edge is fine); upload-ready at the highest quality.
- **Why portrait framing cuts people:** the engine's authored 16:9 cameras are good, but in 9:16 a seated group spans the narrow width, so the auto frame shows the whole sleigh. Fix = choose WHO stays in each shot, hide the others (`actor.obj.visible = false` for the shot), and fit the camera to the kept characters' boxes (`tools/render/shorts-director.page.js`, no engine file changed).
- **Seated characters are framed from the waist up** (the sleigh wall hides the legs): excluding leg bones from the box lets the camera come about twice as close. First automatic pass without this gave tiny characters on a big sleigh.
- **Keep the authored camera DIRECTION** (the side the performers face); only distance, aim and fov are fitted. Singer close-ups (`mode: face`) force that singer as the focus. Shots with a moon/silhouette or no character in view keep the authored camera (`skip`).
- **Fit = union of boxes over the whole shot + look-ahead**: sample every 0.1 s, take the maximum distance over a +-0.5 s window, then average; no zoom pumping, no character leaving the frame. Frame margins: x 1.0, y 0.62, subjects aimed at ndc +0.12 so captions sit under them.
- **Foreground props block faces** when the camera moves (lamp post on Fanny, garlands on Santa). Per-shot `az`/`elev` overrides (`directions-v3.json`, az in the sleigh frame: 0 = camera ahead looking back at the faces) fix them; always check every face on a contact sheet.
- **Do not start a Short on the last frame of the previous shot:** Short 1 opened with one wide frame of the cut before; `lead: 0` starts exactly on the vocal and the first shot.
- **Upload size:** the tool renders up to 1080x1920 only with `--approved "<user's words>"` (logged in `logs/shorts-bunny-meadow/approvals.jsonl`); 4K vertical is refused. JPEG 0.97 frames, x264 CRF 14 slow, AAC 256k, 14-20 Mbps. 760 frames at 1080x1920 take 40-50 s.
- **Tooling reality:** the studio API (port 5175) was stopped several times; the render driver now checks/restarts the API and the dev server and retries each Short up to 3 times. Page-load races show as `Cannot read properties of null (reading 'trim')`.
- **FLICKER / JUDDER BUG (10 Dec 2026, found by the user on v3):** the director's camera plan is sampled every 0.1 s; applying the nearest sample (`Math.round`) made the camera step 10 times a second, a visible judder on every shot. Measured as every third frame changing ~1.7x more than its neighbours (mean abs diff 27 vs 18); after linear interpolation of centre, distance, direction and fov between samples: median frame change 21.6 -> 6.1, phases balanced. RULE: never judge motion from still frames; before showing a Short, run the frame-difference check on the final MP4 (diff of consecutive gray frames, look for a periodic phase) and look at a time strip. The goal is a camera that FOLLOWS the characters with a gentle lag, not one that pins them to the centre.
- **Upload package (10 Dec 2026):** the user wants, per Short, one folder with the latest video + thumbnail + notepad (title, detailed description, tags). Built by `projects/shorts-bunny-meadow` metadata script; thumbnails by `tools/render/shorts-thumbnail.mjs` (B5c sticker, 1080x1920, red Segoe Print Bold title near the top at y 62, wordmark bottom-left). Lessons: make covers from RAW frames (no burned captions); the first cover frames hid Santa's hat under the title and used a blink and a horse, so choose by looking at a 1-second contact sheet; `drawtext` without `fontfile` crashes ffmpeg here (use the Windows font path); a scene whose character is nearly still (Arlo in Short 4) needs a tighter framing or the Short looks frozen, check the frame-difference series for long runs of 0 and look at those seconds; render jobs can hang on page load (no frames written), so run them with a timeout and retry; never start a second render while one runs (the two overlapped on the same frames folder).

## Deck the Halls (ep 50) Shorts preview (10 Dec 2026)
- **The vertical director is cast-specific** (`shorts-director.page.js` has the Jingle Bells names). For another film use the plain native-vertical re-render (`build-ep50.mjs`, copy of v3 with `--director` removed) and choose ranges by probing the authored camera in 9:16 (`--probe`, contact sheet). Group scenes in a barn/yard mostly frame well; the weak spots are the first second of a range (wide, empty seat, a character walking in) and ribbons/props across a face.
- **Pick ranges by probing the opening frame first**: three of five first picks opened on a wide/empty frame; moving the start to the next phrase (e.g. "Fa la la" instead of the verse line, "See the blazing yule" -> the refrain) fixed it. A no-lyric Short (the star finale) needs `extraCaptions` and a start after the wide establishing shot.
- **Single-pass `loudnorm` drifted** (-12.7 to -15.3 LUFS, one true peak -1.1 dB). Two-pass (measure, then `linear=true` with the measured values, TP -2) gave -13.9 to -14.2 and peaks under -1.7 on all five.
- **Pure-Python motion check** (no numpy on this machine): `projects`-free script at `storage/media/shorts/deck-the-halls/qa/motion.py` (135x240 gray, every 3rd pixel, phase means).
- Intro offset for ep 50 is also 5 s (SRT in film time, engine/mp3 in scene time).
- **Deck the Halls upload set (10 Dec 2026, user: "fix everything... upload quality, thumbnail, description, tags covering all 500 characters")**: workflow that worked = preview set -> time strips -> re-cut weak openings -> `FINAL=1 build-ep50.mjs` (1080x1920, CRF 14, ~1 min per Short) -> raw 1080 frames via `shorts-vertical --probe ... --approved` -> `shorts-thumbnail.mjs` -> `deck-the-halls/make-package.py` writes `storage/media/shorts/Deck the Halls/Short N - name/` (video, thumbnail, upload details). Tags: the script fills a relevance-ordered pool up to 491-499 of 500 characters (count joined by ", "); titles 55-63 characters.
- **Fix weak range openings by re-slicing the song, not the camera**: a Short that opened on an empty bench became two better ones by splitting verse 1 at its natural lines ("Fa la la" / "Don we now"), and a finale that only offered backs of heads was shortened to the window where faces show (9 s, accepted). Authored cameras cannot be changed per shot without an ep-specific director (not built).
- Metadata order of publishing should follow the final set (4,1,5,2,3), not the preview ranking.

## Ep 51 Twelve Days: 12 number Shorts (10 Dec 2026)
- One Short per sung number (verse n = Short n, 9.6-18.5 s) turns a counting film into a series; series pill "The 12 Days n/12" under the logo, number badge top-right (portrait safe zone, `drawNumberBadge` with `{cx,cy,r}`).
- Vertical camera = a director, not a crop (`tools/twelve/shorts-twelve.mjs`): keep the film shot's start azimuth, fit distance to the gift group, smooth with exponential lag, score azimuth offsets against colliders (poles/trees in the lens), per-shot overrides in `twelve-days/directions.json`.
- A shot that holds two groups (g8+g7) must follow the group of the number being sung, from the number cues, not the whole shot title.
- Caption sheet: render lyric rows in 2 columns; one tall column was cut by the screenshot limit and lost the last word of 7+ word lines.
- QA tool: `tools/twelve/shorts-qa.mjs` (ffprobe, ebur128, frame-difference, loop diff). Check the strip, not only the numbers: long runs of high frame-difference = sled/lords moving fast.

### Ep 51 Shorts round 2 (user feedback 10 Dec 2026: Shorts that do not finish the verse should slow down and end gently)
- A Short cut before "...a partridge in a pear tree" (ep 51: Shorts 6-12) gets a ritardando: last 3 s slowed in 4 steps (0.92/0.82/0.72/0.62, video blended, music pitch kept via atempo) plus a 0.9 s music fade, +1 s length (`tools/twelve/shorts-ritard.mjs`). Complete Shorts (1-5) stay untouched.
- BUG found by looking at frame 0 and the last frame, not the strip: the lyric line starts 0.03-0.15 s BEFORE the film cut, so frame 0 and the loop-dissolve target showed the previous verse (partridge tree), and the 0.25 s tail leaked into the next shot (colly-bird stall behind the dissolve). Fix in `shorts-twelve.mjs`: hold the first frame of the right shot until the cut, hold the last frame of the final shot. Always check frame 0, the last frame and the loop target of every Short.
- A time strip at 1 frame per 1.5 s hides single-frame defects; use `select=eq(n,0)+eq(n,5)` pairs for the first frames.

### Ep 51 Short 1 final (user approved 10 Dec 2026: "i approve..")
- Finalize ONE Short first: Short 1 at 1080x1920 (`SHORTS_FINAL_APPROVED=1 FINAL=1 node projects/shorts-bunny-meadow/build-ep51.mjs 1`, 54 s, 11.3 MB, -14.0 LUFS, peak -2.0). The tool refuses 1080x1920 without that env var; set it only after the user's own approval and record the words in `shorts-ep51.json` approved_words.
- Thumbnail source frame must have NO number badge (the badge is baked into the engine frame and collides with the title/subtitle): pick a frame after the badge has gone (frame 245 of Short 1).
- Package folder: `storage/media/shorts/The Twelve Days of Christmas/Short 1 - One Partridge in a Pear Tree/` (video v1, thumbnail, upload details with Windows line endings).

## Ep 51 Shorts finals (10 Dec 2026)
- All 12 number Shorts rendered at 1080x1920 (one at a time, ~1 min each; build-ep51.mjs takes ONE id, a list of ids renders only the first). The slow-down ending (`shorts-ritard.mjs`) is a post-process and must be run again on the FINAL files for Shorts that do not finish the verse (6-12); Shorts 1-5 end naturally.
- Upload folders per Short in `storage/media/shorts/The Twelve Days of Christmas/Short n - <Title>/` (video v1, B5c thumbnail, upload details, CRLF). Thumbnail frame: take a badge-free raw frame; the corner number badge collides with the title/subtitle (still slightly in Shorts 3 and 5).
- Lesson: after a ritard the first-vs-last frame loop diff is 14-20; the end frame is the dissolve into frame 0 by design.

## Ep 43 Ring Your Little Bells Shorts (11 Dec 2026, previews in progress)
- The final was made in scratch storage `storage-ep41`, not the live DB: render from a COPY of it (scratch `STORAGE_DIR`, own API and Vite ports).
- Five parallel Shorts sessions ran the machine out of memory and the background servers and render were killed after 3 of 5 previews. Run one Shorts render at a time across sessions.
- OneDrive moved the Desktop project mid-session; SQLite files held open stayed in the old folder. If files "vanish", look under OneDrive\Desktop and check the DB files before starting any server (a server creates an empty DB).

## Up on the Housetop (ep 45) Shorts preview (11 Dec 2026)
- **Ranges came from the engine's shot list** (`--eval "window.__E.times..."`, film = scene + 5.0 s) instead of the SRT alone: cut on shot boundaries and the story arc (carrot, farewell) gave two instrumental Shorts when the sung part ended at 67 s. `lead: 0` for lyric Shorts whose vocal starts on a shot boundary.
- **Emoji in karaoke/extra captions:** Edge headless renders 🥕 👋 ✨ ⭐ but not 🦌 🛷 🏠 (box or blank). Check one caption frame per Short before delivery; use ⭐ ✨ 🥕 👋 🎄.
- **Instrumental Shorts need our own caption lines** (`extraCaptions`), 4-5 per Short, short and child-friendly.
- **Process incident:** OneDrive "Desktop backup" moved the whole project folder to `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` mid-session, files looked deleted, and the live SQLite databases (in use) stayed behind in the old folder while servers created EMPTY ones at the new path. Fix = check no process holds the old DBs (open with FileShare.None), move the empty DBs aside, copy db + -wal (not -shm), then start the server. Never start the 5175 server on a moved folder before checking the DBs.

## Ep 39 What's Beneath the Christmas Tree (11 Dec 2026)
- The live database no longer held ep 39 and the old copies held Version 5 shots, not the 4K look. Rebuild in a private copy (`storage-ep39`, own port, absolute `STORAGE_DIR`), run `v7/direction.mjs`, then compare 16:9 frames with the final film before cutting anything.
- A vertical director needs no engine or tool edit: inject it with `shorts-vertical.mjs --eval` (wraps `E._camera`; `director-ep39.page.js`). Fit mesh boxes of the characters and their props; prop type is `equip.spec.type`; three.js points take `applyMatrix4`.
- Far 9:16 shots show the ceiling: raise the camera (`elev` 15-19) per shot rather than moving closer and cutting the train.
- A caption sheet taller than the screenshot limit loses its last lyric row: lay the rows out in two columns.

- Ep 43: a lead of 0.08 s before the lyric put 4 frames of the previous shot at the start of 3 of 5 Shorts (frame-difference jump at 0.1 s). Hold the right shot's first frame over them, then re-encode with `--skip-render`. Run `tools/twelve/shorts-qa.mjs` and compare phase medians with cuts left out (means are distorted by cuts).

## Ep 52 Jolly Old Saint Nicholas: 5 Shorts preview (11 Dec 2026)
- **Per-shot zoom and pan without touching the engine:** wrap the page's `__shoot` through `shorts-vertical.mjs --eval` and set `camera.zoom` + `camera.setViewOffset` per shot start (`shorts-ep52.json` "framing"). Zoom 0.8-0.85 brought Santa and the child fully into 9:16; a y offset lowered a foreground head. Probe the change on stills before rendering (`build-ep52.mjs`).
- **A line-time filter can silently drop the first lyric:** `film_start` 64.3 excluded the SRT line starting at 64.2 (Short 3 lost "Johnny wants a pair of skates"). Set the start 0.05 s before the line and check the lyric-line count the build prints.
- **Time captions on a no-lyric Short from the shot list, not by dividing the length evenly:** "Skates for Johnny" ran over the dolly shots.
- **When a moving shot cannot be framed, shorten the range** to the previous phrase boundary (Short 2 now ends before the chimney-to-stockings shot that cut Santa's face).
- **Verify a chained render by its files:** a `timeout` inside a piped command still exits 0; Short 5 was missing although the job "succeeded". Render one Short per command in the background.
- **The motion check's higher third phase is in the source film too** (same 3-frame pattern in the approved 720p); compare with the film before calling it judder.
- **Ep 45 finals (11 Dec 2026, user: "proceed with 4k")**: `shorts-vertical.mjs` refuses anything above 1080x1920, so "4k" for Shorts means the 1080x1920 final; say so in the report. `FINAL=1 build-ep45.mjs all` renders the five in 95-170 s each (OneDrive-synced folder, slower than before). Covers: a title + subtitle block covers about 380 px at the top; when a character's hat sits there, shift the raw frame down 150 px and smear the top rows (`crop` + `pad` + `fillborders=smear`), works on sky and plain walls. Package script: `projects/shorts-bunny-meadow/up-on-the-housetop/make-package.py`.

## Ep 42 Where Is Santa: 5 Shorts previews (11 Dec 2026)
- Portrait reframe that keeps the authored camera position and changes only pan and lens (`tools/render/shorts-reframe-santa.page.js`, per-shot subjects in `reframe-ep42.json`) fixed most cut-off people without new wall or prop occlusion. It cannot reveal something hidden in the film's own angle.
- Sample camera plans just inside the shot (t0+0.02 to t1-0.02): a sample on the boundary reads the neighbouring shot's pose and pans the opening frames away.
- A karaoke word-state column over about 7 words was cut by the screenshot limit (lost the last words): render the states in two columns. Clamp each lyric line to end before the next starts, or two lines draw on top of each other. Check a frame late in every long line.
- On this PC a five-Short render is stopped when memory is short and other sessions are rendering: render one id at a time.
- Vertical 4K (2160x3840) works on the user's own 4K approval: `shorts-vertical.mjs --approved "<words>" --approved-4k "<words>"`; `UHD=1` in build-ep43.mjs doubles the overlay device scale; keep the frames outside OneDrive (`FRAMES_DIR`). About 3 min render + 1 min encode per Short, 90-150 MB each; the raw frames serve directly as thumbnail sources.
- Vertical 4K (first time): `--approved-4k "<words>"`, Edge overlays at `--force-device-scale-factor=2`, frames in a local temp folder (not OneDrive), one Short at a time (`run-ep39-4k.mjs`). About 3 s of render per 10 frames at 2160x3840, files 60-78 MB; make a 7.5 Mbps 1080p share copy.
- After editing a shared render tool, run it once before anyone else does: a trailing `//` comment inserted mid-line swallowed the next statement and broke `shorts-vertical.mjs` for every session (`node --check` passes on this).


## Ep 52 final 4K (12 Dec 2026)
- **4K vertical came out black (lyrics only):** the render tool loads the page at preview size and then resizes, so the engine keeps 2x supersampling (4320x7680, 8x MSAA). Call `window.__E._applyHq()` in the `--eval` before rendering (ss drops to 1.39). Always check picture brightness on the first 4K Short before queuing the rest.
- **A comment typed into a code line swallows the rest of it** (`fs.mkdirSync(WORK)` in build-ep52.mjs, never run until 4K). `node --check` does not catch this; read the edited line.

- Ep 42 4K (12 Dec 2026): a 4K Short needs about 1 to 2 min of engine frames plus a few minutes of ffmpeg. The first two tries were stopped for low memory while other sessions held the GPU; frames stay in `work-ep42/frames-4k`, so `--skip-render` encodes without re-rendering. Run 4K one Short at a time, only when other sessions are idle.

## Ep 55 We Three Kings and ep 56 Joy to the World: 10 Shorts preview (13 Dec 2026)
- **Set vertical framing from the delivered 16:9 film, not by probing blind:** sheet each shot at 8/50/92 % with a 10 % grid, write the aim point as a fraction of the wide frame (`[cx_from, cx_to, zoom, cy]` per shot index, `build-ep5556.mjs`). pan = (cx-0.5)*(256/81)*zoom. Ten Shorts needed only one correction round each.
- **A film shot title is not proof of what is visible:** ep 56 shot "a robin lands on the hood" shows no robin; captions and titles were rewritten after looking at the frames.
- **Vertical thumbnails can be cropped from the approved 4K film** (captions sit below a 1900 px crop), so no extra high-resolution engine render is needed.
- Clamp each caption line to the next line's start, or two lines draw over each other.

## Ep 57 We Wish You a Merry Christmas and ep 1 Little by Little: 10 Shorts previews (16 Dec 2026)
- **Vite dev server (5173) reloads the page whenever another session edits `client/src`**, which kills the engine mid-render (`Cannot read properties of undefined (reading 'setSize')`, 5 min wait per attempt). For ep 1 use the built client through the API (`STUDIO_URL=http://localhost:5175`); ep 57 worked on the dev server.
- **The SRT line END decides the range end, not its start:** the first ep 57 chorus was cut 1 s early (line 8 dropped). Print the lyric-line count and compare with the lines you expect.
- **Verify the vertical framing with a probe sheet per Short** (`build-ep57-1.mjs <ep> <id> --probe`: 3 frames per shot, 270x480 tiles) before rendering: the aim point `cy` moves the VIEW (larger = subjects move up); wide shots with subjects in the top third need a smaller cy.
- Skip scenic shots (ep 57 shot 12 "the first star") when choosing ranges: end the Short on the phrase before.
- Film audio = the approved master mp3 (ep 1: `episode/1/...Twinkle_1_.mp3`, 147.6 s; ep 57 mp3, 184.8 s); film time = scene + 5 s for both.
- Web search (16 Dec) found no kids' Shorts titles for these songs; competing kids' versions use "Sing and Dance / Christmas Carols".

- **Ep 57 / ep 1 4K (16 Dec 2026, user: "proceed with 4k")**: `FOURK=1 build-ep57-1.mjs <ep> <id>` (approved words in `shorts-ep57.json` / `shorts-ep1.json`), 80-150 s of engine frames + ~3 min encode per Short, 62-146 MB; ten Shorts in about 70 min run one at a time. Frames stay in `%LOCALAPPDATA%\Temp\bm-shorts-ep*-4k`. Ep 1 still needs the retry (first page load fails once). Share copy: 7.5 Mbps 1080x1920 via ffmpeg.

## Ep 61 Away in a Manger (The Garden Children): 5 Shorts previews (18 Dec 2026)
- **Ranges for a film that sings the same 8 lines four times:** choose by what is ON SCREEN per repeat (gifts, lamb, kitten, prayer, dawn), not by the lyric; lyrics repeat across Shorts but each Short shows a different beat. Skip repeats whose shots are scenic (star over stable, lanterns, village waking).
- **Per-shot framing needs an empirical round on a probe sheet:** the aim formula from the 16:9 grid put subjects too high (cy), and wide shots at zoom 0.55 gave a huge empty floor. First pass of 25 shots: ~10 needed a change; second pass fixed the rest. Rule of thumb that held: subjects must sit above y ~60 % of the portrait frame (the caption band is 61-76 %); lower cy to move content DOWN, raise to move it up.
- **A lyric line can start inside a no-character "break" shot** (Short 3: 0.9 s of fence before the gift). Cutting later drops the first words, so it was kept and flagged.
- **Tooling:** `build-ep61.mjs` = `build-ep57-1.mjs` with 61 allowed; times.json for `--probe` comes straight from the episode's `shots.json` (start_override/end_override, scene seconds; film = scene + 5); the private studio on :5198 with `client/dist-manger` served the render (74 shots, 540x960); one Short renders in about 60-90 s. A background loop prints output only when each Short ends.
- **ffmpeg here has no `-vsync`; drawtext fontfile path needs `C\\\\:` through bash** (skipped labels instead).
- **Ep 61 4K (18 Dec 2026, user: "proceed with 4k")**: `FOURK=1 STUDIO_URL=http://localhost:5198 node projects/shorts-bunny-meadow/build-ep61.mjs 61 <id>` (approved words in `shorts-ep61.json`), about 3.5 min per Short, 43-53 MB, bright on the first try (`_applyHq` already in the builder). Packaging: `make-package-ep61.py` (4K + 7.5 Mbps share copy + thumbnail cropped from the 4K film + upload details, CRLF). When the user sends the film's YouTube link, check it with the oembed title and put it in every description.

## Ep 60 Ringa Ringa and ep 5 Little Bunny, Little Robin: 10 Shorts previews (19 Dec 2026)
- **Build a private client for Shorts when other sessions are editing** (`npx vite build --outDir dist-ringa`, `vite preview --port 5223`, `STUDIO_URL=http://localhost:5223`): no mid-render reloads, no server restarts; engine frames matched both published films.
- **Do not run two builders of one episode at once:** they share the Edge profile and overlay PNG names, and two of four probes failed.
- **A walking character needs cx values read from the film at 8 % and 92 % of the shot** (ep 60 Nico walks from x .87 to .52 in 2 s; reading one tile wrong left Nico half out of frame).
- **Where the film's Pip is a child, the mascot bubble must not say "Sing with Pip"** (ep 60: "Sing with us!"). Teaser y = 240 (not 430): lower it sat on the children's heads.
- **Audio from the published film file** (`audio` = the 4K mp4, `introOffset` 0) needs no offset arithmetic and matches the approved mix.
- **4K (19 Dec 2026): a hand edit to a generated builder is lost when its generator runs again** (recording the approval re-ran mk-ep60.py and the teaser went back to y 430 in all ten 4K files). Put every fix in the generator, and compare a teaser frame of the final with the preview.
- **Two 4K Short encodes at once ran the machine out of memory** and Claude Code stopped the background jobs. Encode 4K one at a time.

## Ep 63 Baa Baa Black Sheep Shorts (19 Dec 2026)
- **Lead with the learning moment:** the user asked for the sweetest, most educational parts; counting/colours is Short 1, "what wool makes" Short 2.
- **Film overlays are not in the engine picture:** the number+colour badge had to be drawn onto each vertical frame (`build-ep63.mjs`), placed at 27% height, right side, clear of the teaser.
- **A row of objects to count** (hat stand) needs zoom about 0.4 to keep all of them in portrait.
- **Parallel builds:** give each Edge run its own `--user-data-dir`, otherwise all but one fail; make the mascot/logo PNGs once.
- **A range ending just after a cut** shows a ghost dissolve: clamp the picture to 0.5 s before that shot's end.

## Ep 64 Shorts (19 Dec 2026)
- Pick Shorts by the sweetest moment (user: 'find the very best sweet portion'), not only the catchiest line: couple smiling, child with the bunny, goodnight.
- Frame vertical crops from projected face positions, then check a probe sheet; sky POV shots with a foreground head need a manual zoom; do not open a Short on backs.
- **A film's 16:9 screen overlays (ep 62 letters and animal badges) must be hidden and redrawn for Shorts** (`window.__E.glow.hud=null`, then ffmpeg overlays). Check the shot title against the actual frames before picking a moment: two 'sweet' shots did not show the action.
- **Start a segment a few frames inside its first shot**, or one frame of the previous shot opens the Short and the loop.
- **Ep 63 4K (19 Dec 2026, user: "Proceed with 4K of those shorts")**: `FOURK=1 ... build-ep63.mjs 63 <id>` one at a time, about 3.5 min each, 35-99 MB, no failures. Words recorded in `shorts-ep63.json`.

## Ep 65 O Holy Night Shorts (20 Dec 2026)
- Vertical framing without looking at pictures: `projects/ep65-o-holy-night/v4/shorts-framing.mjs` projects every head through the shot camera and picks, per shot, the largest zoom (1.0 to 0.7) whose 9:16 window (0.316 of the frame width at zoom 1) keeps the heads fully inside; heads half inside are penalised, so crowds drop their edge people instead of cutting them. Numbers (heads in / heads in frame) are printed per shot.
- A Short that starts a fraction of a second before a shot change shows a flash of the old shot (frame difference > 25 at 0.27 s). Fix in the cut: `clamp: [shotStart, 1e9]` holds the next shot's first frame under the audio. Check: list the frame-difference spikes and keep none in the first 1 s.
- Run `shorts-vertical` builds for two Shorts at a time; each build uses its own browser and takes about 90 s.

## Ep 66 Silent Night Shorts (21 Dec 2026)
- Vertical framing again from numbers: `projects/ep66-silent-night/shorts-frame.mjs` projects every actor box (wings and halo included) through the film camera, keeps the singer plus the neighbours that fit, and then zooms out step by step until every member stays inside the 9:16 window at 9 times of the shot (same easing as the builder). Result: every shot margin >= 0.013. A first pass at a fixed minimum zoom 0.52 cut the hovering angel in 5 shots; the fit loop (down to 0.3) fixed them.
- Do NOT run two `build-epNN.mjs` at once: the caption and logo PNGs are made with one shared Edge profile, so parallel builds fail with exit 21. Render one Short per call (about 1 min each at 540x960).
- The dev server's proxy in `client/vite.config.js` points at :5175; with the studio on :5200 use a copy of the config (`client/vite.shorts66.config.js`) with the proxy changed, started on :5173.

## Ep 69 (22 Dec 2026): vertical framing measured, not looked at
- With visual review off (rule 0c), the per-shot framing for build-ep69.mjs came from projecting the three children's heads and hips in each shot's own camera at 15% and 85% of the shot (projects/shorts-bunny-meadow/autoframe-ep69.mjs): aim = centre of their extent, zoom = 0.316 / (spread + 0.09), clamped 0.42-1. Shots without a child (sign and bloom close-ups) stay centred at zoom 1. Wide three-child shots (bathroom mirror, 0.77-0.85 of the film width) hit the 0.42 floor: the children read small there.

## Ep 67 Five Little Stars Shorts (22 Dec 2026)
- Same method as ep 66 (`build-ep67.mjs` = copy of `build-ep66.mjs`, `shorts-ep67.json`), framing from `projects/ep67-five-little-stars/shorts-frame.mjs`. New: the projected boxes are CLIPPED to the film frame before the fit. A close-up child is cut by the film frame itself; with the unclipped box the zoom fell to 0.23 and 5 shots reported CUT. Clipped, no shot is CUT and zoom is 0.3-0.7 (0.3 only for sky-only countdown shots).
- Groups here are children plus visible stars plus the toy (roof, base) while it is built; a sky-only shot (countdown, colour list) frames only the five stars at zoom about 0.3.
- Shot indices in `E.times` equal the 0-based index in `shots.json` for this stage (no title-card offset).
- The learnings gate must pass BEFORE the first Shorts render (`gate.mjs 67 --shorts`); the render command fails with an unreadable crash dump otherwise.
- Five ranges chosen: opening hello (27 s), red clap, blue wave, pink sharing (toy house), counting 5-4-3-2-1 plus the colour list (18 s each). The yellow smile, the green thank-you and the last New Year verse are free for more Shorts.
- Preview size 540x960; each Short rendered in about 1.5 minutes through the private preview server on :5231 (no studio restart).
- Open point for the user: the film's corner number and colour labels are burned into the 16:9 picture; the portrait window can cut them. Not measured.
- **Length follows the interesting part (user, 22 Dec 2026):** no fixed 15-30 s; Shorts differ in length and keep the whole interesting portion (a verse, a build, a countdown). Ep 67 Short 4 was extended at the front by 2.2 s (129.7-149.96, 20.3 s) so the toy-house walk and build is in; the old cut is in `ep67-preview/superseded/`. SHORTS-STANDARDS section 1 changed.

- **Ep 69 Short 4 v2 (user: "Thursday shorts need rework as the board not visible").** Cause: autoframe aimed every shot at the children; in the THURSDAY sign close-up a child's head at the film's left edge (x 0.16) became the aim, so the 9:16 window (0.316 of the width at zoom 1) missed the sign. Rule: a shot whose subject is an object (day sign, bloom, payoff) frames that object, projected from its real position (sign: edges ±0.6 width, bottom and top; bloom: ±0.12 m), never the people in it. autoframe-ep69.mjs now does this; the Thursday sign is centred at zoom 0.81.

## Playlist Shorts from a compilation (22 Dec 2026, Ultimate Christmas; user's format, awaiting feedback)
- User's brief: one best picture per Short, all songs listed with numbers, 2-3 songs at about 5-6 s each (length free), mild ending, fresh start, "full playlist on our YouTube channel" at the end. Tool: `projects/shorts-bunny-meadow/ultimate-christmas/build.py` + `shorts.json` (picture time and crop, clip times); no engine render, about 20 s per preview.
- Clips use whole sung phrases (5-11 s). Put the song whose phrase is followed by a rest last: the 3.6 s fade under the end message then covers mostly music. A rest under 3 s lets the next line start under the fade (Shorts 2 and 4).
- Crop the 4K frame above y 0.85-0.90 to leave out the burned captions and logo.
- ffmpeg `apad` without a length, followed by `atrim`, hung one of five runs: use `apad=whole_dur=` and `-t`.
