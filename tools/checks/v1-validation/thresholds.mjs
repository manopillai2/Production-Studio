// V1 validation thresholds. Every number that decides a severity lives here; the README gives the source or rationale of each
// ("ref" = published reference value; "studio" = a studio calibration, stated as such). Change a number here and in the README together.
export const VERSION = 1;
export const DEFAULT_FPS = 24; // the films' own frame rate: every rendered frame is sampled

/** age classes by standing height (m) when the adapter does not say: toddler < 0.95 m (~1-3 y), child < 1.45 m, else adult */
export const ageOf = (height, declared) => declared || (height < 0.95 ? 'toddler' : height < 1.45 ? 'child' : 'adult');

export const MOVE = {
  walkSpeed: 0.15, walkMinDur: 1.0, smoothS: 0.25, // m/s root speed (0.25 s mean) that counts as walking; s
  stepRatio: { lowMed: 0.75, highMed: 1.33, lowHigh: 0.6, highHigh: 1.6 }, // measured / Froude-predicted step (Alexander 1984)
  cadence: { // steps per second, absolute bands at a normal walk (ref: Perry & Burnfield 2010 adult 105-120/min; Sutherland 1980 1-3 y 154-176/min, 7 y ~144/min)
    adult: [1.4, 2.2], child: [1.8, 2.9], toddler: [2.2, 3.4], slack: 0.15, // fraction outside the band before high
  },
  playRate: { med: 0.10, high: 0.25 }, // |time scale - 1| of captured locomotion (studio: >10% time-warp of gait reads as fast-forward)
  routeK: { med: 0.10, high: 0.25 }, // |route / captured distance - 1| (stride stretched or squeezed)
  scaledCv: 0.04, scaledSpeedRange: 1.3, // step length CV across walks below this while speed varies >= 1.3x = speed-scaled capture (ref: step grows ~v^0.5, Grieve & Gear 1966)
  pelvisYaw: { med: 4 }, // deg p-p transverse pelvic rotation while walking (ref: Perry ~8-10 deg total)
  pelvisList: { med: 2 }, // deg p-p frontal pelvic obliquity while walking (ref: Perry ~8 deg total)
  bob: { med: 0.015 }, // vertical hip excursion p-p / leg length (ref: ~5% of leg, Gard & Childress 1997)
  sway: { med: 0.15 }, // lateral pelvis p-p / step width (weight transfer onto the stance foot)
  transferCorr: 0.3, // corr(lateral pelvis offset, stance side) while walking
  swingKnee: { med: 45, high: 30 }, // deg peak knee flexion in swing (ref: ~60 deg, Kadaba 1990; < 40 deg = stiff-knee gait)
  turnRate: { med: 120, high: 200, dur: 0.2 }, // deg/s root heading (ref: Hase & Stein 1999 step turns ~90 deg in 1-1.5 s; studio MOVE-02 95 deg/s planner)
  crouch: { drop: 0.2, knee: 50, minDur: 0.4, corr: 0.7 }, // hip descent / leg, deg knee flexion at the bottom, s descent, corr(hip height, knee)
  unison: { corr: 0.9, win: 3, step: 1 }, // corr of two people's limb-speed signals over 3 s windows (studio, motion.mjs used 0.92)
  lockstep: { dt: 2, steps: 6 }, // frames between two walkers' foot strikes, consecutive strikes
  idle: { minWin: 10, lagMin: 1, lagMax: 6, corr: 0.85 }, // s, s, s, autocorrelation of standing motion (studio; motion-qa 0.8)
};

export const FEET = {
  contact: 0.02, // m: the lower of heel/toe within 2 cm of the floor counts as planted (calibrated rest heights)
  perFrame: { med: 0.005, high: 0.012 }, // m per 24-fps frame of the planted anchor (12 / 29 cm/s)
  perStep: { med: 0.010, high: 0.015, critical: 0.05 }, // m largest drift of the planted point from where it planted, per stance (studio gate 1.5 cm, user 5 mm ideal)
  spin: { med: 10, high: 20 }, // deg yaw of a flat planted foot during one stance
  swingSpeed: 0.35, // m/s: a low foot moving faster than this (1.5 cm per 24-fps frame, sustained) is swinging, not planted; ends the stance
  skateRatio: 0.02, // share of planted frames sliding faster than perFrame.med: report; > this = medium
  minStance: 3, // frames
};

export const CLIP = {
  ground: { med: 0.015, high: 0.03, frames: 2 }, // m below the floor (gate: 1.5 cm solids, 2 cm floors)
};

