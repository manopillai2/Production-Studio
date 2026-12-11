# Bunny Meadow Stories (Tamil): folder map

This workspace is separate from the rhyme productions. It has its own code folder, rules and learnings.

| Path | What it holds |
|---|---|
| `RULES.md`, `LEARNINGS.md`, `README.md` | Rule book, lessons, how the engine runs |
| `stories/` | REAL stories only (one folder each: `input/`, `work/`, `out/`). Empty until the first real story. This is the only folder the dashboard reads. |
| `characters/` | Locked cast looks reused across stories (`cast.json`, sheets) |
| `style/` | Narrator profile (`voices/arun.json`), style, spoken-Tamil guide, approved Scene 1 audio |
| `config/` | Speech engine and director settings |
| `engine/` | The code (Node + Python). Shared with nothing in the rhyme app |
| `vendor/`, `.venv*` | Third-party model code and Python environments (git-ignored, local) |
| `tests/old-stories/` | All earlier experiment stories (arun-scene1 ... test-01). Kept, never used by the dashboard |
| `tests/desktop-leftovers/` | Files that were on the Desktop (comparisons, samples, the author's reference recording `povpanam`) |

## What is shared with the rhyme project (documented on purpose)
* `tools/local-ai/imagegen.mjs` (local picture tool) is only called, never changed.
* `tools/dashboard/server.mjs` reads `stories-ta/stories/` (read-only); `tests/` is outside that path, so test work never appears on the dashboard.
* `registry/RHYME-STATUS.md` is for rhymes only; stories are never added to it.
* Machine-wide: ffmpeg, ComfyUI + FLUX, the GPU.
