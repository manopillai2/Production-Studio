// Offline checker for Kings2Beast (no browser, no server). usage: node dump.mjs <outdir> [--measure] [jobs.json]
// Builds and poses the beasts in node, checks hooves against v1, and writes each posed still's triangles for render.py (Blender).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '../../../../../..');
const load = (p) => import(pathToFileURL(path.join(root, p)));
const THREE = await load('client/node_modules/three/build/three.module.js').catch(() => null);
const K2 = await load('client/src/engine/Kings2Beast.js'); const Beast = process.env.TOON === '1' ? K2.ToonBeast : process.env.SOFT === '1' ? K2.SoftBeast : K2.Beast;
const { Beast: Old } = await load('client/src/engine/Kings1Beast.js');
const [outdir, ...rest] = process.argv.slice(2); fs.mkdirSync(outdir, { recursive: true });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cache = {};
const get = (kind, variant, old) => { const key = kind + variant + (old ? 'o' : ''); if (!cache[key]) { const t0 = performance.now(); const b = new (old ? Old : Beast)(kind, variant); b.ms = performance.now() - t0; cache[key] = b; } return cache[key]; };

function measure(kind, variant) {
  const a = get(kind, variant); const o = get(kind, variant, true); let diff = 0; let lo = 1e9; let hi = -1e9; let over = 0;
  const m = a.skinMesh; const P = m.geometry.attributes.position; const low = []; const v = V();
  for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.01) low.push(i);
  for (let s = 0; s < 40; s++) {
    const q = { pos: V(), heading: 0, walk: a.stride * s / 20, walkK: s ? 1 : 0, t: 1 + s * 0.13 };
    a.pose(q); o.pose(q); a.group.updateMatrixWorld(true); o.group.updateMatrixWorld(true); m.skeleton.update();
    for (const n in a.legs) {
      const p = a.legs[n].contact.getWorldPosition(V()); diff = Math.max(diff, p.distanceTo(o.legs[n].contact.getWorldPosition(V()))); over = Math.max(over, a.legs[n].over);
      if (!a.legs[n].stance) continue;
      let y = 1e9;
      for (const i of low) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); if (Math.hypot(v.x - p.x, v.z - p.z) < a.length * 0.11) y = Math.min(y, v.y); }
      a.legs[n].F.traverse((c) => { if (c.isMesh) { const g = c.geometry.attributes.position; for (let i = 0; i < g.count; i++) { v.fromBufferAttribute(g, i).applyMatrix4(c.matrixWorld); y = Math.min(y, v.y); } } });
      lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
  }
  return { kind, variant, buildMs: Math.round(a.ms), skinTris: m.geometry.index.count / 3, contactDiffFromV1: diff, stanceSoleY: [+lo.toFixed(4), +hi.toFixed(4)], overReach: +over.toFixed(4) };
}

/** widest stretch of any skin edge over a walk, head turns and dips: a tear or bad weight shows here */
function stretch(kind, variant) {
  const a = get(kind, variant); const m = a.skinMesh; const P = m.geometry.attributes.position; const I = m.geometry.index.array; const n = P.count;
  const out = new Float32Array(n * 3); const v = V(); let worst = 0; let at = null; let bad = 0;
  const poses = [0, 0.15, 0.4, 0.65, 0.9].map((u) => ({ walk: a.stride * u, walkK: 1, t: 1 + u })).concat([{ headDip: 0.8, t: 2 }, { headYaw: 0.9, t: 3 }, { headDip: -0.1, headYaw: -0.9, t: 4 }]);
  for (const q of poses) {
    a.pose({ pos: V(), heading: 0, walk: 0, walkK: 0, ...q }); a.group.updateMatrixWorld(true); m.skeleton.update();
    for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); out.set([v.x, v.y, v.z], i * 3); }
    for (let f = 0; f < I.length; f += 3) for (let e = 0; e < 3; e++) {
      const i = I[f + e]; const j = I[f + (e + 1) % 3];
      const r = Math.hypot(P.getX(i) - P.getX(j), P.getY(i) - P.getY(j), P.getZ(i) - P.getZ(j)); if (r < 0.002) continue;
      const d = Math.hypot(out[i * 3] - out[j * 3], out[i * 3 + 1] - out[j * 3 + 1], out[i * 3 + 2] - out[j * 3 + 2]); const k = d / r;
      if (k > 2) bad++; if (k > worst) { worst = k; at = [P.getX(i), P.getY(i), P.getZ(i)].map((x) => +x.toFixed(2)); }
    }
  }
  return { kind, variant, worstEdgeStretch: +worst.toFixed(2), atRest: at, edgesOver2x: bad };
}

