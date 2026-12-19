// Proves the dance correction is dance-only: bake with DANCE_MECH off and on, count frames whose quaternions/hips differ, and list the time ranges.   node dance-isolation.mjs
import { loadRose60Lab } from './harness.mjs';
const { S } = await loadRose60Lab(); const { DANCE_MECH } = await import('../../client/src/engine/human/DanceMechanics.js'); const FPS = 30;
const snap = () => Object.fromEntries(Object.keys(S.actors).map((n) => [n, { q: S.B[n].q.slice(), h: S.B[n].hips.slice(), NB: S.B[n].q.length / S.B[n].F / 4, F: S.B[n].F }]));
DANCE_MECH.on = false; S.bake(); const a = snap(); DANCE_MECH.on = true; S.bake(); const b = snap();
for (const n of Object.keys(a)) { const { NB, F } = a[n]; const ranges = []; let cur = null;
  for (let f = 0; f < F; f++) { let d = 0; for (let i = 0; i < NB * 4; i++) d = Math.max(d, Math.abs(a[n].q[f * NB * 4 + i] - b[n].q[f * NB * 4 + i])); for (let i = 0; i < 3; i++) d = Math.max(d, Math.abs(a[n].h[f * 3 + i] - b[n].h[f * 3 + i]));
    if (d > 1e-5) { if (!cur) cur = [f / FPS, f / FPS]; else cur[1] = f / FPS; } else if (cur) { ranges.push(cur); cur = null; } }
  if (cur) ranges.push(cur); console.log(n.padEnd(7), ranges.length ? ranges.map(([x, y]) => `${x.toFixed(1)}-${y.toFixed(1)}`).join('  ') : 'no frame changed'); }
