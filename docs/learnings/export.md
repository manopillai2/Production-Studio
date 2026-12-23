# Learnings: Export, engineering and standards

## 9. Export and verification

- The browser renders every frame with the same engine as the preview. The server encodes with FFmpeg (H.264 + AAC), so **preview = export**.
- **Headless rendering speed (on this laptop):**
  - software WebGL (swiftshader): about 1 frame/s, which is too slow;
  - **GPU flags** `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`: about 126 fps raw and about 31 fps through the full export path. A 3:32 1080p export takes about 6.5 minutes.
- **Keep the driving browser open until the export finishes.** Closing it aborts the job. Wait inside a page `eval` until the button stops saying "Exporting…".
- **Verification checklist** used for each preview:
  1. `ffprobe`: 1920×1080, 30 fps, video and audio durations equal (212.37 s).
  2. Audio identical to the source: waveform correlation 1.000 at 0 ms, or equal loudness (−15.7 LUFS both).
  3. Frames at about six times across the video: the right assets, captions in sync, title and end cards placed well.
  4. Only then set the status to **Awaiting User Review**. Never approve or publish without the user.
- **4K** isn't offered in the UI (the server supports it). On an integrated GPU it would also need about 10 GB of temporary JPEGs.

## 10. Engineering lessons (bugs, tooling, Windows quirks)

- **Mixed CRLF/LF files** (FaceRig.js, StageAnimate.jsx…) made exact-text patches fail. Normalise `\r\n` → `\n`, patch, then restore.
- **Bash heredocs and backticks mangle JS and Markdown.** Write scripts as files with an editor tool and run them with node.
- **URL-encoded paths.** `new URL(import.meta.url).pathname` produced a `Production%20Studio` folder. Use `fileURLToPath(import.meta.url)`.
- **Express route regex** `:id(\\d+)` lost its backslash when written through a shell. Check the route after writing it.
- **Non-ASCII through the shell** (an en dash) arrived as U+FFFD. Send text with node `fetch` instead of curl from bash.
- **A server restart is needed** after changing `server/src` (option whitelists such as `LOOK_KEYS`). Values sent before the restart were silently dropped, so re-apply them after restarting.
- **The test harness** is in `tools/` (no dependencies; Chrome over CDP):
  - `flow.mjs <outDir> <route> <steps…>`: steps are `click:Text`, `wait:ms`, `built`, `eval:js`, `save:file|js`, `vshot:name`, `shot:name` and `scroll:Text`.
  - `shots.mjs <episodeId> <outDir> 0.5`: a screenshot in the middle of every shot. The env vars `ONLY=0,4,12`, `TIMES=84.5,85.5` and `GPU=1` narrow it down.
  - `pages.mjs <outDir> <routes…>`: full-page screenshots.
- Debug hooks: `window.__sceneEngine.renderAt(t)` and `window.__scenePlayer.seek(t)`.
- **A diagnostic script can break the thing it measures.** A check script killed the browser and aborted an export that was actually working.

- **Editing JS through scripts:** an apostrophe inside a single-quoted JS string ("ball's") breaks the file, and shell heredocs can turn `
` into real line breaks inside JS strings. After every scripted edit, run `node --check` or import the module (and build the client) before committing.

## 14. Known limitations and ideas for later

- Faces: no expressions on cue (blinks and singing mouths only). Lip-sync is spelling-based (no phoneme dictionary). Faint traces of the carved smile can show at the mouth corners. Four-legged characters (Mango) keep their painted mouth (his rig has a jaw bone that could be used).
- Hands: Meshy biped rigs have no finger bones.
- A stuck export job can only be cleared by restarting the server (no cancel button yet).
- No hand contact: Mira can't hold the kite string or balloon ribbons. Props have no part animation.
- Repeated chorus close-ups are still framed similarly. Shot Doctor could flag "same shot as the last chorus".
- Shot Doctor idea: "action too small to see" when a gesture plays while the character covers less than 25% of the frame height.
- No water reflections or particles (leaves, sparkles). (Depth of field was added in Project 06 round 3.)
- No "duplicate project" button yet (Project 06 used a script).
- 4K export is missing from the UI.
- Claude token usage isn't tracked.

## 15. Studio standards: approval, archive, evidence and screening (28 November 2026)
Rules: `docs/standards/STUDIO-STANDARDS.md`. Code: `server/src/standards/`. Test: `tools/checks/standards.mjs` (copy of storage, never the real data).

| What happened | Why | What to do |
|---|---|---|
| `studio.sqlite` is committed to git | Anything stored there is pushed | Billing and licensing records go in `governance.sqlite` and `storage/evidence/` (git-ignored, so **only a backup protects them**) |
| A download route could reach other files in `storage` through a `..` folder name | `path.basename('..')` is still `..` | Validate IDs against their exact shape (64 hex) AND check the resolved path stays inside the folder; test with `%2e%2e` |
| The server was reachable from the network, with no login | `app.listen(port)` uses every interface | Listen on `127.0.0.1` and `::1`. With only IPv4, `localhost` calls waited about 2 s |
| Calling read-only files "immutable" would be false | Windows attributes can be removed | Say "tamper-evident"; true immutability needs WORM storage |
| A manual "passed" could carry to a re-exported video | Results were about a particular video | Tie manual results and reviews to the export job id |
| Several new screens looked unstyled | A chained shell command stopped at a failed patch, so the CSS was never appended | After chained edits, check each step happened; look at screenshots |
| A panel opened below a long list and seemed not to work | It was off-screen | Put detail panels above long tables |
| Automatic checks cannot judge learning, comfort, contact or similarity | They measure only files and numbers | Leave them "manual review required"; never auto-pass |
| Long work was interruptible | VS Code or a session can stop | Named task folder with `RESUME.md` and a copy-paste prompt, written before coding |
| Warnings the user asked to see until fixed | A one-time notice is easy to miss | Show it on every stage and on the project list; make its link list exactly what it counts |

### Interface redesign (28 November 2026)
| What was wrong or happened | Lesson |
|---|---|
| ~300 px of stepper, banners and guide sat above every stage | One top bar for stages; required warnings as one compact line; help on demand |
| A stuck export blocked the next one until a server restart | The cancel route already existed: give it a button |
| Leaving the Export screen silently killed a long render | Ask before leaving, and offer Stop; tested by really starting a render |
| Disabled buttons for tools that were never built | Remove them; list unbuilt tools in one folded section |
| Deleting old CSS by pattern also removed shared classes (status dots) | After removing styles, search the code for each removed class |
| Screenshots taken before data loaded said "Nothing open" | Show "Checking…" until loaded; never show an all-clear early |
| The World Style description could not be found after the redesign | Keep the most important page first and one click away; a hidden-scrollbar tab row can hide the last tab |

### Engine notes
- The committed `Toon.js` did not compile: a `//` note added mid-line after the version 3 render swallowed a closing brace, and the old built client hid it. After ANY engine edit, even a comment, run `node --check` and build the client before committing.

