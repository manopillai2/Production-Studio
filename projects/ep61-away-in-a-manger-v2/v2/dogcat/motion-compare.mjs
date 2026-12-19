// v2b-dogcat: old vs new dog over 12 s at 24 fps (happy wag, ear flick cues): tail-tip and ear-tip vertex paths in the body frame:
// peak-to-peak (cm) and the largest frame-to-frame step (cm) - the new Tail3 / EarL2 bones must add follow-through, not pops.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../../..');
const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
const eng = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
const { Actor } = await import(eng('Roof45Rig.js')); const { posePet } = await import(eng('Manger61Pets.js'));
const load = async (f) => { const buf = fs.readFileSync(path.join(ROOT, 'storage/media/episode-61-cast', f)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
const res = {};
for (const f of ['pup.glb', 'pup2.glb']) {
  const A = new Actor(await load(f), f); let tail, ear; A.holder.traverse((o) => { if (o.name === 'm_tail') tail = o; if (o.name === 'm_EarLmesh') ear = o; });
  const pick = (m, score) => { const P = m.geometry.attributes.position; let bi = 0, bs = -1e9; const v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const s = score(v); if (s > bs) { bs = s; bi = i; } } return bi; };
  // rest-space picks (GLB space: +Y up, the dog faces +Z): tail tip = the highest/furthest-back vertex; ear tip = the lowest ear vertex
  const ti = pick(tail, (v) => v.y - v.z), ei = pick(ear, (v) => -v.y);
  const tr = { t: [], e: [] }; const v = new THREE.Vector3();
  for (let i = 0; i <= 12 * 24; i++) { const t = i / 24;
    posePet(A, { kind: 'dog', x: 0, z: 0, heading: 0, wag: t < 6 ? 0.35 : 1, flick: [2, 5, 8.5].reduce((a, c) => (t >= c ? c : a), -99) }, t, () => 0, 0.46, 4);
    for (const [m, idx, k] of [[tail, ti, 't'], [ear, ei, 'e']]) { v.fromBufferAttribute(m.geometry.attributes.position, idx); m.applyBoneTransform(idx, v); v.applyMatrix4(m.matrixWorld); tr[k].push(v.clone()); } }
  const stat = (a) => { let mx = 0; const b = new THREE.Box3(); a.forEach((p, i) => { b.expandByPoint(p); if (i) mx = Math.max(mx, p.distanceTo(a[i - 1])); }); const s = b.getSize(new THREE.Vector3()); return { p2p_cm: +(Math.max(s.x, s.y, s.z) * 100).toFixed(2), maxStep_cm: +(mx * 100).toFixed(2) }; };
  res[f] = { tailTip: stat(tr.t), earTip: stat(tr.e) };
}
console.log(JSON.stringify(res)); fs.writeFileSync(path.join(HERE, 'motion-compare.json'), JSON.stringify(res, null, 1));
