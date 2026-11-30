---
name: direct-shots
description: Build or change the shot direction of a rhyme so actions match the lyric words.
---
1. Read `docs/learnings/scenes.md` headings, then only the relevant sections; `movement.md` for gestures, contact or pets.
2. Copy the closest `projects/*/direction.mjs` into this project as a starting point.
3. Time each action to its lyric word. Gestures in medium or full shots. Named object fully in frame. Characters face what they play with.
4. Move shots to the song, never the song to the shots. One person's tasks must not overlap; toddlers reach below chin height.
5. Apply the direction (run the script with the server on port 5175), then check preview frames with `tools/preview/shots.mjs`.
6. If the engine cannot do something, use `engine-change`. Next: the `qa-runner` agent, then `visual-review`.