function dump(job) {
  const { name, kind = 'camel', variant = 0, walk = 0, walkK = 0, t = 1, headDip = 0, headYaw = 0, old = false } = job;
  const b = get(kind, variant, old);
  b.pose({ pos: V(), heading: 0, walk: walk * b.stride, walkK, t, headDip, headYaw }); b.group.updateMatrixWorld(true);
  b.skinMesh?.skeleton.update();
  const meshes = []; const v = V(); const im = new THREE.Matrix4(); const world = new THREE.Matrix4();
  const visit = (o) => {
    if (!o.visible) return;
    if (o.isMesh) {
      const g = o.geometry; const P = g.attributes.position; const C = g.attributes.color; const N = g.attributes.normal; const m = o.material;
      const count = o.isInstancedMesh ? o.count : 1;
      const out = { pos: [], col: [], wool: [], rest: [], rn: [], tri: [], rough: m.roughness ?? 1, metal: m.metalness ?? 0, coat: m.clearcoat ?? 0, basic: !!m.isMeshBasicMaterial, fur: m.userData.fur || null };
      const idx = g.index ? g.index.array : [...Array(P.count).keys()];
      for (let c = 0; c < count; c++) {
        world.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(c, im); world.multiply(im); }
        const base = out.pos.length / 3;
        for (let i = 0; i < P.count; i++) {
          if (o.isSkinnedMesh) o.getVertexPosition(i, v); else v.fromBufferAttribute(P, i);
          v.applyMatrix4(world); out.pos.push(+v.x.toFixed(5), +v.y.toFixed(5), +v.z.toFixed(5));
          const col = m.vertexColors && C ? [C.getX(i), C.getY(i), C.getZ(i)] : [1, 1, 1];
          out.col.push(col[0] * m.color.r, col[1] * m.color.g, col[2] * m.color.b);
          out.wool.push(g.attributes.woolK ? 0.12 + 0.88 * g.attributes.woolK.getX(i) : 1);
          out.rest.push(P.getX(i), P.getY(i), P.getZ(i)); out.rn.push(N.getX(i), N.getY(i), N.getZ(i));
        }
        for (const i of idx) out.tri.push(base + i);
      }
      meshes.push(out);
    }
    o.children.forEach(visit);
  };
  visit(b.group);
  const head = b.head.getWorldPosition(V());
  const texs = {};
  b.group.traverse((o) => { const f = o.material?.userData?.fur; if (f && !texs[f.tex]) { let t2; o.material.onBeforeCompile({ uniforms: (t2 = {}), vertexShader: '', fragmentShader: '' }); const img = t2.furMap.value.image; texs[f.tex] = { w: img.width, d: Array.from(img.data.filter((_, i) => i % 4 === 0)) }; } });
  fs.writeFileSync(path.join(outdir, `${name}.json`), JSON.stringify({ job: { ...job, kind }, head: head.toArray(), meshes, texs }));
}

if (rest.includes('--measure')) for (const [k, v] of [['camel', 0], ['camel', 1], ['camel', 2], ['donkey', 0], ['lamb', 0]]) { console.log(JSON.stringify(measure(k, v))); console.log(JSON.stringify(stretch(k, v))); }
const file = rest.find((x) => x.endsWith('.json'));
if (file) for (const j of JSON.parse(fs.readFileSync(file, 'utf8'))) dump(j);
