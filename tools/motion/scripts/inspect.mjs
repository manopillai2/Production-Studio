// Compact timeline of retargeted sources, for choosing clip ranges.
//   node tools/motion/scripts/inspect.mjs 91_29 77_02 ... [--step 0.5]
// Per step: t, hips height (leg units, 1 = bind), ground speed (leg/s), heading (deg), feet (L/R: F flat, h heel/toe, - air),
// hand heights (leg units, wrist) and hand reach forward (leg units, in the pelvis frame).
import { loadSource } from './bake_clip.mjs';
import { heading } from './contacts.mjs';
import { loadRig, fk } from './lib/rig.mjs';
import { qRot, qYaw } from './lib/quat.mjs';

const args = process.argv.slice(2); const si = args.indexOf('--step'); const step = si >= 0 ? Number(args[si + 1]) : 0.5;
const ids = args.filter((a, i) => !a.startsWith('--') && (si < 0 || i !== si + 1));
const rig = loadRig();
for (const id of ids) {
  const s = loadSource(id); const L = s.legLen; const n = Math.round(step * 30);
  console.log(`== ${id}  ${(s.F / 30).toFixed(1)} s`);
  const lines = [];
  for (let f = 0; f < s.F; f += n) {
    const g = Math.min(s.F - 1, f + n); const h = s.hips[f], h2 = s.hips[g];
    const sp = Math.hypot(h2[0] - h[0], h2[2] - h[2]) / L / ((g - f) / 30 || 1);
    const ft = (k) => { const w = s.contacts[k].slice(f, g + 1); const m = w.reduce((x, y) => x + y, 0) / w.length; return m > 0.75 ? 'F' : m > 0.2 ? 'h' : '-'; };
    const p = fk(rig, s.q[f], h, [0, 0, 0, 1], [0, 0, 0]); const yaw = heading(s.q[f][0]);
    const loc = (v) => qRot(qYaw(-yaw), [v[0] - h[0], v[1], v[2] - h[2]]);
    const lh = loc(p.P[12]), rh = loc(p.P[13]); const head = p.P[5];
    lines.push(`${(f / 30).toFixed(1).padStart(5)} y${(h[1] / L).toFixed(2)} v${sp.toFixed(2)} yaw${yaw.toFixed(0).padStart(5)} ${ft('lf')}${ft('rf')} ` +
      `hand L${(lh[1] / L).toFixed(2)}/${(lh[2] / L).toFixed(2)} R${(rh[1] / L).toFixed(2)}/${(rh[2] / L).toFixed(2)} head${(head[1] / L).toFixed(2)}`);
  }
  console.log(lines.join('\n'));
}
