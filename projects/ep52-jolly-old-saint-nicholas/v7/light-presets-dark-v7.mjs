// v7 dark house presets (same shape as NIGHT_IN in direction-v7.mjs; paste after NIGHT_IN, which supplies grade/HQ). Stage side: client/src/engine/Nick12Dark.js.
export const mkDark = (grade, HQ) => {
  const G = (o = {}) => grade({ vignette: 0.24, ...o });
  const DARK_LR = { preset: 'day', cine: { hemi: { sky: '#a9bbe6', ground: '#5a6385', i: 0.14 }, sun: { color: '#dfe8ff', i: 0.12, pos: [0.35, 0.65, 0.68] }, rim: { color: '#cfdcff', i: 0.2 }, env: 0.06, bg: '#22346e' }, grade: G(), hq: HQ };
  const DARK_BED = { preset: 'day', cine: { hemi: { sky: '#a4b6ea', ground: '#5a6387', i: 0.36 }, sun: { color: '#d8e4ff', i: 0.26, pos: [-0.5, 0.6, 0.5] }, rim: { color: '#cfdcff', i: 0.3 }, env: 0.1, bg: '#22346e' }, grade: grade({ vignette: 0.2 }), hq: HQ };
  return { DARK_LR, DARK_BED };
};
// in-shot light-off: lighting.keys = [{ t: 0, cine: M.cine, grade: M.grade }, { t: a, cine: M.cine, grade: M.grade }, { t: a + 1.2, cine: DARK_BED.cine, grade: DARK_BED.grade }]   (t = seconds from the SHOT start; a = lampOff - shotStart)
