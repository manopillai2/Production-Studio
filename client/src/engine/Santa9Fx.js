// "Where Is Santa?" V7 (ep 42): effects layer of the Santa9 stage. Opt-in (only the santa9 builder imports it); nothing here touches
// SceneEngine, Santa2..8 or the real set.
//  - installFx(stage, THREE) -> { update(t, camera) }: the Frost-Frame Dream (overlay + dream sky, Santa9Fx-dream.js) and the reindeer
//    decorations on the reindeer's bones and the sleigh rail (Santa9Fx-deer.js). Call update(t, camera) every frame after stage.pose().
//  - frostTexture(): frost-fern texture for the real window glass (Santa9Fx-frost.js).
import { installDream, frostAt, skyAt, DREAM } from './Santa9Fx-dream.js';
import { installDeerDecor, measureDecorClip } from './Santa9Fx-deer.js';
import { frostTexture } from './Santa9Fx-frost.js';

export { frostTexture, frostAt, skyAt, DREAM, measureDecorClip };

export async function installFx(stage /* , THREE */) {
  const dream = installDream(stage);
  const deer = installDeerDecor(stage);
  return {
    dream, deer,
    /** t = song time (s); camera = the live camera. Pure function of t. */
    update(t, camera) { dream.update(t, camera); deer.update(t); },
  };
}
