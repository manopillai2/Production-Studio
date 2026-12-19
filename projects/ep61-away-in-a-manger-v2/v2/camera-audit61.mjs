// Ep 61 v2 (workstream LIGHT-CAMERA, 17 Dec 2026): camera audit on the REAL posed stage (node, the same stage as check.mjs: real rigs,
// real set, the Lab bake, the baby, animals and gifts). No browser, no server, no render.
// Per shot, at u = 0.1 / 0.5 / 0.9 of the shot, with the shot's own camera.toy (Manger61Stage.camera, the same easing):
//   crop   : per person, the share of 15 body points (head top, head, neck, chest, hips, shoulders, elbows, hands, knees, feet) inside the frame
//   obs    : per person, the share of the in-frame body points hidden from the lens: the first hit on the ray is nearer than the point by > 6 cm.
//            Occluders: the static set (real meshes, raycast), the other people (capsules on their posed bones: torso, head, limbs; robes
//            as wide leg capsules), the animals and the baby (posed bounding boxes). `by` names them. Not counted (listed only): legs behind
//            the manger (people stand behind it by design) and the baby in Mary's arms.
//   fg     : (mid-shot) share of a 32 x 18 grid of view rays whose first hit is nearer than 1.5 m and is not a person whose head is in frame, the baby
//            or a gift (a distracting foreground mass); `fgBy` names the largest pieces
//   facing : per person, degrees between the person's heading and the direction to the lens (0 = front-on, 90 = profile, 180 = back)
//   node v2/camera-audit61.mjs <shots.json> <out.json> [--only 1,4,19]
import fs from 'node:fs';
import { load61 } from '../check.mjs';

