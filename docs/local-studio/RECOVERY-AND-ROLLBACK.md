# Recovery and rollback

## Checkpoint of 7 Dec 2026
`C:\Users\manop\Desktop\Projects\Bunny Meadow Backups\2026-12-07-18-31-52` (folder name is UTC). 3,713 files, 7.67 GB:
`storage`, `storage-ep41`, `backup-from-old-laptop`, `assets`, `projects`, `repo.bundle`, `db-snapshots/`, `manifest.json`.

- Make a new one: `node tools/studio/backup.mjs` &nbsp; Re-check one: `node tools/studio/backup.mjs --verify "<folder>"`
- **Same drive as the project.** It protects against mistakes, not disk failure. Copy it to another drive.
- API key files are not in it: re-enter keys after a restore.
- Databases: restore from `db-snapshots/` (consistent), not from the plain copies.
- Code: `git clone repo.bundle restored`.

## Databases (do not merge without a tested migration and the owner's approval)
| File | Projects | My World items | Meshy calls |
|---|---|---|---|
| `storage/studio.sqlite` (live) | 6 | 13 | 0 |
| `storage-ep41/studio.sqlite` | 32 | 101 | 1,914 |
| `storage/studio.branch-full.sqlite` | 31 | 101 | 1,914 |
| `backup-from-old-laptop/database/studio-snapshot.sqlite` | 31 | 101 | 1,914 |

## The 571 "deleted" tracked files
All 571 exist under `storage/media-full-original/` (checked by relative path). Nothing is lost. **Do not stage them**
(`git add -A` or `git add storage` would record the deletions).

## Removing what this work installed
| What | Remove |
|---|---|
| ComfyUI + FLUX (about 20 GB with the archive) | delete `tools/local-ai/comfy/` |
| MPFB | Blender > Preferences > Get Extensions; then `%APPDATA%\Blender Foundation\Blender\5.3\extensions\.user\blender_org\mpfb` |
| MPFB packs and built test characters | delete `tools/local-ai/bin/` |
| Background-remover patch | `git checkout hy3dgen/rembg.py` inside `tools/local-ai/Hunyuan3D-2` |
| glTF validator | `npm uninstall gltf-validator` |