## Channel package and delivery: what was decided and learned (29 November 2026, Little by Little V4)
Approved by the user:
- Intro: `assets/brand/v2/07-intro/bunny-meadow-intro-4k.mp4` (pink "Bunny", yellow "Meadow", "Welcome to", bigger eyes with lashes). Build: `BM_VERSION=v2 node projects/brand-logo/v1/build.mjs intro`.
- End card: `assets/brand/endcard-test/endcard-B-mascot-closeup-4k.mp4` (5 s, "Enjoyed the song? Subscribe").
- Watermarks: bottom-right bright + middle-left faint (sizes above). Not yet in the engine or `add-intro.mjs`.
- Waiting: choice of lettering/placement for the rhyme name and "Merry Christmas" (`.../title-ideas/`, `projects/ep25-27-little-by-little/title-ideas.js`). Do not re-cut the full video until chosen.

Final assembly order (do once, from the raw render without burned watermarks): intro -> song video with chosen title/greeting and both watermarks -> end card; captions shifted by the intro. Title and greeting are burned into the engine render, so changing them needs a new render with `title_card`/`end_card` handled for the new lettering.

Lessons:
- "Add X" usually means a standard for every future video: wire it into the tools and learnings the same day.
- Brand assets in `assets/brand/` and its guide: look there before drawing a logo.
- Show a 5 s test clip for any overlay (watermark, intro, title) before touching the full video; the user decides quickly from clips.
- Letter outlines: draw all edges, then all faces, or a neighbour's edge changes a letter's shape ("o" read as "a").
- The 3D canvas empties after any await: render and copy in the same step.
- Close-up check tools: `tools/checks/anatomy.js`; thumbnails `thumbnails5.js`.
- Time estimates here were repeatedly short: 4K render 25-47 min (low memory), intro re-encode 10-14 min. Quote the longer figure.
- Memory is the limit on this machine: one heavy job at a time, long jobs detached.

## Channel package: THE CURRENT STANDARD (finalised by the user, 29 November 2026; replaces earlier watermark/title notes)
For every new video and every rework:
1. Look settings `watermark: true, lettering: 'brand'` (automatic for new projects and duplicates: `server/src/brand.js`). Direction scripts must keep them.
2. Rhyme name and greeting: `brandCard` in `captions.js` (two stacked lines at the top, pink then yellow). Set `title_text` and `end_text` (a comma or the middle splits the lines).
3. Watermarks: `drawWatermark` (bottom-right bright, middle-left faint). Do not also set a YouTube Studio branding watermark: it sits bottom-right.
4. After the 4K render: `node tools/render/add-intro.mjs <render.mp4> <final.mp4> <captions.srt>` adds intro v2 in front and end card B after (length = render + 10 s).
5. Restart the server after any `server/src` change and read the saved setting back before rendering.
6. Preview overlays before rendering with `window.__drawOverlay` on preview frames.

## 4K rendering on this 7.6 GB machine (30 November 2026)
- One headless browser stalls after ~1,500-1,800 heavy frames (8-11 GB used). Use `node tools/render/export-segments.mjs <ep> 4k 600`: fresh Chrome per 600 frames, one job. 3,576 frames took 24 min (a stalled single run never finished).
- Do NOT dispose and rebuild the engine inside one browser: textures turn black after a few rebuilds.
- A decode check does not catch black pictures. `finish.mjs` reports `dark_seconds`; also look at LATE frames before delivering.
- Stuck piece: `export-segments.mjs` now restarts a piece that stops for 5 minutes and can resume: `export-segments.mjs <ep> 4k 400 <jobId> <frame>`. 400-frame pieces worked best for long videos.

## Overnight rework run (30 November 2026): process lessons
- 4K speed on this machine varies from 0.4 to 3 frames a second with free memory: budget 25 minutes to 2 hours per 2-3 minute video. Quote ranges, not single times.
- Claude Code may stop a background shell for low memory: start renders with Start-Process (detached) and watch them with a monitor; keep a resume note in the queue file and a timer.
- Check free memory and close relaunched background apps (Edge, WebView, Copilot, WhatsApp) before every heavy step. Never close VS Code, Claude, the studio server or a running render.
- Tools: `export-segments.mjs` (render), `finish.mjs` (intro + end card + checks incl. dark seconds), `thumbnail.js` (draft), `tools/preview/shot-sheet.js` (one frame per shot).
- A last second flagged dark is the normal fade-out; dark seconds elsewhere mean a broken render.
- Do not use a bare `cat` or other stdin-waiting command inside a tool call; write multi-line edit scripts with the editor tool.
- Two sessions on one repo (30 Nov): agree episode IDs (the app assigns them in creation order), message before `vite build`, server restart or render; a build during the other's edit fails once and works when repeated.
- A brief may say intro/end card only if it fits inside the song: then skip `finish.mjs` (it adds 10 s) and set `look.end_card: false` (otherwise a "Bye-bye" card covers the outro).

## Where Is Santa? Version 2 (1 Dec 2026): tooling and coordination
- **4K speed with memory freed:** 4,325 frames in 32 minutes (`export-segments.mjs 36 4k 400`), much faster than the overnight runs with little free memory. Ask the user to free memory before a 4K render.
- **Release gate:** `tools/checks/release-gate.mjs <ep> <final.mp4> <projectDir>` checks the intro and end card by picture match, so it fails when either is missing. Run it after `finish.mjs`.
- **Shell slip, again:** backticks inside a double-quoted `node -e "..."` in Git Bash ran Markdown and JS files as shell scripts (harmless this time). Never put backticks in `node -e`; write the script to a file with the editor tool, or use a quoted heredoc (`<<'EOF'`).
- **Two sessions:** take turns for previews as well as for builds and renders, because the preview tools collide. If the other session goes idle without starting its agreed turn, check the process list and say you are going first rather than waiting.
- **Walk timing in a stage engine:** when a walk is slowed to a speed limit, delay the next walk instead of starting it from the unreached mark (`Santa2.js` `path`); otherwise the character jumps.

## Model orchestration (1 Dec 2026)
- **Enforce in code, not in prompts.** Meshy budgets are checked in the server (`assertBudget`), helper limits in a PreToolUse hook. An instruction alone is not a control.
- **Hooks see only the command line.** A hook cannot read what a script does when it runs, so `paid-guard.mjs` also reads the script files a command runs.
- **A guard must match actions, not words.** The first guard asked on any mention of Meshy (server start, searches, reading files), even inside an approved budget. Ask only for spending beyond the approval (budget set or raised, usage count changed, direct Meshy call); the server enforces the rest (user, 1 Dec).
- **Escaping in node -e.** Regex backslashes written through `node -e "..."` in Git Bash were lost. Edit JS with the editor tool.
- **Test the server on a copy.** `STORAGE_DIR=<copy> PORT=5199 node src/index.js`, without real keys; test budget logic by calling the functions, not Meshy.
- **The real model is in the transcript.** Each reply in a Claude Code transcript (main session and helpers) is tagged with its model. `ledger.mjs` uses this; never report the model from the request or the settings alone.

