import { gaitSpec as spec } from '../../../client/src/engine/motion/v1/Gait.js';
import { resolveCast } from '../../../client/src/engine/motion/v1/Profiles.js';
import { CARDS } from '../fixtures/ep64v2.mjs';
export * from '../../../client/src/engine/motion/v1/Gait.js';
export const GAIT = resolveCast(CARDS);
export function gaitSpec(name, sp, lib) { return spec(name, sp, lib, GAIT[name]); }
