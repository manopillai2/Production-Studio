// Ep 64 v2 data as the package takes it (copied from the delivered Twinkle64V2 files; used only by the parity test).
export const EXPR = {
  // Teo (PLAN-B 3: shy, brave, carer, proud, asleep; sleepiness by droop and long blinks, never by lowered lids while he sings, eyes >= 85 % open)
  teo: [[0, 'curious'], [3.0, 'wonder'], [7.0, 'calm'], [10.9, 'tender'], [15.62, 'wonder'], [17.8, 'tender'], [23.28, 'calm'], [40.3, 'joyful'], [43.34, 'tender'], [45.3, 'joyful'], [47.0, 'curious'], [56.5, 'tender'], [62.5, 'wonder'], [65.0, 'wonder'], [69.0, 'curious'], [75.52, 'tender'], [81.2, 'tender'], [87.16, 'calm'], [93.52, 'curious'], [98.0, 'joyful'], [104.6, 'curious'], [107.6, 'wonder'], [112.0, 'joyful'], [115.4, 'wonder'], [120.04, 'joyful'], [132.7, 'wonder'], [138.24, 'joyful'], [144.42, 'joyful'], [149.9, 'tender'], [154.0, 'sleepy'], [159.9, 'tender'], [162.36, 'tender'], [174.64, 'tender'], [180.0, 'sleepy'], [186.0, 'tender'], [191.96, 'sleepy'], [198.1, 'sleepy'], [199.2, 'calm'], [201.18, 'tender'], [205.3, 'wonder'], [209.0, 'tender'], [218.08, 'wonder'], [224.14, 'tender'], [230.22, 'tender'], [234.76, 'joyful'], [237.04, 'sleepy'], [240.5, 'sleepy']],
  // Granny (listener, never sings, closed warm smile)
  granny: [[0, 'tender'], [0.8, 'joyful'], [2.4, 'tender'], [11.52, 'tender'], [44.5, 'joyful'], [47.0, 'tender'], [81.2, 'tender'], [98.0, 'joyful'], [115.4, 'wonder'], [123.0, 'tender'], [144.42, 'joyful'], [150.0, 'tender'], [166.8, 'joyful'], [172.0, 'tender'], [198.1, 'tender'], [199.2, 'joyful'], [201.18, 'tender'], [205.3, 'wonder'], [212.0, 'tender'], [230.22, 'joyful'], [237.04, 'tender'], [239.0, 'tender']],
};
EXPR.grandpa = EXPR.granny.map(([t, p]) => [t + 0.3, p]); // v5: Grandpa Tom, the same warm closed smile a beat later
export const PH = { teo: 5.3, granny: 0.3, grandpa: 1.9 };
const NO_GLANCE = { teo: [[0, 3.0], [11.0, 17.0], [58.0, 63.0], [81.0, 87.0], [138.0, 145.0], [162.0, 168.0], [198.0, 201.5], [212.0, 215.0], [225.0, 238.0]], granny: [[43.0, 46.0], [198.5, 202.0], [238.5, 248.0]], grandpa: [[43.0, 46.0], [198.5, 202.0], [238.5, 248.0]] };

const POOL = {
  teo: (t) => (t < 47 ? ['granny'] : t < 150 ? ['bunny', 'granny'] : ['bunny', 'granny']),
  granny: (t) => (t < 150 ? ['teo'] : ['teo', 'grandpa', 'bunny']), // v6: on the walk the elders only glance at Teo (never behind)
  grandpa: (t) => (t < 150 ? ['teo'] : ['teo', 'granny', 'bunny']),
};


export const gazeCast = {
  head: { yawMaxOf: { granny: 1.2, grandpa: 1.2, teo: 1.55 }, chestShareOf: { granny: 0.1, grandpa: 0.1 }, pitchDownOf: { mary: 0.62, teo: 1.0, granny: 0.44, grandpa: 0.44 }, pitchUpOf: { mary: -0.35, granny: -0.44, grandpa: -0.44 } },
  kids: ['teo'], noGlance: NO_GLANCE, pool: POOL, upTargets: ['star'],
  fadeYaw: { granny: () => 2.2, grandpa: () => 2.2, teo: (t) => (t > 150 ? 2.45 : 1.7) },
  chestByDistance: ['granny', 'grandpa'], fullHead: (n, t) => n === 'teo' && t > 150, rigid: [['ama', 'm_hair', ['m_scarf']]],
};
export const CARDS = [
  { name: 'teo', profile: 'toddler', overrides: { breathPhase: 0.9 } },
  { name: 'ama', profile: 'child', overrides: { cadence: 2.3, strideL: 1.6, idleRate: 1.04, turnK: 1.9, breath: [3.1, 1.0, 0.9, 0.37] } },
  { name: 'pip', profile: 'child', overrides: { cadence: 2.65, strideL: 1.52, idleRate: 0.96, turnK: 1.15, breath: [2.75, 1.0, 0.9, 0.55] } },
];
