# SceneEngine hooks for Santa7Stage (ep 4)

Opt-in: only shots with `setting.santa7` use the new stage. Two edits in `client/src/engine/SceneEngine.js`.

1. Import (with the other stage imports, near line 24-41):

```js
import { Santa7Stage } from './Santa7.js';
```

2. Stage chain (about line 435): put this branch FIRST, before the `bells4` test, keeping the rest of the chain unchanged:

```js
const glow = shots.some((s) => s.setting?.santa7) ? await Santa7Stage.create(Object.fromEntries(assets.map((a) => [a.name, a]))) : shots.some((s) => s.setting?.bells4) ? ... (existing chain)
```

3. Registration (about line 438): no change needed if every Santa shot carries `glow: true` (the existing `s.setting?.glow` test registers it). If a shot should not carry `glow`, add `|| s.setting?.santa7` to that `if (glow && (...))` line.

## Flags every ep 4 shot must carry

`setting: { glow: true, santa7: true }` (plus the usual `card_id`-free glow settings). Camera goes in `shot.camera.glow = { from, look, to, look2, fov, fov2, follow, delay, move }`; `follow` is `'sleigh'`, `'deer'`, `'girl'`, `'boy'`, `'mommy'` or `'santa'`. Following shots must set `start_override` to their song time (the stage reads `shot.start_override + u`). Lighting: leave `lighting.cine`/`grade` unset; the stage supplies them through `lightKeys(t)` (the engine reads `lighting.cine` and `lighting.grade` per shot, so the direction layer should copy `stage.lightKeys(t)` or leave it to the stage).

Assets required by name: `Glow Girl`, `Glow Boy`, `Glow Mommy`, `Meadow Santa`; the reindeer is loaded from `DEER_URL` (card 168 rig).
