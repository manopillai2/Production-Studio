// Ep 64 MOTION: fastest in-place turns in a retargeted source: shortest windows with net heading change >= target deg and low travel.
//   node projects/ep64-twinkle-twinkle/motion/turnsurvey64.mjs <id> <targetDeg>
import { loadSource } from '../../../tools/motion/scripts/bake_clip.mjs';
import { heading } from '../../../tools/motion/scripts/contacts.mjs';
const id = process.argv[2], tgt = +process.argv[3] || 90; const s = loadSource(id); const L = s.legLen;
const hd = []; let prev = 0, acc = 0; for (let f = 0; f < s.F; f++) { const h = heading(s.q[f][0]); if (f) { let d = h - prev; while (d > 180) d -= 360; while (d < -180) d += 360; acc += d; } prev = h; hd.push(acc); }
const res = [];
for (let f = 0; f < s.F; f += 3) for (let g = f + 15; g < Math.min(s.F, f + 150); g += 3) {
  const turn = hd[g] - hd[f]; if (Math.abs(turn) < tgt - 5 || Math.abs(turn) > tgt + 15) continue;
  const trav = Math.hypot(s.hips[g][0] - s.hips[f][0], s.hips[g][2] - s.hips[f][2]) / L; if (trav > 0.45) continue;
  res.push({ from: +(f / 30).toFixed(2), to: +(g / 30).toFixed(2), dur: +((g - f) / 30).toFixed(2), turn: Math.round(turn), rate: Math.round(Math.abs(turn) / ((g - f) / 30)), trav: +trav.toFixed(2) }); break; }
console.log(id, (s.F / 30).toFixed(1) + 's');
// keep the fastest per distinct start
const best = []; for (let f = 0; f < s.F; f += 3) { let b = null; for (let g = f + 15; g < Math.min(s.F, f + 150); g += 3) { const turn = hd[g] - hd[f]; if (Math.abs(turn) >= tgt - 5 && Math.abs(turn) <= tgt + 15) { const trav = Math.hypot(s.hips[g][0] - s.hips[f][0], s.hips[g][2] - s.hips[f][2]) / L; if (trav <= 0.45) { b = { from: +(f / 30).toFixed(2), to: +(g / 30).toFixed(2), dur: +((g - f) / 30).toFixed(2), turn: Math.round(turn), rate: Math.round(Math.abs(turn) / ((g - f) / 30)), trav: +trav.toFixed(2) }; break; } } } if (b) best.push(b); }
best.sort((a, b) => a.dur - b.dur); console.log(best.slice(0, 8).map((b) => JSON.stringify(b)).join('\n'));
