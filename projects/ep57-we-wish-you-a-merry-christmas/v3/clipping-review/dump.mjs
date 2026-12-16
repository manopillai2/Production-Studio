// Data pass for scan.mjs: poses the live stage (:5197, read only) with the real shot camera every STEP s and writes the meshes once
// plus per-frame bone / mesh matrices to OUT. Nothing in the engine, shots or cast is written.   usage: node dump.mjs <outDir> [step=0.1]
import fs from 'node:fs'; import path from 'node:path';
import { openStage } from '../../v2/checks/page.mjs';
const OUT = process.argv[2]; const STEP = Number(process.argv[3] || 0.1); fs.mkdirSync(OUT, { recursive: true });
const P = await openStage();
const meta = await P.ev(`(() => { const E = window.__sceneEngine; const S = E.glow;
  const b64 = (arr) => { const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  window.__b64 = b64;
  const bones = []; const boneId = new Map(); const bid = (b) => { if (!boneId.has(b)) { boneId.set(b, bones.length); bones.push(b); } return boneId.get(b); };
  const rigid = []; const meshes = [];
  const add = (o, owner, kind) => { const g = o.geometry; const pos = g.attributes.position; if (!pos) return; const n = pos.count;
    const P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i*3] = pos.getX(i); P[i*3+1] = pos.getY(i); P[i*3+2] = pos.getZ(i); }
    const idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
    const m = { name: o.name, owner, kind, n, pos: b64(P), idx: b64(idx) };
    if (o.isSkinnedMesh) { const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const sk = o.skeleton;
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { si[i*4+k] = g.attributes.skinIndex.getComponent(i, k); sw[i*4+k] = g.attributes.skinWeight.getComponent(i, k); }
      m.skin = { si: b64(si), sw: b64(sw), bones: sk.bones.map(bid), names: sk.bones.map((b) => b.name), inv: sk.boneInverses.map((x) => x.elements.slice()), bind: o.bindMatrix.elements.slice(), mode: o.bindMode };
    } else { m.rigid = rigid.length; rigid.push(o); }
    m._o = o; meshes.push(m); };
  const walk = (root, owner, kind) => root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) add(o, owner, kind); });
  for (const [n, A] of Object.entries(S.actors)) walk(A.holder, n, 'person');
  for (const [n, A] of Object.entries(S.pets)) walk(A.holder, n, 'pet');
  walk(S.deer.group, 'clover', 'pet');
  const propRoots = new Set();
  for (const [n, p] of Object.entries(S.props)) { propRoots.add(p.obj); walk(p.obj, n, 'prop'); }
  // static set: everything else under the set, taken once (world space)
  const skip = new Set([S.deer.group, S.puff, ...Object.values(S.actors).map((a) => a.holder), ...Object.values(S.pets).map((a) => a.holder), ...propRoots]);
  const g0 = E.groups[E.shotIndexAt(100)]; S.camera(E.camera, g0.shot, 0, 1); S.pose(100, E.camera); S.group.updateMatrixWorld(true);
  const statics = [];
  const st = (o) => { if (skip.has(o) || !o.visible) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { const pos = o.geometry.attributes.position; const W = new Float32Array(pos.count * 3); const v = S.actors.pip.holder.position.clone();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); W.set([v.x, v.y, v.z], i * 3); }
      const g = o.geometry; const idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: pos.count }, (_, i) => i);
      statics.push({ name: o.name, color: o.material.color ? o.material.color.getHexString() : '', transparent: !!o.material.transparent, n: pos.count, pos: b64(W), idx: b64(idx) }); }
    o.children.forEach(st); };
  st(S.group);
  const H = { x0: -10, z0: -15, d: 0.05, nx: 381, nz: 461 }; const h = new Float32Array(H.nx * H.nz);
  for (let j = 0; j < H.nz; j++) for (let i = 0; i < H.nx; i++) h[j * H.nx + i] = S.ground(H.x0 + i * H.d, H.z0 + j * H.d);
  H.h = b64(h);
  window.__dump = { bones, rigid, meshes };
  // skinning check reference: a few world vertices of one mesh at t = 100
  const ref = []; const m = meshes.findIndex((m) => m.owner === 'santa' && m.name === 'm_g_coat'); const v = S.actors.pip.holder.position.clone();
  for (let i = 0; i < 5; i++) { meshes[m]._o.getVertexPosition(i * 97, v).applyMatrix4(meshes[m]._o.matrixWorld); ref.push([i * 97, v.x, v.y, v.z]); }
  return { meshes: meshes.map(({ _o, ...m }) => m), statics, H, nBones: bones.length, nRigid: rigid.length, ref: { mesh: m, v: ref }, shots: E.groups.map((g, i) => ({ title: g.shot.title, start: E.times[i].start, length: E.times[i].length })) };
})()`);
fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
console.log('meshes', meta.meshes.length, 'statics', meta.statics.length, 'bones', meta.nBones, 'rigid', meta.nRigid, 'shots', meta.shots.length);
const frames = []; const N = Math.floor(184.8 / STEP + 1e-6) + 1; const fd = fs.openSync(path.join(OUT, 'frames.bin'), 'w');
const grab = async (times) => P.ev(`(() => { const E = window.__sceneEngine; const S = E.glow; const D = window.__dump; const b64 = window.__b64;
  const stride = 16 * (D.bones.length + D.rigid.length) + 18 + D.meshes.length; const times = ${JSON.stringify(times)}; const F = new Float32Array(stride * times.length); const info = [];
  times.forEach((t, f) => { const k = E.shotIndexAt(t); const g = E.groups[k]; const { start, length } = E.times[k];
    S.camera(E.camera, g.shot, Math.max(0, t - start), length); S.pose(t, E.camera); S.group.updateMatrixWorld(true);
    let o = f * stride; for (const b of D.bones) { F.set(b.matrixWorld.elements, o); o += 16; } for (const r of D.rigid) { F.set(r.matrixWorld.elements, o); o += 16; }
    F.set(E.camera.matrixWorld.elements, o); o += 16; F[o++] = E.camera.fov; F[o++] = E.camera.near;
    for (const m of D.meshes) { let x = m._o, v = 1; while (x && x !== S.group) { if (!x.visible) { v = 0; break; } x = x.parent; } if (v) { const e = m._o.matrixWorld.elements; if (Math.hypot(e[0], e[1], e[2]) < 0.02) v = 0; } F[o++] = v; }
    info.push({ t, shot: k + 1 }); });
  return { b: b64(F), info }; })()`);
for (let i = 0; i < N; i += 50) {
  const times = []; for (let j = i; j < Math.min(N, i + 50); j++) times.push(Math.round(j * STEP * 1000) / 1000);
  const r = await grab(times); fs.writeSync(fd, Buffer.from(r.b, 'base64')); frames.push(...r.info);
  if (i % 500 === 0) console.log('frame', i, '/', N);
}
fs.closeSync(fd); fs.writeFileSync(path.join(OUT, 'frames.json'), JSON.stringify(frames));
console.log('done', frames.length, P.logs.slice(0, 5).join('\n').slice(0, 500)); P.close(); process.exit(0);
