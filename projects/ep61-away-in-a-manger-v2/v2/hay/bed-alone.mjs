// v2e-hay: build the hay-bale bed alone in node (no stage), check bounds / NaN, export PLY (vertex colours) for Blender stills
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
globalThis.self = globalThis; const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
const H = await import(pathToFileURL(path.join(ROOT, 'client/src/engine/Manger61HayBed.js')).href);
const scene = new THREE.Group(); const t0 = Date.now();
const st = new THREE.Group(); scene.add(st); const r1 = H.buildHayBales(st, { ground: () => 0.008 });
const g = new THREE.Group(); g.position.set(0, 0.5, -6.3); scene.add(g); const r2 = H.buildHayTop(g);
scene.updateMatrixWorld(true); console.log('build ms', Date.now() - t0, JSON.stringify({ ribbons: r1.ribbons, ...r2 }));
let nan = 0, tris = 0; const all = new THREE.Box3();
scene.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.array.length; i++) if (!Number.isFinite(P.array[i])) nan++; tris += (o.geometry.index ? o.geometry.index.count : P.count) / 3; const b = new THREE.Box3().setFromObject(o); all.union(b); console.log(o.name.padEnd(24), 'verts', P.count, 'box', b.min.toArray().map((v) => v.toFixed(3)).join(','), '|', b.max.toArray().map((v) => v.toFixed(3)).join(',')); });
console.log('NaN', nan, 'tris', tris, 'all', all.min.toArray().map((v) => v.toFixed(3)).join(','), '|', all.max.toArray().map((v) => v.toFixed(3)).join(','));
console.log('bales box', r1.box.min.toArray().map((v) => v.toFixed(3)).join(','), '|', r1.box.max.toArray().map((v) => v.toFixed(3)).join(','));
for (const z of [-6.59, -6.47, -6.40, -6.34, -6.28, -6.20, -6.10, -6.0]) console.log('hayTopY z', z, [-0.5, -0.4, -0.3, -0.13, 0.0, 0.1, 0.2, 0.3, 0.45].map((x) => H.hayTopY(x, z).toFixed(3)).join(' '));
// export: one binary PLY per material kind (world coords, vertex colours)
const out = process.argv[2]; if (out) { fs.mkdirSync(out, { recursive: true }); const bins = {};
  scene.traverse((o) => { if (!o.isMesh) return; const kind = o.name.replace('manger61_', ''); const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; const P = geo.attributes.position, Cc = geo.attributes.color, N = geo.attributes.normal; (bins[kind] ||= []).push({ P, Cc, N, m: o.matrixWorld }); });
  for (const [kind, list] of Object.entries(bins)) { let nv = 0; for (const l of list) nv += l.P.count; const head = `ply\nformat binary_little_endian 1.0\nelement vertex ${nv}\nproperty float x\nproperty float y\nproperty float z\nproperty float nx\nproperty float ny\nproperty float nz\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face ${nv / 3}\nproperty list uchar int vertex_indices\nend_header\n`;
    const vb = Buffer.alloc(nv * 27), fb = Buffer.alloc((nv / 3) * 13); let o = 0; const v = new THREE.Vector3(), n = new THREE.Vector3(); const nm = new THREE.Matrix3();
    for (const l of list) { nm.getNormalMatrix(l.m); for (let i = 0; i < l.P.count; i++) { v.fromBufferAttribute(l.P, i).applyMatrix4(l.m); if (l.N) n.fromBufferAttribute(l.N, i).applyMatrix3(nm).normalize(); else n.set(0, 1, 0);
      // Blender: z up. three (x, y, z) -> blender (x, -z, y)
      vb.writeFloatLE(v.x, o); vb.writeFloatLE(-v.z, o + 4); vb.writeFloatLE(v.y, o + 8); vb.writeFloatLE(n.x, o + 12); vb.writeFloatLE(-n.z, o + 16); vb.writeFloatLE(n.y, o + 20);
      const c = l.Cc ? [l.Cc.getX(i), l.Cc.getY(i), l.Cc.getZ(i)] : [1, 1, 1]; const s = (x) => Math.round(255 * Math.pow(Math.min(1, Math.max(0, x)), 1 / 2.2)); vb.writeUInt8(s(c[0]), o + 24); vb.writeUInt8(s(c[1]), o + 25); vb.writeUInt8(s(c[2]), o + 26); o += 27; } }
    for (let f = 0; f < nv / 3; f++) { fb.writeUInt8(3, f * 13); fb.writeInt32LE(f * 3, f * 13 + 1); fb.writeInt32LE(f * 3 + 1, f * 13 + 5); fb.writeInt32LE(f * 3 + 2, f * 13 + 9); }
    fs.writeFileSync(path.join(out, `${kind}.ply`), Buffer.concat([Buffer.from(head), vb, fb])); }
  console.log('exported', Object.keys(bins).join(', ')); }