## Preview first (user, 1 December 2026)
- Review rounds use `node tools/render/preview.mjs <ep>`; 4K only after `tools/render/approve.mjs` records the user's explicit approval. Skills: `preview-video`, then `export-4k`.
- Why: a full 4K round costs 20-35 minutes of GPU on this machine, and Santa V3 needed two renders because of one camera fault.
- Preview caching is per shot. It compares shot data and sample pictures (every 0.5 s), so a very short engine-only change can be missed: use `--force` then.

## Where Is Santa V3 delivery lessons (1 Dec 2026)
- A 4K render can be stopped by Claude Code for low memory (about 1 GB free). Resume from the last finished piece: `export-segments.mjs <ep> 4k 400 <jobId> <resumeFrame>`. Do not restart on your own after a stop; wait for the user. Close heavy apps first, and turn off background apps that start with Windows (Teams, WhatsApp, Copilot, Xbox, Edge): about 1.3 GB.
- The first finished 4K file looked fine in single stills but had the sleigh filling the picture for about 1 s. Look at the finished file as a sheet every 2 s, with closer steps (0.8 s) near the changed shots, before saying it is clean.
- Re-run every measurement last, on the final direction and after the final edits (hiding, anatomy, check-all, check-v3, check-front). The hiding result changed from 79.3 s to 76.7 s because one earlier edit moved Santa's step.
- `release-gate.mjs` needs the project folder to hold: a singer map, a direction plan, a creative self-review and a muted-viewing note.
- Give ETAs from measured numbers: Santa 4K about 32 minutes of frames plus finish; preview about 6 minutes.

## Christmas Tree, Version 5 (1 Dec 2026): proving a delivered episode did not change
- Make the "before" engine from git, not from memory: `git worktree add <scratch>/wt HEAD`, junction `node_modules`, `client/node_modules`, `server/node_modules` into it, `vite build` there (through the lock), start its server on another port with a storage copy (`STORAGE_DIR`: copy of studio.sqlite, junction to the shared media folder), run a copy of evalpreview.mjs pointed at that port, and compare a hash of the canvas pixels (FNV over getImageData) at 10, 60 and 100 s with the same script on the real server. Remove the worktree afterwards (`git worktree remove --force`).

## Preview renders use the BUILT client (2 Dec 2026, rework of the five v1 previews)
- Port 5175 serves `client/dist`, not Vite. After any engine edit run `npm run build --prefix client` (about 16 s) or the preview shows the old code. Proof: a wall fix rendered identical frames until the build was run.
- The user's review baseline is always preview-v1 of each episode (not later drafts or other directions). Before reworking, check the v1 frames against the user's timestamps and find which engine built v1 (Little by Little v1 = Glow5, not Glow6).
- `preview.mjs --shots` still assembles the whole file (about 10 min); a detached run with output to a log file is the only reliable way to see its end line.
- Preview server must be running (npm start --prefix server) before check scripts or preview.mjs; evalpreview fails with 'reading click' if not.
echo done

## Black picture in a 4K piece (Where Is Santa V6, ep 42, 3 Dec 2026)
- One browser piece (600 frames) came out black from its 360th frame on (8 s, 132-140 s), although the job reported done and the file decoded. Always run `ffmpeg -i <render> -vf "scale=480:-1,blackdetect=d=0.2:pic_th=0.6:pix_th=0.12" -an -f null -` on the render (a 0.2 s fade at the very end is the planned fade-out) and look at a tile sheet of the last 40 s, before the intro is added.
- Repair without re-rendering everything: `POST /api/episodes/<ep>/render/start` (4K, fps 30, duration), then `node tools/render/export-segments.mjs <ep> 4k 300 <newJobId> <firstBadFrame-30>`; when 300 frames are in `storage/tmp/render-<id>` kill the script, copy the frames out, close the job with `/api/render/<id>/fail`. Encode them (`-framerate 30 -start_number <first>`), then overlay: `[1:v]setpts=PTS+<first/30>/TB[p];[0:v][p]overlay=enable='between(t,a,b)':eof_action=pass`, audio copied. Take about 5 minutes instead of 25. Re-run blackdetect on the final file.
- Piece size 300 instead of 600 on this 7.6 GB machine would avoid it; the black started after about 360 frames.

## New GPU server (5 Dec 2026): Little by Little V5 4K as project 1
- **Machine:** RTX 5060 Ti 16 GB, 21 GB free RAM, Edge only (no Chrome). All render, check and preview tools now take their browser from `tools/browser-path.mjs` (Chrome if installed, else Edge; override with `CHROME_PATH`). Never hard-code a browser path in a new tool.
- **Speed:** 4,428 frames of 4K in 711 s (about 6 frames/s, GPU 3.4 GB VRAM) with `export-segments.mjs 1 4k 600`, versus about 32 min on the old laptop. Whole round (check-all, render, intro + end card, release gate) is under 20 minutes. Quote about 12 min for 2.5 min of video.
- **Fresh machine/database:** the repo has no mp4/previews (only .srt and thumbnails). Intro v2 and end card B ARE in `assets/brand/`. Start the server with `SKIP_SAMPLE=1` or it adds the "Look Up at the Sky" sample project. Approval (`config/render-approvals.json`) is keyed by episode id, so a renumbered project needs a new `approve.mjs` record.
- **Release gate** project dir for this video: `projects/ep25-27-little-by-little/v5`.

## High-quality render tier + stale time figures (6 Dec 2026, episode 2, Little by Little V7 Studio Quality)
- **Time figures in these learnings were measured on the old 7.6 GB laptop** ("4K 25-47 min", "preview ~6 min"). On the RTX 5060 Ti server 4,428 frames of 4K took 711 s (about 6 frames/s). The code has no ETA estimate: it only prints frame counts. Quote only numbers measured on the machine in use.
- **Opt-in tier `look.hq`** (`client/src/engine/EngineHq.js`, wired in `SceneEngine.js` and `Cine.js`; the server allows the key in `cleanLook`, studio.js): supersampling `ss` 2 (render targets 2x, 4-tap downsample in the final grade pass), MSAA 8, 4096 shadow map, depth-based ambient occlusion in the blur pass, live room reflections (cube capture every 0.5 s of song time), 16x anisotropy, light shafts per shot (`lighting.hq.shaft = {pos,k,color}`). Episodes without `look.hq` render as before. Set it with `PUT /api/episodes/<id>/look {"hq":true}`; shots need `lighting.grade` or the tier forces the post path anyway.
- **Test method:** same episode content, `GPU=1 TIMES=.. node tools/preview/shots.mjs <ep>` on a delivered episode and on its duplicate with hq, then `ffmpeg hstack`. The difference is subtle in a small player: judge at 4K stills.
- **Edit scripts through the editor tool, not heredocs:** a template-literal patch written in a bash heredoc broke on escaped backticks (second time this is in the learnings). New code goes in its own module (`EngineHq.js`) mixed into the class, and the patch only adds single-line anchors.

