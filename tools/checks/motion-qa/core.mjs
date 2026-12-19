// The 26 core bones every adapter reports (ARCHITECTURE.md clip format order; Mixamo-style names).
export const CORE = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand',
  'RightHand', 'LeftHandIndex1', 'RightHandIndex1', 'LeftHandThumb1', 'RightHandThumb1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot',
  'RightFoot', 'LeftToeBase', 'RightToeBase'];
export const BI = Object.fromEntries(CORE.map((b, i) => [b, i]));
