// The motion foundation for every episode. NEW episodes get the latest approved stable version automatically; a DELIVERED
// episode is pinned in locks.json (tools/motion/lock.mjs writes it at delivery) and keeps that version for re-renders.
//   const motion = await loadMotion('ep65-my-song');
import stable from './stable.json' with { type: 'json' };
import locks from './locks.json' with { type: 'json' };

const VERSIONS = { v1: () => import('./v1/index.js'), v2: () => import('./v2/index.js') };
export const STABLE = stable.stable;
export const versionFor = (episodeKey) => locks[episodeKey]?.motion || STABLE;
/** options.version: a candidate version, for Motion Lab clips only; episodes pass the key alone */
export function loadMotion(episodeKey, { version } = {}) {
  const v = version || versionFor(episodeKey);
  if (!VERSIONS[v]) throw new Error(`motion: version ${v} is not registered`);
  return VERSIONS[v]();
}
