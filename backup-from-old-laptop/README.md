# Backup from old laptop (episodes 17 to 34)

Everything needed to rebuild the videos for episodes 17 to 34 on the new server.
**No videos are stored here** (4K and preview files are too large and can be rendered again).

## What is in this folder
| Folder | Content |
|---|---|
| `songs/epNN/` | The original song mp3 for each episode (17, 18-20, 21, 24, 25-28, 33, 34) |
| `projects/<project>/` | Direction scripts, shot libraries, cue sheets, timing/beats/words/singers json, QA and rework reports, handoffs, state files. Large regenerable files left out (see below) |
| `database/studio-snapshot.sqlite` | Full copy of the studio database (episodes, cast, lyrics, shots, scene shots, captions, asset cards) taken 5 Dec 2026, including the latest changes that were still in the WAL file |

## Episode map
| Episodes | Title | Song | Project folder |
|---|---|---|---|
| 17 (32 = version 2) | Mira and Mango: Playground Party! | `songs/ep17` | `projects/ep17-playground-party` |
| 18, 19, 20 (31 = Starlight v2) | My Little Home (and Golden Day, Starlight Show) | `songs/ep18`..`ep20` | `projects/ep18-20-my-little-home` |
| 21, 22, 23 (30 = v4) | What's Beneath the Christmas Tree? | `songs/ep21` | `projects/ep21-23-christmas-tree` |
| 24 (and Bunny and Robin ep 29/40) | Orange Peel Prayer | `songs/ep24` | `projects/ep24-orange-peel-prayer` |
| 25, 26, 27, 28 | Little by Little, Watch It Glow! (v1 to v4) | `songs/ep25`..`ep28` | `projects/ep25-27-little-by-little` |
| 33 | Where Is Santa? | `songs/ep33` | `projects/ep33-where-is-santa` |
| 34 | Ring Your Little Bells | `songs/ep34` | `projects/ep34-ring-your-little-bells` |

## Left out on purpose (regenerate on the new server)
- All videos: `.mp4` previews, 1080p and 4K exports.
- Synth stems and per-word TTS clips (`*.wav`, `*.f32`) and the demucs `stems/` folders of ep 33 and 34. Re-run the `music/*.py` / `*.sh` scripts in each project (`analyse.sh`, `transcribe.py`, `beats.py`, `singers.py`) to make them again from the song mp3.
- Secrets (`storage/secrets.json`): re-enter API keys in Connections on the new server.

## How to restore (new server)
1. `git pull` this branch, then `cd server && npm install`, `cd ../client && npm install`.
2. Stop the server. Copy `backup-from-old-laptop/database/studio-snapshot.sqlite` to `storage/studio.sqlite` (delete any `studio.sqlite-wal` / `-shm` first). The repo's own `storage/` already holds the images, cards, world and song media; the songs are also here in `songs/` in case something is missing in `storage/media/episode/<N>/`.
3. Start the server (`cd server; npm start`) and open the app. Episodes 17 to 34 should be listed.
4. Install ffmpeg, Python 3.11 (+ the packages the music scripts import) and the browser used by the renderer.

## Prompt to give Claude on the new server
> Read `backup-from-old-laptop/README.md`, `docs/WORK-IN-PROGRESS.md` and `docs/learnings/INDEX.md`. Restore the database from the snapshot, check that episode N loads with its song, lyrics and shots, regenerate any missing music analysis files for it from the song, then render a low-quality preview with `node tools/render/preview.mjs N`. I approve and ask for 4K for these episodes: <list>. After the preview looks right, run `node tools/render/export-segments.mjs N 4k 600`, then the release gate and thumbnails (skill `export-4k`).

Rules from `CLAUDE.md` still apply: a preview first, 4K only when you state in your own message that you approve it and want 4K.
