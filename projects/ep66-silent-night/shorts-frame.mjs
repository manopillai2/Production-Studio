// Ep 66 Shorts framing: for every shot of the chosen ranges, project the actors with the film camera (16:9) and choose the portrait window
// (centre x/y as a fraction of the 16:9 frame, zoom) that holds the singer plus the people nearest her. Numbers only (rule 0c).
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const ranges = JSON.parse(process.argv[2] || '[[12.32,29.94],[29.94,48.44],[51.54,69.18],[69.18,86.04],[106.74,124.18]]');
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const W = 0.316; // portrait window width as a fraction of the 16:9 frame at zoom 1
const out = {}; const notes = [];
const boxOf = (obj) => new THREE.Box3().setFromObject(obj, true);
function items(t) {
  const L = [];
  for (const [n, A] of Object.entries(s.actors)) if (A.holder.visible) L.push([n, A.holder]);
  if (s.baby?.group?.visible !== false && s.baby?.group) L.push(['baby', s.baby.group]);
  return L;
}
function project(t, shot, tl, D) {
  s.camera(cam, shot, tl, D); s.pose(t, cam); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const r = [];
  for (const [n, o] of items(t)) {
    const b = boxOf(o); if (b.isEmpty()) continue; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, front = false;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const v = new THREE.Vector3(x, y, z).project(cam); const vc = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (vc.z < 0) front = true;
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
    r.push({ n, x0: (x0 + 1) / 2, x1: (x1 + 1) / 2, y0: (1 - y1) / 2, y1: (1 - y0) / 2 });
  }
  return r;
}
for (let k = 0; k < shots.length; k++) {
  const sh = shots[k], a = sh.start_override, b = sh.end_override, D = b - a;
  if (!ranges.some(([x, y]) => b > x + 0.05 && a < y - 0.05)) continue;
  const samples = [0.12, 0.5, 0.88].map((f) => project(a + D * f, sh, D * f, D));
  const mid = samples[1];
  const fc = mid.find((p) => p.n === 'glory') || mid.reduce((m, p) => (!m || Math.abs((p.x0 + p.x1) / 2 - 0.5) < Math.abs((m.x0 + m.x1) / 2 - 0.5) ? p : m), null);
  if (!fc) { out[k] = [0.5, 0.5, 0.6, 0.5, 0.5, 0.6]; notes.push(`${k} ${sh.title}: no actor in frame`); continue; }
  const grp = [fc.n]; const cx = (p) => (p.x0 + p.x1) / 2;
  const others = mid.filter((p) => p.n !== fc.n && p.n !== 'baby').sort((u, v) => Math.abs(cx(u) - cx(fc)) - Math.abs(cx(v) - cx(fc)));
  const baby = mid.find((p) => p.n === 'baby'); if (baby && Math.abs(cx(baby) - cx(fc)) < 0.3) others.unshift(baby);
  const spanOf = (names, S) => { const q = S.filter((p) => names.includes(p.n)); return q.length ? [Math.min(...q.map((p) => p.x0)), Math.max(...q.map((p) => p.x1)), Math.min(...q.map((p) => p.y0)), Math.max(...q.map((p) => p.y1))] : null; };
  for (const o of others) { const t = [...grp, o.n]; const sp = spanOf(t, mid); if ((sp[1] - sp[0]) * 1.2 <= W / 0.52) grp.push(o.n); }
  const fr = [0, 2].map((i) => { const sp = spanOf(grp, samples[i]) || spanOf(grp, mid); const w = Math.max(sp[1] - sp[0], 0.04), h = Math.max(sp[3] - sp[2], 0.1);
    const z = Math.min(1.1, Math.max(0.52, W / (w * 1.22), 0.9 / (h * 1.12) * 0)); return { cx: (sp[0] + sp[1]) / 2, cy: (sp[2] + sp[3]) / 2, z, h }; });
  // zoom so the group (+margin) fits both ways: window height is 1/z of the frame height
  let z = Math.min(fr[0].z, fr[1].z); z = Math.min(z, 0.92 / (Math.max(fr[0].h, fr[1].h) * 1.15)); z = Math.min(1.1, Math.max(0.52, z));
  out[k] = [+fr[0].cx.toFixed(3), +fr[1].cx.toFixed(3), +z.toFixed(2), +Math.min(0.7, Math.max(0.3, fr[0].cy)).toFixed(3), +Math.min(0.7, Math.max(0.3, fr[1].cy)).toFixed(3), +z.toFixed(2)];
  // fit check under the real window (same easing as the builder): every member of the group inside the window at 9 times? Zoom out until it is.
  const fitOf = (F) => { let worst = 9; for (let i = 0; i < 9; i++) { const f = i / 8, tt = 0.04 + 0.92 * f; const S = project(a + D * tt, sh, D * tt, D); let u = Math.min(1, Math.max(0, (tt - 0.12) / 0.76)); u = u * u * (3 - 2 * u);
    const wcx = F[0] + (F[1] - F[0]) * u, wcy = F[3] + (F[4] - F[3]) * u, hw = W / 2 / F[2], hh = 0.5 / F[2];
    for (const p of S.filter((q) => grp.includes(q.n))) { const m = Math.min(p.x0 - (wcx - hw), wcx + hw - p.x1, p.y0 - (wcy - hh), wcy + hh - p.y1); worst = Math.min(worst, m); } } return worst; };
  let F = out[k]; let worst = fitOf(F);
  while (worst < 0.012 && F[2] > 0.3) { const z2 = +(F[2] * 0.93).toFixed(3); F = [F[0], F[1], z2, F[3], F[4], z2]; worst = fitOf(F); }
  out[k] = F;
  notes.push(`${k} ${sh.title} [${a}-${b}] group ${grp.join('+')} -> ${JSON.stringify(out[k])} worstMargin ${worst.toFixed(3)}${worst < 0 ? '  CUT' : ''}`);
}
fs.writeFileSync(new URL('shorts-framing.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(notes.join('\n')); process.exit(0);
