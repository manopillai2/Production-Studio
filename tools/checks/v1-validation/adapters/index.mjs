// V1 validation adapters: one per stage family (node, no browser) plus the page runtime fallback (needs the studio server).
// Order matters: the first node adapter whose matches(shots) is true poses the film; otherwise the page runtime is used.
import * as manger61 from './manger61.mjs';

export const ADAPTERS = [manger61];
export const pick = (shots, forced) => (forced ? ADAPTERS.find((a) => a.id === forced) : ADAPTERS.find((a) => a.matches(shots))) || null;
