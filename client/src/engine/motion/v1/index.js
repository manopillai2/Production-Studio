// Studio motion package v1: the only import an episode needs. See docs/animation/MOTION-SYSTEM.md.
export const VERSION = 'v1';
export * from './Lab.js';
export { gaitSpec, clipGait, kneeTarget } from './Gait.js';
export * from './Hands.js';
export { Gaze, HEAD, EYE, rigidUnderCover } from './Gaze.js';
export { PRESET, makeExpr, faceWeights, applyFace, moodAt, mouthOpen, singMouth } from './Face.js';
export * from './Profiles.js';
export { MotionCast } from './Cast.js';
