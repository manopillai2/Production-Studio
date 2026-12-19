// Motion QA thresholds: reference human values (with sources, docs/animation/QA.md) and the per-character calibration from proportions.
// Every number that decides a severity lives here, so the calibration table in QA.md can be checked against the code.

export const VERSION = 1;
export const FPS = 30;
export const G = 9.81;

/** Joint range of motion (degrees): AAOS normal values (Greene & Heckman 1994), Norkin & White "Measurement of joint motion" 5th ed. */
export const ROM = {
  elbowFlex: 150, kneeFlex: 140, hipFlex: 125, hipExt: 30, hipAbd: 45, hipAdd: 30,
  shoulderExt: 60, shoulderElev: 180, wrist: 80, ankleDorsi: 40, anklePlantar: 50, // dorsiflexion: weight-bearing lunge norm 35-45 deg (Bennell 1998); AAOS non-weight-bearing 20
  spineFlex: 80, spineExt: 30, spineLat: 35, spineRot: 45,
  neckFlex: 50, neckExt: 60, neckLat: 45, neckRot: 80,
};
/** degrees past a range limit for medium / high / critical */
export const ROM_SEV = [0, 10, 25];

export const T = {
  // feet (planted = the heel or toe point within contactH of the ground)
  contactH: 0.005, // m: the audit's 5 mm planted band (ROOT-CAUSES 3.2)
  slide: { medium: 0.005, high: 0.015, critical: 0.05, peakCritical: 0.5, toe: 0.01 }, // m travel per stance (user: 5 mm / stance), m/s
  float: { min: 0.01, max: 0.06, dur: 0.3 }, // m height of a stationary foot that should be planted, s
  penetration: { medium: 0.01, high: 0.03, critical: 0.05, dur: 0.2 }, // m below the ground
  // balance
  comOutside: { medium: 0.02, high: 0.05, dur: 0.3 }, supportH: 0.03, // a foot within 3 cm counts as support (a hover is reported as floating-feet) // m outside the support polygon while standing
  bendLean: 12, hipBackRatio: 0.1, // deg trunk lean; hips-back / chest-forward ratio below this = no counterbalance
  // knees and elbows
  valgus: { medium: 10, high: 20, minFlex: 10 }, // deg frontal-plane knee angle (Hewett 2005 ~8-12 deg dynamic valgus is a risk sign)
  hyperext: 3, // deg the knee bends backward
  elbowLock: 8.0, // deg: a straight arm at or below this flexion counts as locked (the v1 IK clamp is 7.26)
  minDur: 0.2, // s: shorter windows are not reported (one-off frames)
  staticElbowWalk: 4, staticElbowStand: 2, staticStandDur: 10, // deg range; s
  // shoulders: clavicle elevation >= k * (arm elevation - 30 deg) when the arm is above 70 deg (scapulohumeral rhythm 2:1, Inman 1944)
  clavicle: { armAbove: 70, k: 0.15, dur: 0.3 },
  // walking
  walkSpeed: 0.12, walkMinDur: 1.5, // m/s root speed that counts as walking, s
  cadence: { high: 1.35, medium: 1.2, low: 0.7 }, // ratio to the Alexander prediction
  strideNormal: [0.55, 0.8], froudeNormal: [0.1, 0.4], // step / leg band, applied at normal-walk Froude numbers
  cadenceSlope: 0.15, // d ln(cadence) / d ln(speed) below this over >= 1.4x speed range = constant cadence (human ~0.4)
  pelvisYaw: 3, swayRatio: 0.15, // deg p-p while walking; lateral pelvis p-p / step width
  armSwing: { corr: 0.3, ampLow: 0.08, ampHigh: 0.9 },
  trunkCounter: 0, // corr(pelvis yaw, chest-vs-pelvis yaw) must be below this while walking
  // contacts
  grip: { medium: 0.03, high: 0.06, critical: 0.10 }, // m palm to contact point while holding (user: <= 3 cm)
  hover: { min: 0.01, max: 0.06, dur: 0.5, speed: 0.15, rim: 0.03 }, // m, s, m/s, m (the manger)
  carryElbow: 45, // deg: a cradling arm is bent 60-110 deg; below this the forearm is a straight bar
  // discontinuities
  pop: { high: 25, critical: 45 }, // deg per frame (30 Hz) of any core joint
  spike: { ratio: 3, floor: 150, minDelta: 8 }, // ang. speed > ratio x local median + floor (deg/s) with a jump >= minDelta deg
  accel: { medium: 2.0, high: 4.0 }, // m/s^2 root horizontal (gait initiation peaks ~1-1.5 m/s^2, Jian et al. 1993)
  head: { high: 300, critical: 600, shift: 40, shiftAmp: 15 }, // deg/s; gaze shift detection
  // idle and gestures
  idle: { minWin: 12, lagMin: 1, lagMax: 8, corr: 0.8, minStd: 0.005, frozenSpeed: 0.01, frozenDur: 3 },
  gesture: { speed: 0.3, minDur: 0.25, gap: 0.3, perMin: 12, win: 30, syncDt: 0.15, syncCorr: 0.8 },
  // gaze
  eyeContact: { angle: 15, dur: 0.5 }, lens: { angle: 5, dur: 1.0 },
  // garments
  hem: true,
  // merging of raw events into records
  mergeGap: 0.5,
};

/** per-character calibration from proportions (dynamic similarity: Alexander 1984, "The gaits of bipedal and quadrupedal animals") */
export function calibrate(c) {
  return {
    leg: c.leg, arm: c.arm,
    /** predicted step length (m) and cadence (steps/s) at speed v: stride/leg = 2.3 Fr^0.3, Fr = v^2 / (g leg) */
    step: (v) => 1.15 * c.leg * Math.pow(Math.max(1e-4, (v * v) / (G * c.leg)), 0.3),
    cadence(v) { return v / this.step(v); },
    froude: (v) => (v * v) / (G * c.leg),
    stepWidth: 2 * c.hipX,
  };
}

export const SEVERITIES = ['critical', 'high', 'medium', 'low'];
export const rank = (s) => SEVERITIES.indexOf(s);