export const ATTACH = {
  grip: { med: 0.015, high: 0.03, critical: 0.06 }, // m palm to grip point while held (user: <= 3 cm)
  lag: { corr: 0.8, minSpeed: 0.05 }, // object velocity vs palm velocity: best lag != 0 frames at corr >= 0.8 (update-order bug)
  slip: { med: 0.03 }, // m p-p change of the palm-object distance during one hold
  float: { med: 0.015, high: 0.03, dur: 0.25 }, // m object bottom above its support, unheld
  sunk: { med: 0.015 }, // m object bottom below its support, unheld
  teleport: 0.5, // m in one frame, unheld, outside a cut
  snap: 0.01, // m object jump in the 2 frames after a release
  babyHead: { med: 0.08, high: 0.12 }, // m nearest supporting forearm/palm to the baby's head while carried
  babyPalm: { med: 0.06 }, // m each palm to the swaddle surface while carried
};

export const GAZE = {
  hitEye: 12, hitHead: 20, // deg: gaze (eye if measured, else head) within this of the declared target
  settle: 0.8, // s after a target key before a hit is expected
  hitRate: { med: 0.8, high: 0.6 }, // share of settled target frames
  latency: { med: 1.0, high: 1.5 }, // s to reach the target after a switch (ref: eye-head gaze shifts 0.2-0.8 s, Freedman 2008)
  eyeRange: { med: 30, high: 40 }, // deg eye-in-head (ref: comfortable < 20-25, limit ~50, Guitton & Volle 1987)
  neckYaw: 80, // deg head vs chest (AAOS cervical rotation)
  headSpeed: { high: 300, critical: 600 }, // deg/s outside cuts (motion-qa)
  shake: { amp: 3, rate: 1.5, dur: 1.5 }, // deg reversal amplitude, reversals/s, s (studio: "unnecessary head shaking")
};

export const ANIMALS = {
  contact: 0.02, sink: 0.015, floatDur: 0.25, sinkFrames: 2, // m, s
  minPlanted: 2, // feet on the ground while walking (ref: walk duty factor > 0.5, Hildebrand 1965)
  // resting breaths per minute (ref: Merck Veterinary Manual; WHO newborn 30-60); cartoon tolerance x0.5 .. x2
  breath: { dog: [10, 35], cat: [20, 30], cow: [26, 50], sheep: [16, 34], baby: [30, 60], bird: [20, 40], tol: [0.5, 2], minAmp: 1e-4 },
  headYaw: { dog: 90, cat: 100, cow: 70, sheep: 70, bird: 160 }, // deg head vs body (studio limits from reference video; no clean ROM data)
  headSpeed: { dog: 250, cat: 300, cow: 150, sheep: 180, bird: 600 }, // deg/s
  staticWin: 6, staticHigh: 15, staticStd: 1.0, // s, s, deg head yaw/pitch std in a window
  reactPerMin: 1, reactAmp: 15, // events per awake minute; deg head shift
};

export const FACE = {
  blinkClosed: 0.6, blinkMin: 0.07, blinkMax: 0.5, // closure, s (ref: blink 0.1-0.4 s, Caffier 2003)
  rate: { adult: [6, 35], child: [4, 30], toddler: [3, 30], infant: [0.5, 15] }, // per awake minute (ref: Bentivoglio 1997 17/min rest; Zametkin 1979 children lower; Bacher & Smotherman 2004 infants)
  maxGap: { adult: 15, child: 20, toddler: 25, infant: 120 }, // s awake without a blink
  syncShare: 0.4, syncDt: 0.1, // blinks of two people within 0.1 s
  frozen: { win: 8, high: 20, eps: 0.02 }, // s, s, summed |d weight| per second
  exaggerated: 0.9, // any expression weight
  lip: { lead: 0.125, lag: 0.045, corr: { med: 0.5, high: 0.3 }, maxLag: 0.3, coverage: 0.7, voiced: 0.2, openMin: 0.1 }, // ITU-R BT.1359: audio after picture 125 ms, before 45 ms
  closedMouth: 0.05, // jaw/visemes of a non-singer (check.mjs gate)
};

export const CONTACT = {
  hover: { med: 0.015, high: 0.03 }, // m palm surface to the touched surface while a contact is declared
  inside: { med: 0.015, high: 0.03 }, // m palm surface inside the touched object (suspected; the clipping gate confirms)
  palmHalf: 0.012, // m palm half thickness at 1.6 m height (scaled by height)
  onsetSpeed: 0.5, // m/s palm speed when a contact begins (ref: reach-to-grasp velocity ~0 at contact)
  handover: { gap: 0.03, overlap: 0.15 }, // m, s
  nearFree: { min: 0.005, max: 0.03, dur: 0.5 }, // undeclared hand this close to an object for this long = hovering
  hug: 0.03, // m torso gap
};
