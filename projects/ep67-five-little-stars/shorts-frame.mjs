// Ep 67 Shorts framing: for every shot of the chosen ranges, project the children, the visible stars and the toy through the film camera (16:9)
// and choose the portrait window (centre x/y as a fraction of the 16:9 frame, zoom) that holds them. Numbers only (rule 0c).
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const ranges = JSON.parse(process.argv[2] || '[[11.4,38.5],[38.35,56.2],[56.1,74.1],[131.9,149.96],[149.86,168.3]]');
const { THREE, load, lib } = await kit();
const { Stars67RStage } = await import(engine('Stars67R.js'));
const s = await Stars67RStage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const W = 0.316; // portrait window width as a fraction of the 16:9 frame at zoom 1
const out = {}; const notes = [];
const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function items(t) {
  const L = [];
  for (const [n, A] of Object.entries(s.actors)) if (A.holder.visible) L.push([n, A.holder, 'kid']);
  s.set.stars.forEach((st, i) => { if (vis(st.g) && st.g.scale.x > 0.15) L.push([`star${i}`, st.g, 'star']); });
  if (t > 128 && t < 150) for (const [n, o] of [['roof', s.set.roof], ['blue', s.set.blue]]) if (o && vis(o)) L.push([n, o, 'toy']);
  return L;
}
function project(t, shot, tl, D) {
  s.camera(cam, shot, tl, D); s.pose(t, cam); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  const r = [];
  for (const [n, o, kind] of items(t)) {
    const b = new THREE.Box3().setFromObject(o, true); if (b.isEmpty()) continue; if (kind === 'star') { const c = b.getCenter(new THREE.Vector3()); b.setFromCenterAndSize(c, new THREE.Vector3(0.9, 0.9, 0.9).multiplyScalar(o.scale.x * 1.4)); }
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, front = false;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const v = new THREE.Vector3(x, y, z).project(cam); const vc = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (vc.z < 0) front = true;
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    if (!front || x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1) continue;
    const cl = (v) => Math.min(1, Math.max(0, v)); /* what the film frame really shows of it (a close-up child is cut by the film frame itself) */
    r.push({ n, kind, x0: cl((x0 + 1) / 2), x1: cl((x1 + 1) / 2), y0: cl((1 - y1) / 2), y1: cl((1 - y0) / 2) });
  }
  return r;
}
const cx = (p) => (p.x0 + p.x1) / 2;
const spanOf = (names, S) => { const q = S.filter((p) => names.includes(p.n)); return q.length ? [Math.min(...q.map((p) => p.x0)), Math.max(...q.map((p) => p.x1)), Math.min(...q.map((p) => p.y0)), Math.max(...q.map((p) => p.y1))] : null; };
for (let k = 0; k < shots.length; k++) {
  const sh = shots[k], a = sh.start_override, b = sh.end_override, D = b - a;
  if (!ranges.some(([x, y]) => b > x + 0.05 && a < y - 0.05)) continue;
  const samples = [0.12, 0.5, 0.88].map((f) => project(a + D * f, sh, D * f, D));
  const mid = samples[1]; if (!mid.length) { out[k] = [0.5, 0.5, 0.6, 0.5, 0.5, 0.6]; notes.push(`${k} ${sh.title}: nothing in frame`); continue; }
  const kids = mid.filter((p) => p.kind === 'kid'); const sky = kids.length === 0;
  const zmin = sky ? 0.3 : 0.5;
  // start from the child nearest the frame centre (or the star nearest it), add the rest by distance while they fit
  const fc = (kids.length ? kids : mid).reduce((m, p) => (!m || Math.abs(cx(p) - 0.5) < Math.abs(cx(m) - 0.5) ? p : m), null);
  const grp = [fc.n]; const rest = mid.filter((p) => p.n !== fc.n).sort((u, v) => Math.abs(cx(u) - cx(fc)) - Math.abs(cx(v) - cx(fc)));
  for (const o of rest) { const sp = spanOf([...grp, o.n], mid); if ((sp[1] - sp[0]) * 1.15 <= W / zmin && (sp[3] - sp[2]) * 1.1 <= 1 / zmin) grp.push(o.n); }
  const fr = [0, 2].map((i) => { const sp = spanOf(grp, samples[i]) || spanOf(grp, mid); const w = Math.max(sp[1] - sp[0], 0.04), h = Math.max(sp[3] - sp[2], 0.1);
    return { cx: (sp[0] + sp[1]) / 2, cy: (sp[2] + sp[3]) / 2, z: Math.min(1.1, Math.max(zmin, W / (w * 1.18), 0)), h }; });
  let z = Math.min(fr[0].z, fr[1].z); z = Math.min(z, 0.94 / (Math.max(fr[0].h, fr[1].h) * 1.12)); z = Math.min(1.1, Math.max(zmin, z));
  out[k] = [+fr[0].cx.toFixed(3), +fr[1].cx.toFixed(3), +z.toFixed(2), +Math.min(0.75, Math.max(0.25, fr[0].cy)).toFixed(3), +Math.min(0.75, Math.max(0.25, fr[1].cy)).toFixed(3), +z.toFixed(2)];
  const fitOf = (F) => { let worst = 9; for (let i = 0; i < 9; i++) { const f = i / 8, tt = 0.04 + 0.92 * f; const S = project(a + D * tt, sh, D * tt, D); let u = Math.min(1, Math.max(0, (tt - 0.12) / 0.76)); u = u * u * (3 - 2 * u);
    const wcx = F[0] + (F[1] - F[0]) * u, wcy = F[3] + (F[4] - F[3]) * u, hw = W / 2 / F[2], hh = 0.5 / F[2];
    for (const p of S.filter((q) => grp.includes(q.n))) { const m = Math.min(p.x0 - (wcx - hw), wcx + hw - p.x1, p.y0 - (wcy - hh), wcy + hh - p.y1); worst = Math.min(worst, m); } } return worst; };
  let F = out[k]; let worst = fitOf(F);
  while (worst < 0.012 && F[2] > 0.25) { const z2 = +(F[2] * 0.93).toFixed(3); F = [F[0], F[1], z2, F[3], F[4], z2]; worst = fitOf(F); }
  out[k] = F;
  notes.push(`${k} #${k + 1} ${sh.title} [${a}-${b}] group ${grp.join('+')} of ${mid.length} -> ${JSON.stringify(F)} worstMargin ${worst.toFixed(3)}${worst < 0 ? '  CUT' : ''}`);
}
fs.writeFileSync(new URL('shorts-framing.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(notes.join('\n')); process.exit(0);
