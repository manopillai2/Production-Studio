// Studio motion package v2 (CANDIDATE, not yet approved). Same interface as v1; anything not changed is v1's own code.
export const VERSION = 'v2';
export { LabCast, FPS } from './Lab.js';
export { MASKS, nl, pickClip, Route, measureRows } from '../v1/Lab.js';
export { gaitSpec, clipGait, kneeTarget } from '../v1/Gait.js';
export * from '../v1/Hands.js';
export { Gaze, HEAD, EYE, rigidUnderCover } from '../v1/Gaze.js';
export { PRESET, makeExpr, faceWeights, applyFace, moodAt, mouthOpen, singMouth } from '../v1/Face.js';
export * from './Profiles.js';
export * from './Legs.js';
export { MotionCast } from './Cast.js';

// Capability skills (objects, posture, dance, run and jump, rides, emotions). All candidate, awaiting visual approval.
export * as contact from './skills/contact.js';
export * as props from './skills/props.js';
export * as posture from './skills/posture.js';
export * as dance from './skills/dance.js';
export * as jump from './skills/jump.js';
export * as rides from './skills/rides.js';
export * as emotion from './skills/emotion.js';