## Adapting the code to the GPU PC (6 Dec 2026): what was written for the old laptop and what changed
Machine now: 16 cores, 31 GB RAM (about 20 GB free), RTX 5060 Ti 16 GB. Old laptop: 7.6 GB RAM, integrated GPU. Audit result:
| Old-laptop assumption | Where | Now |
|---|---|---|
| Software GL (swiftshader) unless `GPU=1` | 9 browser tools (checks, preview, shots, pages, flow, peek, export) | GPU (D3D11) by default from `tools/browser-path.mjs` `GL_ARGS`; `GPU=0` forces software |
| Hard-coded Chrome path | 11 tools | `CHROME` from `browser-path.mjs` (Chrome, else Edge, or `CHROME_PATH`) |
| One 4K piece at a time (one browser stalls at ~1,500 frames on 7.6 GB) | `export-segments.mjs` | Pieces render in PARALLEL, as many browsers as free RAM / VRAM / cores allow (`tools/resources.mjs`, cap `MAX_WORKERS` 4, `WORKERS=1` = old path). Frames are named by number, the server takes them in any order; with 2+ workers the tool calls `finish`. Measured: 4 browsers about 14 frames/s vs about 6 with one (project 1, 4K) |
| 4K upload batch of 6 frames ("browser must never hold many") | `StageExport.jsx` | `BATCH` (default 16), set per run by the tool through `window.__segment.batch` |
| Checks one after another | `check-all.mjs` | The three checks run together when memory allows (`CHECK_WORKERS=1` for one at a time) |
| One lock for every heavy command, 45-min dead-lock timeout | `with-lock.mjs` | Exclusive by default (builds, previews); `--slots auto` lets shared commands run side by side; dead-lock timeout 3 h |
| Intro/end-card encode `veryfast`, 4 threads, `rc-lookahead=10:ref=2` ("modest memory") | `add-intro.mjs` | `medium`, crf 16, all cores (`PRESET`, `CRF`, `THREADS` override) |
| Render encode `veryfast`, crf 20 | `studio.js` finish | `medium`, crf 17 at 4K / 19 below, all threads (`X264_PRESET`, `X264_CRF`) |
| JPEG frames at quality 0.92 | `StageExport.jsx` | 0.97 when `look.hq` is set (disk and RAM are plentiful); unchanged otherwise |
| Max 2 concurrent helper agents | `config/model-routing.json` | 4 (`limits.max_concurrent_agents`; a user-ordered exception to "one helper per job", distinct deliverables only) |
| "Not supported: AO, volumetrics ... browser renderer on this laptop" | PRODUCTION-CAPABILITIES.md | AO, live reflections and light shafts are implemented behind `look.hq` |
Still true on any machine: the preview-first approval gate, frame determinism (preview = export), one browser per piece. Not changed: `server/src/localai.js` (local 3D generation) now sees an NVIDIA GPU with 16 GB, which is enough for Hunyuan shape + texture: check it deliberately before relying on it. Time estimates elsewhere in these learnings are laptop numbers (see "High-quality render tier + stale time figures").
- **Measured (6 Dec 2026, project 1, 4K, 4,428 frames):** one browser 711 s (about 6 frames/s); parallel auto (4 browsers, cap) 336 s (about 22 frames/s average). Output of the two runs: PSNR 44.3 dB mean, 41.7 dB worst frame (same pictures; the second used the slower x264 preset). The tool measures one browser at about 5 GB RAM and 6 GB GPU memory at 4K, so 4 browsers fit in 16 GB VRAM only because the estimate is rounded up: ask `node tools/resources.mjs` before raising `MAX_WORKERS`.
- **Tier extras added from the camera/light pass:** `lighting.keys` (light keyed over a shot's own time, any episode), `lighting.hq.envAt` / `envRate` (probe position and refresh rate), env off now restores the shot's own map (a disposed live probe could leak into the next shot), and `_glowBand` gives glow shots (which have no `actors[]`) a focus band from the glow cast when `look.hq` is on.

## HQ tier at 4K: measured (6 Dec 2026, RTX 5060 Ti, ep 2, `tools/preview/stills-hq.mjs`)
- Supersampling 2x at 3840x2160 (7680x4320 internal, 8x MSAA, half-float) did not fit: the frame came out **black** with no error. Fix: `look.hq.maxPx` (default 16e6 internal pixels) caps `ss` (about 1.4x at 4K; 2x at 1080p and in the preview). Always look at a 4K still after changing tier sizes; a black frame is not an exception.
- Frame time per 4K frame, tier off vs on: 21-26 ms vs 38-47 ms (about 1.8x), five moments of ep 2. A full 4K render with the tier on is an estimate (336 s parallel run x 1.8) until measured.
- Pass B/C director output files from background agents can be empty; keep the report text (saved condensed in `projects/ep02-little-by-little-hq/PLAN-B-C-NOTES.md`) the moment it arrives.
- **Check the whole frame, not only the part you changed (6 Dec 2026, user caught it).** In the tier proof still at 100.8 s the baby's far-hand fingers poke out through her own cheek (present with the tier off too: a V5 pose defect, probably also in the delivered V5 4K). Rule: every proof still and every contact sheet is checked at 100% on faces and hands for hand-through-head; claim a visual gain only after that.

- Old-laptop episodes (17-41) are not in the new PC DB. Do not overwrite storage/studio.sqlite: copy backup-from-old-laptop/database/studio-snapshot.sqlite into a scratch STORAGE_DIR, add the song (media/episode/<N>/) and the cast rigs media/world/<item>/, start a server on another PORT, then run STORAGE_DIR=... STUDIO_URL=... node tools/render/preview.mjs <id>. Missing rig GLBs show as a 404 and the engine never starts. (6 Dec 2026)

## Thumbnails (6 Dec 2026, ep 1 Christmas tree song)
- User picked the sticker style (red mixed-case Segoe Print Bold, white + navy double outline, centred near the top) after rejecting left-aligned, all-caps, and boxy fonts (Bauhaus, Showcard); it is now the standard, built by `tools/render/thumbnail-style.mjs` (see STUDIO-STANDARDS "Thumbnails").
- A 4K final frame carries the burned-in caption and both watermarks: crop them out (crop W:H:X:Y with the bottom above the caption, left edge past the faint middle-left mark) instead of retouching.
- Prop enlargement is a 2D feathered blow-up (tree 1.1-1.2x anchored at the floor, bowl 1.15-1.3x): above ~1.2x the mask edge shows a ghost of the red curtain and the bloom turns everything orange. A centred title covers the tree-top star in this frame; do not boost the star, boost ornaments, bows, candy cane and the bowl instead.
- ffmpeg filter pitfalls: a crop region that starts above the crop (negative y) fails the whole graph, so clamp region coordinates to the canvas; give drawtext a textfile for symbols (U+2726 sparkles from seguisym.ttf).
- (6 Dec 2026) User rejected both the 2D-enlarged tree (D1: doubled edges, curtain ghost) and the natural tighter crop (D1b); "use a different tree for the thumbnail alone". `tools/render/thumbnail-tree.mjs` draws a transparent cartoon tree (star, bead garlands, lights, baubles, bows, gifts) and `thumbnail-style.mjs --tree` lays it over the frame with a wall patch. A replacement tree must be WIDER than the old one at every height (the old cone peeks out otherwise, mostly over the red curtain) and its star should sit below the title outline; this makes it a fat, right-cropped tree. A cleaner solution is to render the real engine scene with a thumbnail-only tree instead of painting over the frame.
- (6 Dec 2026, correction) The painted replacement tree (E1) was rejected as "very artificial". What works: render the real engine shot (`tools/preview/thumbnail-engine-frame.js`: scene time 120.6 of ep 1, tree group scaled 1.25 in x/z about its base, `camera.setViewOffset` shifts the picture down 105 px so the star clears the title), then add the B5c title with `thumbnail-style.mjs --crop 1920:1080:0:0`. The engine frame has no caption or watermark, so no cropping is needed. Never paint or composite a fake prop over a film frame; change the 3D scene for the thumbnail instead. (`thumbnail-tree.mjs` and `--tree` stay in the repo but are not used.)

## Memory-reaped 4K export (ep 42, 7 Dec 2026)
- Auto mode started 4 browsers (planner assumed 2.5 GB RAM each; the log measured about 5.7 GB each, 4 x 5.7 = 23 GB with 16 GB free) and Claude Code stopped the whole task for low memory. For a heavy village film run `MAX_WORKERS=2 node tools/render/export-segments.mjs <ep> 4k 600`, and check other sessions and apps first.

## Ep 43 4K (7 Dec 2026)
- Scratch-storage episodes export with STUDIO_URL=http://localhost:5176 (export-segments, quality, release-gate now accept it). 4191 4K frames took 488 s with up to 4 browsers.
- Take turns with other sessions: message before builds and exports, and again when done.
- A killed export leaves its job "running", which disables the Export button: the next run stalls at "" (5 min per retry, no error). First `POST /api/render/<job>/fail` {"message":..} for your own dead job.

## Thumbnail from a shot the user picks, and renaming after 4K (7 Dec 2026, ep 5)
- A time the user gives is a time in the final video (song time = final time - 5 s intro). Render that moment clean at 2560x1440 (twice), not from the mp4, which has lyrics and watermarks.
- `thumbnail-style.mjs`: long titles need `--size` (26 characters fit at 108); `--logo-right` when a character stands bottom-left.
- The title is also drawn inside the video at the start (brand lettering). Agree the title before the 4K render; a later rename needs a new render.
- A title must match the song. "Orange Peel Prayer" has no orange, peel or prayer in its lyrics and the user asked what it meant after two 4K renders. Check the title against the lyrics at planning and offer titles naming what the child sees.
- Renaming only: change `look.title_text` (keep the old look in a backup), render one overlay frame to check the two-line split (it splits at a comma; `window.__drawOverlay` in the preview), then prove nothing else changed: the render-gate fingerprint with the old title put back must equal the last approval's fingerprint.
- Keep old versions: new file names (`-v3`), never overwrite an earlier final.

## Reworking only the look (ep 43, 7 Dec 2026)
- A look-only change still needs a full re-render (no shot can be reused), delivered as a new version with an opt-in flag; the earlier 4K files stay. Thumbnails taken from the old film no longer match: remake them with the next 4K.
- To prove earlier versions are untouched, render the old direction on the new build and compare stills with the delivered file's raw render.

## Ep 43 final v3 (7 Dec 2026): 4K and thumbnail
- The export's finish makes the 4K about 8% darker than the 640p preview (luma 123-160 against 132-173); colour (red/blue) is the same. Judge colour on the preview, brightness on the 4K.
- A thumbnail time given as "2:05" is ambiguous: the preview has no intro, the 4K starts with a 5 s intro. Show both frames and say which was used.
- Thumbnail logo covering a character's legs: pass --logo with a copy of the wordmark padded with transparency on the left (draws it smaller), with --logo-right.

## YouTube text for a finished video (7 Dec 2026, ep 5)
- Give the publishing text with the final, using the final title: check the saved `youtube_title` and `youtube_description` first (ep 5 still named the old title and had #tamilrhymes on an English song).
- Tags: 500 characters; multi-word tags count about 2 extra. Fill close to the limit the first time (the user came back with 93 unused).
- Description: first two lines say what happens; then full lyrics from the final .srt, a subscribe line, 3-5 hashtags. It helps search a little; thumbnail, title and watch time matter more.
- Suggest: upload the .srt as English subtitles, Christmas playlist, audience "made for kids".

## Progress updates during a 4K render (7 Dec 2026)
- "Every 10%": a Monitor on the export log's `PROGRESS n/N` lines works. The last PROGRESS line is about 98%, never 100%, so also end the watch on `finished in` (otherwise stop it by hand).

## YouTube publishing text (ep 43, 7 Dec 2026; user asked for title, detailed description, tags, then: "only 461 out of 500 characters in tag, fill it")
- Fill the tags to the 500 limit. YouTube counts: every tag, plus 2 for each tag containing a space (quotes), plus 1 per comma. Not the length of the pasted string (440 pasted was 461 on YouTube).
- Count with: sum(len) + 2 x multi-word tags + (tags - 1); aim 495-500 and never over. YouTube showed 2 fewer than this formula once.
- Deliver PUBLISHING.txt with every final without being asked: title (max 100 chars), description with a story summary, actions, lyrics, chapters (from 0:00, each 10 s or more, times include the 5 s intro), 3 hashtags; tags; captions, thumbnail, made-for-kids.
- Tags describe only what is in the video: no other channel names, no other songs (for example Jingle Bells).

## Ep 42 final and v2 (7 Dec 2026)
- Another session exporting: wait with a DETACHED script (`while any export-segments process runs; then render`), which a low-memory reap of the session's background tasks cannot kill. `MAX_WORKERS=2` took 905-988 s for 4,325 frames.
- Never leave a bare `cat > file` in a script: it waits for input until the timeout.
- Tag count that matched the user's YouTube figure (395): characters of each tag + 2 for every multi-word tag + one comma between tags. Print this number and fill to about 498.
- Do not add tags naming songs that are not in the video.
- A new direction folder needs a copy of `state.json` before its direction script runs.
- Rebuilding an episode missing from the live database (7 Dec 2026, ep 39): `VACUUM INTO` a copy of `storage/studio.branch-full.sqlite`, copy `media-full-original` plus `storage/media/{cards,world}`, run the server with its own `STORAGE_DIR`, `PORT`, `CLIENT_DIST`, and give preview and checks `STUDIO_URL`. 37 shots rendered in 125 s; the live studio is untouched.

## Cards added after the preview (ep 39, 8 Dec 2026)
- A preview without cards can hide that the brand title lands on a face: in the opening close shot the title covered Leo's eyes. Render overlay stills (window.__drawOverlay) at 0.8, 1.8, 3.4 s and at the greeting before approve.mjs. Fixed with the camera key `look` height plus `zoom`; raising `top` alone did not move a close fit.
- Thumbnail frames with faces near the top: `camera.setViewOffset` before `renderAt` gives headroom for the sticker title and shifts the cast clear of the bottom-left wordmark.

## Ep 44 v5 4K (8 Dec 2026)
- 4,428 frames took 527 s with up to 3 browsers (16 GB GPU, 31 GB RAM) while another session drafted: about 9 minutes for a 2.5 minute film.
- The release gate reads SINGER-MAP.md, SELF-REVIEW.md and PLAN.md from the VERSION folder: write them there. Say honestly how the film was viewed (frames, muted).
- After a session is forked, copies can work on the same delivery at once: before starting an export check the jobs table and node processes; before writing deliverables run ListAgents and look at file times, then agree who does what.

## Thumbnail frames from the engine (ep 45 v5, 8 Dec 2026)
- setSize(3840, 2160) in the preview page gave black frames for a look.hq episode; 2560x1440 worked.
- Title room: camera.setViewOffset with a negative y of about 230-330 px (of 1440) keeps a Santa hat clear of the two-line sticker title.
- 5100 frames of 4K with MAX_WORKERS=2: 511 s.

## YouTube Shorts from a finished film (10 Dec 2026, Jingle Bells)
- The 4K films carry a burned-in lyric strip at the bottom and a corner logo. Cut the 9:16 window from y=0..1850 (above the strip) and blur the backdrop from the same cut, or the old lyrics show through blurred. Our own captions replace them.
- Pan-and-scan beats a static centre crop: key the subject centre per 1.5 s with smoothstep and clamp to the frame. Check the keyframes on a contact sheet; the first pass cut Santa's face off in shorts 2-4.
- ffmpeg 9: `-filter_complex_script` is now `-/filter_complex <file>`. Concat of two clips needs `setsar=1` on both. `drawtext` crashes without `fontfile`; render captions as transparent PNGs in headless Edge (brand font) and overlay them.
- Loudnorm to -14 LUFS landed at -13.7..-14.7 on all five. Render 5 shorts takes under 2 minutes.

## Scheduled 4K start (ep 50, 10 Dec 2026)
- The user may name a clock time for the 4K start ("Proceed with 4k at 1:05 PM today. Until then rest."). Their message is the explicit approval and request; record it with `approve.mjs <ep> --words "<their exact words>"` AT the start time (the approval fingerprints the scene as it is then), not earlier, and do not start anything before it. Rest until then: no new version, no feedback work. ScheduleWakeup is clamped to 1 h: chain wakeups and re-check the clock each time. The studio server must be running on 5175 for `approve.mjs`; start it, and stop it after the export if you started it.
- The 4K goes on the LAST delivered preview (ep 50: preview-v12), unchanged: do not change code between the preview and the final.

## Ep 50 final package notes (10 Dec 2026)
- Release gate has a text-file check ('creative self-review' + 'muted' in a .md in the project folder): write the review honestly (a sampled contact sheet is not a muted playback) before running it.
- Thumbnail crop for a film that ends on a row of five: `--crop 3250:1828:590:20 --logo-right` keeps the corner watermarks out (they sit at y > 1880 and x < 575 in the 4K frame) and shows every face; the bottom-left logo would cover the first character.
- A 4K export of 174 s (5223 frames) took 912 s with 2-3 workers on this PC; the final with intro and end card is 576 MB (too big to send as a file).

## Ep 50 publishing text and thumbnails (10 Dec 2026)
- PUBLISHING.txt was written beside the final and in the project folder when the user asked "title, description, tags". Tag fill: my first list counted 548 (over the 500 limit); a script that trims from the end, then adds short tags while the count stays at or under 498, gave 23 tags = 497. Count = sum(len) + 2 per multi-word tag + 1 per comma. Trim by script, never by eye.
- Chapters: take each shot's start from `hall50-data.json`, add the 5 s intro, keep every chapter 10 s or more apart. Mark chapters not taken from shot starts as approximate and tell the user to check them against the final.
- Thumbnail first crops (`3400:1912:220:40`, `3000:1688:640:40`) cut off a character or let the bottom-left wordmark cover one; `3250:1828:590:20` with `--logo-right` kept all five in view. Always view the first output before making variants.
- Rights note belongs in every PUBLISHING.txt when the song file was supplied by the user: the carol is traditional, the recording or arrangement may not be.
- The user's reply "perfect.. update all the learnings" after the final means: record round lessons in docs/learnings and the log; do nothing else.

## Status register after a final (ep 50, 10 Dec 2026)
- When the user says "mark this one completed in the register", edit ONLY that rhyme's row in `registry/RHYME-STATUS.md` (rule 9: allowed because the user commanded it in their own message): replace Latest version and Location with the final file (version + path), set Status to `Completed`, leave "My remarks" blank (it holds only the user's words). Use an exact one-row replace that asserts the old text occurs once, and read the row back.
- A rhyme that was registered while still in production keeps its old "brief written" text until the user commands the update; do not refresh it on my own after a delivery.

## Ep 51 final (10 Dec 2026)
- A phone/chat download copy must stay under the 30 MiB upload limit: 314.8 s needs about 650 kbit/s in total (854x480, H.264 `-b:v 600k -maxrate 760k`, AAC 96k, `+faststart`) = 25.7 MB; 720p at CRF 23 was 54 MB and was refused. Make it with ffmpeg from the final, never a new render.
- The 4K of a 304.8 s film with about 7 000 objects took 748 s on 4 browsers (about 15 frames/s) plus encode: far faster than the old 40 min estimates.
- Release gate order that worked: SELF-REVIEW-final.md (singer map line + "creative self-review" + "muted") and logs/learnings/episode-N/applied-final.md BEFORE running release-gate.mjs; both were missing and gave 3 FAILs on the first run.

## Recreating a lost final from the old database (ep 31, 12 Dec 2026)
- Copy studio.branch-full.sqlite + linked media into a private STORAGE_DIR, serve it on its own port, preview with STUDIO_URL, approve, export-segments 4k, then add-intro.mjs (intro + end card, +10 s).
- When another GPU job holds memory, poll tools/resources.mjs plan() and start only after several free checks.

## Preview cache does not see changed asset files (ep 56, 12 Dec 2026)
- `preview.mjs` keeps every cached shot when the app build and the direction are unchanged, without comparing pictures. After a GLB or texture under `storage/media/` is rebuilt, the next preview silently shows the OLD model (ep 56: preview-v1 first came out with the old mitten hands, `shots_rendered: 0`). After rebuilding any asset run `--draft --force` first, then the delivered preview; check `shots_rendered` in the report.

## Starting a server kills running renders (ep 56 session against ep 55 4K, 13 Dec 2026)
- A second studio server on the same storage (another `PORT`, own `CLIENT_DIST`) runs the startup cleanup in `server/src/db.js`, which marks EVERY queued or running job as failed. It did so to the ep 55 4K at 89% of its frames; the export's fail route then deleted the frames.
- Rule: before starting or restarting any studio server, look for a running render job (`GET /api/episodes/<ep>` renders, or a node `export-segments.mjs` process) and ask that session. For work beside a render, give the server its own `STORAGE_DIR` copy.


## Ep 55 final 4K (13 Dec 2026)
- A studio server START on the shared storage marks every queued or running job as failed (server/src/db.js startup), even on another port. Another session's private server killed a 4K at 89% and the frames were deleted. Before a 4K, message the other sessions: no server start, restart or client/dist rebuild until "render done".
- Points sized with a fixed gl_PointSize (the Kings1Set starfield) look much smaller at 4K than in the 640x360 preview: the background stars nearly vanish. For new shots scale the point size by the drawing-buffer height, and compare a 4K still with the preview.

## Ep 56 final 4K (13 Dec 2026)
- The shared app on 5175 was not answering (only its watch process was left), so the 4K went through a private server with its own build (`PORT=5196`, `CLIENT_DIST=client/dist-joy`, `STUDIO_URL` for approve, export-segments, finish and release-gate). Check the port answers before starting a 4K.
- 8,688 frames with `MAX_WORKERS=2`: 1002 s including encode (about 4 frames/s at the start in the snow section, 11-12 frames/s later). Quote from the later rate, not the first minute.
- When the user gives the 4K first priority, message every peer session to hold GPU work and tell each one "render done" after the gate.
- `finish.mjs` reports the last second as dark when the film ends on a fade: look at it, it is not lost textures.

## Thumbnails: bright, not washed out (user, ep 56, 13 Dec 2026)
- `thumbnail-style.mjs` defaults to `--soft 0.6` (bloom, low contrast): the user rejected it ("the 4K frame itself is fine, but the thumbnail is not"). Use `--soft 0`, keep the B5c sticker title, and lift the frame first with neutral light: `eq=gamma=1.14:brightness=0.025:contrast=1.06:saturation=1.1,unsharp=5:5:0.5`.
- Look at the thumbnail beside the source frame before delivering: it must be at least as clear and as bright.
- Offer the film's big picture (ep 56: blossoming tree, rainbow, everyone waving, 4:44-4:47) rather than only a close group; use the time the user names, read as minutes and seconds in the final file.
- Ep 55's two thumbnails were made with the old soft default; unchanged unless the user asks.

## Ep 58 4K: low RAM stalls the render browsers (16 Dec 2026)
- A 4K browser needs about 4.9 GB RAM and 6.9 GB GPU memory. Idle but loaded memory holders starved the render twice, at 54% and at 97%: ComfyUI (10-12 GB, empty queue, started again by another session after I stopped it) and another session's ffmpeg clip join (6 GB). Free RAM fell to 1.5 GB, all render browsers disappeared and `PROGRESS` froze; the exporter restarted the stalled pieces only once memory was free (frames already sent are kept).
- Before a 4K: check `Get-Process | Sort WorkingSet64`, check the ComfyUI queue (`localhost:8188/queue`) and stop it only when idle and the user allows; message the other sessions to hold heavy jobs. Speed was 3-4.8 frames/s with free RAM, 1.5-1.8 after restarts.
- Do not overwrite the `.srt` that `finish.mjs` writes beside the final: it is already shifted by the intro; the render folder's captions.srt is not.
- The session monitor lost its GPU reading under load (nvidia-smi 5 s timeout, no log). Fixed: 20 s timeout, stdin closed, failures logged, last good value kept.

## Ep 61 4K (17 Dec 2026): the 4K job includes the finish
- The user asked for 4K, I stopped when the export ended, and they had to ask for "intro, outro, thumbnail" and then for tags/description. The 4K job is: `export-segments.mjs <ep> 4k`, then `finish.mjs <ep> <Name-4K.mp4> <sheet.jpg>` (intro + end card, +10 s, decode check, loudness), then 3 thumbnails, then `PUBLISHING.txt` (title, description, chapters, lyrics, tags, upload settings), all sent, then the shared server released. Only then is it done.
- `finish.mjs` shifts the captions by the intro (5 s): chapter times in PUBLISHING.txt come from the SHIFTED `final/*.srt`, not the render's captions.srt.
- The approval gate only needs the recorded words (`approve.mjs <ep> --words "<their words>"`); the clipping gate is a separate release gate. A 4K of a film that failed the clipping gate is possible but cannot be called final: say so.
- The 4K render took 2,497 s for 8,668 frames (2-4.2 frames/s, 2-4 browsers). It needs `:5198` and an untouched `dist-manger` the whole time; ask the other session to hold first, rebuild, then start.

## Ep 61 thumbnails (17 Dec 2026)
- The 4K render has the lyric caption and both corner marks burned in: crop `3360:1890:480:0` (removes the caption band, the logo and the faint left mark) before `thumbnail-style.mjs`; `--logo-right` when a character is bottom-left, `--soft 0`.
- Check the frame for faces BEFORE styling: the user's chosen "4:10" shot had the kids a few dozen pixels tall with their backs turned. Say so and offer a close shot or a cut-in instead of presenting it as done.
- "More colourful" without a new frame: grade the finished JPEG with `eq=saturation=1.8:gamma=1.15:contrast=1.08`; 1.5 was barely visible.
- Candidate frames with the film's own title text (first seconds) clash with the thumbnail title; use a frame after 3 s.
- A user time like "2:48" or "4:10": say which file you used (final with the 5 s intro, or the render). I used the render time for 4:10 without saying so.

## Ep 63 4K (19 Dec 2026)
- The shared server on :5175 runs with --watch and restarts when server/src changes, which marks running render jobs failed (job lost at 12%: 'Only 0 of 5388 frames arrived'). Render 4K from an own server with its own database: STORAGE_DIR=<copy of studio.sqlite + a junction 'media' -> storage/media>, PORT, CLIENT_DIST=<private build>; remove the junction with a non-recursive delete afterwards.
- 5388 frames took 27 min with auto workers. Check the peek-size of an animal against its burrow before the final.

## Ep 65 4K (20 Dec 2026): check look.watermark and look.lettering BEFORE the 4K render
- My direction script's `PUT /api/episodes/<ep>/look` and the episode's older look had `watermark:false` and no `lettering:'brand'`. The 4K rendered for 31 min without the channel watermark and brand lettering; only the release gate caught it, so the render had to be redone.
- Rule: before `export-segments`, read `/api/episodes/<ep>/scene` and confirm `look.watermark === true && look.lettering === 'brand'` (the release-gate line "channel look"); changing the look afterwards flags the project "Needs review" in the Export tab (the Export MP4 button waits for the user's "Mark as reviewed").

## Compilations from finished 4K films (20 Dec 2026)
- Strip each film's 5 s intro and 5 s end card (verify by PSNR against assets/brand intro/end card), keep the body, add ONE intro and ONE end card. Decode each body and pipe raw frames into a single NVENC encoder: no intermediate video files.
- The channel intro and end card are full-range yuvj420p: scale with out_range=tv (as add-intro.mjs does), or the picture gets stretched contrast (PSNR 27 dB instead of 56 dB).
- ffmpeg alimiter defaults to level=on (auto-normalises, raised a -15.8 LUFS mix to -13.9): use alimiter=...:level=disabled. h264_nvenc with -cq and -b:v 0 ignored maxrate (~100 Mbps at 4K): use -rc vbr -b:v 28M -maxrate 42M -multipass fullres (~2.2x real time, 28 Mbps).
- Measure loudness per song before joining; match all to the same LUFS with gain (plus a gentle compressor only for wide dynamics).

## Compilation assembly by stream copy (20 Dec 2026, Ultimate Christmas, 16 films)
- Cutting a stream copy with `-ss` plus `-t` pulls in extra B-frames (the cut follows decode time). Cut keyframe to keyframe with `-frames:v N`; re-encode the short head and tail only when a fade is needed (same x264 settings; films with other settings, e.g. ref 2 / CRF 17, must be re-encoded whole).
- Plan offsets in frames (frames/30), not in rounded milliseconds, or captions and chapters drift by up to a frame.
- To check a join, extract frames to PNG separately and compare them; the psnr filter on two seeked inputs pairs neighbouring frames when pts differ by a few ms and gives false alarms. Delete the old PNGs first or a failed extract gives a false "inf".
- Add a 0.005 s bias to probe seeks: concatenated pts sit about 3 ms below nominal.

## Ep 68 A Little Better Every Day: number badge with names (21 Dec 2026)
- The server stores only 3-element `number_cues` ([t0, t1, n]); the badge text for names/colours (ONE · MONDAY) is added in `captions.js` by title (`DAYS67`), opt-in, so earlier films render the same.
- A parallel session can take the next episode id while you build: read `/api/episodes` and `logs/budget/` before `setup-episode*.mjs`; ep 67 became Five Little Stars, this film is ep 68 (folders renamed before the first render).

## Budgeted diagnostic render and an empty cache (21 Dec 2026, ep 67)
`preview.mjs <ep> --draft --shots 1,8` on a new episode (no shot cache) rendered ALL 61 shots (full-length draft, 4929 frames), because only cached shots were skipped. Fixed: for a budgeted `--draft` with `--shots`, uncached shots outside the list are skipped. The clip then holds only the listed shots; the counted diagnostic seconds stay correct.

## Ep 69 v2 (22 Dec 2026): a diagnostic clip after an engine change poisoned the preview cache
- Measured: after the v2 engine rewrite, `preview.mjs 69 --draft --shots 13,31,41,45` rendered those 4 shots and wrote the cache index with the NEW build and direction hashes while the other 53 cached shots were still v1 renders (files dated 22:31-22:35). The full `preview.mjs 69 --feedback ...` then saw "unchanged" and reused all 57 (shots_rendered 0, took 31 s): preview-v2.mp4 was 53 shots of v1.
- Rule: after any engine, asset or direction change, the full delivered preview runs with `--force` (or the cache is cleared first); a `shots_rendered: 0` or a took_s far under the last full render is a failed preview, never a delivery. Tool fix to make: a `--shots` diagnostic must not stamp the index build/direction for shots it did not render.

## Ep 67 4K (22 Dec 2026)
- 4K of a directed 70-shot film, 6161 frames, took about 14 minutes on the GPU PC (12-15 frames/s with 3-4 browsers, 7 near the end), encode 3 minutes, `finish.mjs` 2 minutes.
- First run (job 211) turned not-running at 28% and every later piece was refused ("This export is not running"), so the whole job and its frames were discarded; cause not found (server not restarted). Check `curl /api/episodes/<ep>` renders while it runs and restart the whole export; do not wait for the log to end.
- The private preview server (`vite preview` on its own build) can drive the export: `STUDIO_URL=http://localhost:5231 node tools/render/export-segments.mjs 67 4k 600`; it proxies the API to the studio.
- `thumbnail-style.mjs` defaults to a 4K source crop: for a 1920x1080 frame pass `--crop 1920:1080:0:0`.
- PUBLISHING.txt tags: count with YouTube's rule (+2 per multi-word tag, +1 per comma) and trim to 500; 36 tags counted 695.

## Ep 69 permanent learnings: render integrity (user, 22 Dec 2026, permanent learning update after ep 69 V4 "Perfect"; canonical text: other files point here)
- **EP69-L14 Keep the light integrity checks.** Blank frames (fades excluded), lens inside geometry, missing required assets, wrong visibility flags, ground or fabric flicker (coincident surfaces), lost attachments, severe body intersections and broken framing are found with the existing deterministic tools (check-all.mjs, the per-episode lens and clearance probes such as projects/ep69-*/v2check.mjs, finish.mjs dark-second scan). A passing box test is not proof that meshes never touch; say so in the report.

## Old build behind a working server, and stale shots (22 Dec 2026, start-project tests)
- The shared server on :5175 ran a build of 13 Dec: ep 69 rendered as an empty field, exit 0, no error, no blank frame. `tools/start/look-sheet.mjs` now reports SAME PICTURE when different shots look alike. Use `STUDIO_URL=http://localhost:5173` or a fresh build.
- `preview.mjs --shots` stamped the whole cache as current, so unchecked old shots were reused in the next full preview (ep 69 preview-v2, 53 shots). A partial run now keeps the old stamps and the next full run compares every shot.

## Ep 70 4K (22 Dec 2026): the title and the greeting are NOT in the preview
Tags: final, export.
- The preview shows only lyrics. The final also draws the title card (0 s to `title_seconds`), the end greeting (last `end_seconds`) and the watermark. On ep 70 the standard centred card would have covered Granny Mae's face in the opening and every face in the farewell the user had just approved.
- Rule: before `export-segments`, draw `window.__drawOverlay` at 3 title times and 4 greeting times on frames of the approved preview (script `overlay-check.mjs` in the ep 70 folder, about 20 s) and look only for covered faces. If one is covered, add the film to `CARD_CORNER` in `client/src/engine/captions.js` (centre x, top y, scale), opt-in by title; the other films stay identical (hash compare of 12 frames).
- Better: plan it. The first and last shots leave a free top corner of about 32% x 28% of the frame for the lettering.