const args = process.argv.slice(2); const [shotsFile, outFile] = args; const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const only = opt('--only') ? opt('--only').split(',').map(Number) : null;
const shots = JSON.parse(fs.readFileSync(shotsFile, 'utf8'));
const { S, THREE } = await load61({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const NAMES = ['mary', 'joseph', 'ama', 'pip', 'teo'];
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);

// the static set: real meshes (people, animals, baby, gifts, glows and pools excluded)
const dyn = new Set(); const mark = (root) => root.traverse((o) => dyn.add(o));
for (const n of NAMES) mark(S.actors[n].holder); for (const o of [S.dog.holder, S.kitten.holder, S.lamb.group, S.cow.group, S.baby.group, S.doves?.group]) if (o) mark(o);
for (const g of Object.values(S.gifts || {})) mark(g.group);
const SKIP = /manger61_(sky|stars|beam|fireflies|sparkles|farHouses|lightPool)/;
const setName = (o) => { let p = o; while (p && !p.name) p = p.parent; return p?.name ? p.name.replace(/^manger61_/, '') : ''; };
const targets = []; S.group.updateMatrixWorld(true);
S.group.traverse((o) => { if (!o.isMesh || o.isSprite || dyn.has(o)) return; let p = o, skip = false; while (p) { if (SKIP.test(p.name || '')) skip = true; p = p.parent; } if (skip) return; const m = [].concat(o.material)[0]; if (m && ((m.transparent && m.opacity < 0.05) || m.blending === THREE.AdditiveBlending || o.userData?.noCollide)) return; if (o.isInstancedMesh && o.count > 300) return; /* grass tufts and flower heads (ankle height, thousands of instances): not occluders here, for speed */ targets.push(o); });
const sph = new Map(); for (const o of targets) { if (o.isInstancedMesh) o.computeBoundingSphere(); else if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.set(o, (o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere).clone().applyMatrix4(o.matrixWorld)); }
const ray = new THREE.Raycaster(); let active = targets;
const narrow = (from, far) => { active = targets.filter((o) => { const s = sph.get(o); return s.center.distanceTo(from) - s.radius < far; }); };
const setHit = (from, dir, far) => { ray.set(from, dir); ray.far = far; for (const x of ray.intersectObjects(active, false)) { let p = x.object, vis = true; while (p) { if (p.visible === false) vis = false; p = p.parent; } if (vis) return x; } return null; };

// dynamic proxies, rebuilt per sample
let caps = [], boxes = [];
const CAPS = [['Hips', 'Spine2', 0.14], ['Spine2', 'Neck', 0.13], ['LeftArm', 'LeftForeArm', 0.055], ['LeftForeArm', 'LeftHand', 0.045], ['RightArm', 'RightForeArm', 0.055], ['RightForeArm', 'RightHand', 0.045], ['LeftUpLeg', 'LeftLeg', 0.075], ['LeftLeg', 'LeftFoot', 0.06], ['RightUpLeg', 'RightLeg', 0.075], ['RightLeg', 'RightFoot', 0.06]];
function proxies() {
  caps = []; boxes = [];
  for (const n of NAMES) { const A = S.actors[n]; if (!A.holder.visible) continue; const adult = n === 'mary' || n === 'joseph';
    for (const [a, b, r] of CAPS) caps.push({ who: n, a: A.pos(a), b: A.pos(b), r: adult && /Leg|Foot/.test(a + b) ? r + 0.06 : r });
    const hd = A.pos('Head'), top = A.headPoint(); caps.push({ who: n, a: hd, b: top, r: adult ? 0.11 : 0.13 }); }
  const bx = new THREE.Box3();
  for (const [w, o] of [['dog', S.dog.holder], ['kitten', S.kitten.holder], ['lamb', S.lamb.group], ['cow', S.cow.group], ['baby', S.baby.group]]) { if (!o || !o.visible) continue; let src = o; o.traverse((c) => { if (c.isSkinnedMesh && c.name === 'beastSkin') src = c; }); bx.setFromObject(src); /* the lamb and cow: their skin only (the cow group's box reached the yard) */ if (!bx.isEmpty()) boxes.push({ who: w, box: bx.clone().expandByScalar(w === 'cow' ? -0.08 : -0.02) }); }
}
const _r = new THREE.Ray(), _p = V(), _q = V();
function capHit(from, dir, far, skipWho) { let best = null; _r.set(from, dir);
  for (const c of caps) { if (c.who === skipWho) continue; const d2 = _r.distanceSqToSegment(c.a, c.b, _p, _q); if (d2 > c.r * c.r) continue; const t = from.distanceTo(_p) - Math.sqrt(Math.max(0, c.r * c.r - d2)); if (t > 0 && t < far && (!best || t < best.distance)) best = { distance: t, who: c.who, point: _p.clone() }; }
  for (const b of boxes) { if (b.who === skipWho) continue; const p = _r.intersectBox(b.box, _q); if (!p) continue; const t = p.distanceTo(from); if (t > 0 && t < far && (!best || t < best.distance)) best = { distance: t, who: b.who, point: p.clone() }; }
  return best; }
function firstHit(from, dir, far, skipWho) { const s = setHit(from, dir, far); const d = capHit(from, dir, s ? s.distance : far, skipWho); if (d) return d; if (s) { const P = s.point; return { distance: s.distance, point: P, who: (P.x > -0.75 && P.x < 0.75 && P.z > -6.75 && P.z < -5.85 && P.y < 0.78) ? 'manger' : setName(s.object) || `set@${P.x.toFixed(1)},${P.y.toFixed(1)},${P.z.toFixed(1)}` }; } return null; }

// v2-light: where the FACE points (deg, 0 = +z, 90 = +x): the chest's yaw (normal of the shoulder line) plus the head bone's turn relative to the chest
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(); const yawOf = (q) => { const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q); return Math.atan2(-v.z, v.x); };
function faceYaw(A) { const L = A.pos('LeftArm'), R = A.pos('RightArm'); const vx = L.x - R.x, vz = L.z - R.z; let y = Math.atan2(-vz, vx) * 180 / Math.PI; A.b.Head.getWorldQuaternion(_q1); A.b.Spine2.getWorldQuaternion(_q2); let d = (yawOf(_q1) - yawOf(_q2)) * 180 / Math.PI; d = ((d + 540) % 360) - 180; return y + d; }
const PTS = ['HeadTop', 'Head', 'Neck', 'Spine2', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
const r3 = (x) => Math.round(x * 1000) / 1000;
const out = []; const t0 = Date.now();
for (const [i, sh] of shots.entries()) {
  if (only && !only.includes(i + 1)) continue;
  const a = sh.start_override, b = sh.end_override, D = b - a; const per = {}; let fgMax = 0; const fgBy = {};
  for (const u of [0.1, 0.5, 0.9]) { const gridOn = u === 0.5;
    const t = a + D * u; S.camera(cam, sh, u * D, D); S.pose(t, cam); cam.updateMatrixWorld(true); proxies();
    const from = cam.position.clone();
    narrow(from, Math.max(...NAMES.map((n) => S.actors[n].pos('Head').distanceTo(from))) + 0.5);
    for (const n of NAMES) {
      const A = S.actors[n]; if (!A.holder.visible) continue;
      const pts = PTS.map((k) => (k === 'HeadTop' ? A.headPoint() : A.pos(k)));
      const head = pts[1].clone().project(cam); const headIn = head.z < 1 && Math.abs(head.x) <= 1 && Math.abs(head.y) <= 1;
      let inF = 0, hid = 0; const by = {};
      for (const p of pts) {
        const q = p.clone().project(cam); if (!(q.z < 1 && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1)) continue; inF++;
        const d = p.clone().sub(from); const L = d.length(); const h = firstHit(from, d.normalize(), L - 0.06, n);
        if (h) { const w = h.who; by[w] = (by[w] || 0) + 1; if (w !== 'manger' && !(w === 'baby' && n === 'mary')) hid++; }
      }
      const hp = A.pos('Hips'); const toLens = Math.atan2(from.x - hp.x, from.z - hp.z) * 180 / Math.PI; const hd = faceYaw(A); /* where the face points (chest + head turn), not the root heading */
      const facing = Math.abs(((toLens - hd + 540) % 360) - 180);
      const r = (per[n] ||= { headIn: false, crop: 1, obs: 0, by: {}, facing: [], dist: [] });
      r.headIn ||= headIn; if (headIn || inF) { r.crop = Math.min(r.crop, inF / PTS.length); const ob = inF ? hid / inF : 0; if (ob >= r.obs) { r.obs = ob; r.by = by; } }
      r.facing.push(Math.round(facing)); r.dist.push(r3(from.distanceTo(pts[1])));
    }
    // foreground grid
    if (gridOn) { narrow(from, 1.6); let fg = 0, N = 0; const subj = new Set(NAMES.filter((n) => per[n]?.headIn));
    for (let gy = 0; gy < 18; gy++) for (let gx = 0; gx < 32; gx++) {
      N++; const dir = V((gx + 0.5) / 32 * 2 - 1, (gy + 0.5) / 18 * 2 - 1, 0.5).unproject(cam).sub(from).normalize();
      const h = firstHit(from, dir, 1.5, null); if (!h) continue; const w = h.who; if (subj.has(w) || w === 'baby' || w === 'manger') continue; fg++; const k = w.startsWith('set@') ? `set@${h.point.x.toFixed(0)},${h.point.z.toFixed(0)}` : w; fgBy[k] = (fgBy[k] || 0) + 1;
    }
    fgMax = Math.max(fgMax, fg / N); }
  }
  const named = Object.entries(per).filter(([, r]) => r.headIn);
  out.push({ id: i + 1, t: a, end: b, title: sh.title.slice(0, 60), fov: sh.camera.toy.fov, from: sh.camera.toy.from,
    cropMin: r3(named.reduce((m, [, r]) => Math.min(m, r.crop), 1)), obsMax: r3(named.reduce((m, [, r]) => Math.max(m, r.obs), 0)), fg: r3(fgMax),
    fgBy: Object.fromEntries(Object.entries(fgBy).sort((x, y) => y[1] - x[1]).slice(0, 3)),
    per: Object.fromEntries(Object.entries(per).map(([n, r]) => [n, { headIn: r.headIn, crop: r3(r.crop), obs: r3(r.obs), by: r.by, facing: r.facing, dist: r.dist }])) });
  const o = out.at(-1); process.stdout.write(`${String(o.id).padStart(2, '0')} crop ${o.cropMin.toFixed(2)} obs ${o.obsMax.toFixed(2)} fg ${o.fg.toFixed(2)} ${JSON.stringify(o.fgBy)} | ${Object.entries(o.per).filter(([, r]) => r.headIn).map(([n, r]) => `${n} c${r.crop.toFixed(2)} o${r.obs.toFixed(2)}${Object.keys(r.by).length ? JSON.stringify(r.by) : ''} f${r.facing.join('/')}`).join('; ')}\n`);
}
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
console.log(`camera audit: ${out.length} shots in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${outFile}`);
