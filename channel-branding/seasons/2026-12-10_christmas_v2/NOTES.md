# Christmas v2 (10 Dec 2026): five different designs, each with a banner (2560x1440) and a profile picture (800x800 circle)
All five reuse the approved art (3D Pip emblem, the brand wordmark cut from the approved banner, the dark lockup) and add a Santa hat on Pip, "Merry Christmas!" in Fredoka Bold (brand font, OFL), snow and festive scenery. Nothing from Hunyuan3D or BRIA. Not uploaded.

| Folder | Idea |
|---|---|
| A-song-tree | Snowy meadow; Pip's music notes become ornaments trailing to a Song Tree; sledge of presents |
| B-snow-globe | Pip inside a snow globe on the meadow, mini globes on the right, red "Merry Christmas!" ribbon, string lights |
| C-gift-pop | Pip pops out of a big gift box, gold ribbon streams under the wordmark, gift tag greeting, present pile |
| D-starry-night | Night sky, aurora, moon with Santa's sleigh, cosy cabin, glowing flowers; uses the approved dark lockup |
| E-candy-meadow | Candy-cane gates, frosted pink and mint hills, lollipop garden, gingerbread friends, striped profile ring |

`contact-sheet.png` shows all five with the phone / safe-area crop and the profile at 200, 98 and 36 px.
Layout: wordmark and Pip stay inside YouTube's safe area (1546x423 centre). Files are under 1 MB (YouTube limit 6 MB).
Rebuild: `tools/local-ai/.venv/Scripts/python.exe tools/brand/christmas-v2.py [A B C D E]` (code in tools/brand/xmas_kit.py, copies here).
To make one live: `node channel-branding/set-current.mjs christmas_v2/B` (any unique part of the name works, e.g. `snow-globe`).
Status: first drafts made without Blender (Pillow + the approved Pip art). The Opus director's richer Blender-built concept is in `projects/brand-christmas-banner/DIRECTION-PLAN.md` if you want to go further.
