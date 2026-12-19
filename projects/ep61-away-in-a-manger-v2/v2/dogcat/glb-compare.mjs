// v2b-dogcat (17 Dec 2026): old vs detailed pet GLBs in node (three's GLTFLoader, no browser): bones (names, rest local TRS),
// morph targets, mesh / vertex counts, COLOR_0, rest bounds, file size; then both posed with posePet over a set of poses (stand,
// walk cycle, sit, lie, curl) on a flat floor: lowest vertex of the paw meshes vs the floor, and the lowest vertex of ALL meshes
// (the new fur must not go below the paws). node glb-compare.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../../../..');
const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), createElementNS: () => ({ style: {} }) };
const eng = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
const { Actor } = await import(eng('Roof45Rig.js')); const { posePet, PetPath } = await import(eng('Manger61Pets.js'));
const load = async (f) => { const buf = fs.readFileSync(path.join(ROOT, 'storage/media/episode-61-cast', f)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function info(scene) {
  const bones = {}, morphs = new Set(); let meshes = 0, verts = 0, col = 0;
  scene.traverse((o) => { if (o.isBone) bones[o.name] = { p: o.position.toArray().map((v) => +v.toFixed(5)), q: o.quaternion.toArray().map((v) => +v.toFixed(5)) };
    if (o.isMesh) { meshes++; verts += o.geometry.attributes.position.count; if (o.geometry.attributes.color) col++; for (const k of Object.keys(o.morphTargetDictionary || {})) morphs.add(k); } });
  return { bones, morphs: [...morphs].sort(), meshes, verts, col };
}
function lowest(scene, re) { let y = 1e9; const v = V(); scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (!o.isMesh || (re && !re.test(o.name))) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 1) { v.fromBufferAttribute(P, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < y) { y = v.y; lowest.who = o.name; } } }); return y; }
function bounds(scene) { scene.updateMatrixWorld(true); const b = new THREE.Box3(); const v = V();
  scene.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); b.expandByPoint(v); } });
  return { min: b.min.toArray().map((x) => +x.toFixed(4)), max: b.max.toArray().map((x) => +x.toFixed(4)) }; }
const out = {};
for (const [kind, a, b] of [['dog', 'pup.glb', 'pup2.glb'], ['cat', 'kitten.glb', 'kitten2.glb']]) {
  const [A0, B0] = [await load(a), await load(b)]; const [ia, ib] = [info(A0), info(B0)];
  const nameDiff = [...Object.keys(ia.bones)].filter((n) => !ib.bones[n]).concat(Object.keys(ib.bones).filter((n) => !ia.bones[n]));
  let maxDp = 0, maxDq = 0; for (const n of Object.keys(ia.bones)) if (ib.bones[n]) { for (let k = 0; k < 3; k++) maxDp = Math.max(maxDp, Math.abs(ia.bones[n].p[k] - ib.bones[n].p[k])); const qa = ia.bones[n].q, qb = ib.bones[n].q; const d = Math.abs(qa[0] * qb[0] + qa[1] * qb[1] + qa[2] * qb[2] + qa[3] * qb[3]); maxDq = Math.max(maxDq, 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI); }
  const R = out[kind] = { size: [fs.statSync(path.join(ROOT, 'storage/media/episode-61-cast', a)).size, fs.statSync(path.join(ROOT, 'storage/media/episode-61-cast', b)).size],
    bones: [Object.keys(ia.bones).length, Object.keys(ib.bones).length], boneNameDiff: nameDiff, restMaxDpos_m: +maxDp.toExponential(2), restMaxDrot_deg: +maxDq.toFixed(4),
    morphsMissing: ia.morphs.filter((m) => !ib.morphs.includes(m)), meshes: [ia.meshes, ib.meshes], verts: [ia.verts, ib.verts], meshesWithCOLOR_0: [ia.col, ib.col], restBounds: [bounds(A0), bounds(B0)], poses: [] };
  // posed comparison on a flat floor
  const actors = [new Actor(A0, 'old'), new Actor(B0, 'new')]; const ground = () => 0;
  const path0 = new PetPath([0, 0, 0], [[1, 4, [[0, 1.2]]]], [], { end: 6 });
  const poses = [['stand', 0.5, {}], ...[1.5, 1.8, 2.1, 2.4, 2.7, 3.0].map((t) => [`walk@${t}`, t, { walk: path0.at(t).walk, x: path0.at(t).x, z: path0.at(t).z, heading: path0.at(t).heading }]), ['sit', 0.5, { sit: 1 }], ['lie', 0.5, { lie: 1 }], ['curl', 0.5, { lie: 1, curl: 1, eyes: 0 }]];
  const pawRe = /(Left|Right)(front|rear)(paw|pad|toe)/;
  for (const [name, t, extra] of poses) { const row = { pose: name };
    actors.forEach((A, i) => { posePet(A, { kind, x: 0, z: 0, heading: 0, ...extra }, t, ground, 0.46, 4); const s = A.holder; const tag = i ? 'new' : 'old';
      row[`${tag}Paw_cm`] = +(lowest(s, pawRe) * 100).toFixed(2); row[`${tag}All_cm`] = +(lowest(s, null) * 100).toFixed(2); row[`${tag}Lowest`] = lowest.who; });
    R.poses.push(row); }
}
console.log(JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(HERE, 'glb-compare.json'), JSON.stringify(out, null, 1));
