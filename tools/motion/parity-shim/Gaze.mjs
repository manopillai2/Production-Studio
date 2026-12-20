import { Gaze } from '../../../client/src/engine/motion/v1/Gaze.js';
import { gazeCast } from '../fixtures/ep64v2.mjs';
export * from '../../../client/src/engine/motion/v1/Gaze.js';
export class Gaze64 extends Gaze { constructor(stage, tables) { super(stage, { ...tables, cast: gazeCast }); } }
