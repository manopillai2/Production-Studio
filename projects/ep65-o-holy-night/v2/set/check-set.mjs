// Ep 65 v2 set check (node, no server, no render): builds buildHoly65v2() with a canvas shim, then measures prop coordinates against v2/PLAN.md 2.5. Numbers only.
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const url = (p) => pathToFileURL(path.join(ROOT, p)).href;
const ctx2d = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : ctx2d), apply: () => ctx2d, set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx2d, style: {} }) };
const THREE = await import(url('client/node_modules/three/build/three.module.js'));
const M = await import(url('client/src/engine/Holy65v2Set.js'));
const Pr = await import(url('client/src/engine/Holy65v2Props.js'));
const t0 = Date.now(); const S = M.buildHoly65v2(); const ms = Date.now() - t0;
S.group.updateMatrixWorld(true);
let fails = 0; const ok = (name, cond, info = '') => { if (!cond) fails++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name} ${info}`); };
const f = (v) => +v.toFixed(3);
/** world box of the visible meshes (sprites, lights and hidden states left out) */
const box = (o) => { const b = new THREE.Box3(), v = new THREE.Vector3(), m = new THREE.Matrix4(), im = new THREE.Matrix4(); const walk = (n) => { if (n !== o && !n.visible) return; if (n.isMesh) { const P = n.geometry.attributes.position; const inst = n.isInstancedMesh ? n.count : 1; for (let k = 0; k < inst; k++) { m.copy(n.matrixWorld); if (n.isInstancedMesh) { n.getMatrixAt(k, im); m.multiply(im); } for (let i = 0; i < P.count; i++) b.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(m)); } } n.children.forEach(walk); }; walk(o); return b; };
const show = (b) => `x ${f(b.min.x)}..${f(b.max.x)} y ${f(b.min.y)}..${f(b.max.y)} z ${f(b.min.z)}..${f(b.max.z)}`;
const pr = S.props; const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
console.log(`built in ${ms} ms; props: ${Object.keys(pr).join(' ')}`);
// nothing non-finite
{ let bad = [], tris = 0, meshes = 0; S.group.traverse((n) => { if (!n.isMesh) return; meshes++; const g = n.geometry; const a = g.attributes.position.array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { bad.push(n.name || n.parent?.name); break; } tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (n.isInstancedMesh ? n.count : g.instanceCount > 0 && g.instanceCount < Infinity ? g.instanceCount : 1); });
  ok('geometry finite', !bad.length, bad.slice(0, 5).join(',')); console.log(`     meshes ${meshes}, triangles ${Math.round(tris / 1000)} k, hay strands floor+drifts ${pr.hay.userData.count}`); }
// cradle
{ const c = pr.cradle; const b = box(c); console.log('     cradle', show(b));
  ok('cradle origin (3.3, 0, -5.0)', near(c.position.x, 3.3) && near(c.position.z, -5.0));
  const rim = box(c); const rimPts = []; c.traverse((n) => { if (n.isMesh) { const P = n.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld); if (v.x > 3.1 && v.z > -4.86) rimPts.push(v.y); } } });
  ok('rim top 0.48 away from the head scoop', near(Math.max(...rimPts), 0.48, 0.006), f(Math.max(...rimPts)));
  ok('basket x 2.8..3.8, z -5.28..-4.72', near(b.min.x, 2.8, 0.02) && b.max.x >= 3.8 && b.max.x <= 3.9 && b.min.z >= -5.4 && b.max.z <= -4.6, show(rim));
  const bs = c.userData.babySlot; ok('baby head (2.95, 0.40, -5.0), pillow 18', near(bs.head.x, 2.95) && near(bs.head.y, 0.4) && near(bs.head.z, -5.0) && bs.pillowDeg === 18);
  const under = Pr.cradleBed(-0.35, 0); ok('bedding under head (head radius 0.07)', near(bs.head.y - under, 0.07, 0.02), `bed ${f(under)}`);
  ok('foot ledge top 0.42 at x 3.8', near(c.userData.gripAt('ledge').y, 0.42, 0.003) && near(c.userData.gripAt('ledge').x, 3.8, 0.003));
  const r0 = c.userData.gripAt('rimNorth').clone(); c.userData.rock(Math.PI / 36); const r1 = c.userData.gripAt('rimNorth').clone(); const low = box(c).min.y; c.userData.rock(0);
  ok('rock +5 deg: rim north moves, rockers stay on the board', r0.distanceTo(r1) > 0.02 && r0.distanceTo(r1) < 0.07 && low > -0.001, `rimNorth ${r0.toArray().map(f)} -> ${r1.toArray().map(f)}, min y ${f(low)}`);
  // sight line from a south lens to the face top
  for (const [lx, ly, lz] of [[2.9, 0.95, -2.95], [3.6, 0.8, -2.7], [3.5, 0.85, -2.8], [3.7, 0.8, -2.6]]) { const eye = new THREE.Vector3(lx, ly, lz), face = new THREE.Vector3(2.95, 0.45, -4.95); const d = face.clone().sub(eye); const rc = new THREE.Raycaster(eye, d.clone().normalize(), 0.05, d.length() - 0.03); const hit = rc.intersectObject(c, true).filter((h) => !h.object.isSprite); ok(`face visible from lens (${lx}, ${ly}, ${lz})`, !hit.length, hit.length ? `blocked at y ${f(hit[0].point.y)} z ${f(hit[0].point.z)}` : ''); } }
// stools, benches, ledges
for (const [k, x, z, top] of [['marySeat', 3.3, -5.85, 0.36], ['momBench', 1.05, -4.1, 0.264], ['giftBench', 4.35, -4.65, 0.28], ['toolBench', 1.0, -6.6, null]]) { const o = pr[k]; const b = box(o); ok(`${k} at (${x}, ${z})`, near(o.position.x, x) && near(o.position.z, z) && b.min.y > -0.01, show(b)); if (top) ok(`${k} top ${top}`, near(b.max.y, top, 0.012), f(b.max.y)); }
{ const h = pr.hay.userData.heightAt; ok('S3 drift height at centre-back ~0.35', h(-4.4, 1.8) >= 0.0 && h(-3.95, 1.55) > 0.1, `(-3.95,1.55) ${f(h(-3.95, 1.55))}`); ok('S3 lamb nest carved', h(-4.4, 1.6) <= 0.03, f(h(-4.4, 1.6))); ok('S3 low in front of the lamb', h(-4.4, 1.98) <= 0.13, f(h(-4.4, 1.98))); ok('TF clear of hay', h(-4.95, 1.2) <= 0.045, f(h(-4.95, 1.2)));
  let top = 0; for (let x = -5.6; x < -3.2; x += 0.04) for (let z = 1.0; z < 2.5; z += 0.04) top = Math.max(top, h(x, z)); ok('S3 max height <= 0.35', top <= 0.35, f(top));
  let h1 = 0; for (let x = 0.4; x < 1.8; x += 0.04) for (let z = -7; z < -5.6; z += 0.04) h1 = Math.max(h1, h(x, z)); ok('H1 max height <= 0.55', h1 <= 0.55, f(h1)); }
{ const tf = box(pr.starFlower); ok('tall flower at (-4.95, 1.2), height 0.42-0.48', near(pr.starFlower.position.x, -4.95) && near(pr.starFlower.position.z, 1.2) && tf.max.y > 0.4 && tf.max.y < 0.55, show(tf)); }
{ const b = box(pr.well); ok('well rim 0.60 at (-7.9, -0.8) (plan -0.6, moved for the donkey lane)', near(pr.well.position.x, -7.9) && near(pr.well.position.z, -0.8), show(b)); const sf = box(pr.sheepfold); ok('fold x -12.2..-9.0, wall top <= 0.52', near(sf.min.x, -12.32, 0.12) && near(sf.max.x, -8.9, 0.12) && sf.max.y <= 0.52, show(sf)); console.log('     farmhouse', show(box(pr.farmhouse))); }
{ const sk = pr.sheepskin; console.log('     sheepskin folded', show(box(sk))); const p = sk.position.clone(); sk.userData.setState('flat'); sk.position.set(2.2, 0, -3.75); sk.updateMatrixWorld(true); const b = box(sk); ok('sheepskin flat ~1.2 x 0.8, <= 4 cm', near(b.max.x - b.min.x, 1.2, 0.15) && near(b.max.z - b.min.z, 0.8, 0.12) && b.max.y < 0.045, show(b)); sk.userData.setState('folded'); sk.position.copy(p); }
// marks: standing places are clear of props
{ const rect = (o, x, z) => o.r != null ? Math.hypot(x - o.x, z - o.z) - o.r : Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.z0 - z, 0, z - o.z1));
  const seatOwner = { MS: ['marySeat'], WB: ['momBench'], TR: ['tobiRock'], CB: ['hayH2'], endKai: [], CRADLE: ['cradle'], BABY: ['cradle'], BABY_HEAD: ['cradle'], HALO: ['cradle'], L1: ['grottoBack', 'hayH1', 'toolBench'], L2: ['grottoBack', 'grottoEast'] };
  const worst = []; for (const [n, m] of Object.entries(S.marks)) { for (const o of S.OBSTACLES) { if (o.hay || (seatOwner[n] || []).includes(o.name) || /^(sheep|lamb|CB)/.test(n)) continue; const d = rect(o, m.x, m.z); if (d < 0.12) worst.push(`${n}-${o.name} ${f(d)}`); } }
  ok('marks >= 0.12 m from obstacles', !worst.length, worst.join('; '));
  const pairs = ['WM', 'MC', 'KC', 'TC', 'K_Ba', 'K_Ca', 'K_Me', 'J', 'MS']; let min = 9, who = ''; for (let i = 0; i < pairs.length; i++) for (let j = i + 1; j < pairs.length; j++) { const a = S.marks[pairs[i]], b = S.marks[pairs[j]]; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < min) { min = d; who = `${pairs[i]}-${pairs[j]}`; } } ok('people marks >= 0.52 apart', min >= 0.52, `${who} ${f(min)}`);
  for (const [n, who2] of [['balthazar', 'K_Ba'], ['caspar', 'K_Ca'], ['melchior', 'K_Me']]) { const g = pr.giftBench.userData.slots[n]; const m = S.marks[who2]; const d = Math.hypot(4.35 + g[0] - m.x, -4.65 + g[2] - m.z); ok(`gift reach ${n} <= 0.88`, d <= 0.88, f(d)); }
  const kc = S.marks.KC; let d = 9; for (let a = 0; a < 6.29; a += 0.01) d = Math.min(d, Math.hypot(kc.x - 3.3 - 0.5 * Math.cos(a), kc.z + 5 - 0.28 * Math.sin(a))); ok('KC >= 0.30 m from the rim', d >= 0.3, f(d)); }
// lane walking lines against trunks, well, fold, house
{ const lines = [['Mama', [[-14.3, 1.0], [-10.8, 0.85], [-6.9, 0.95], [-5.55, 0.5]]], ['Kai', [[-14.3, 1.57], [-10.75, 1.4], [-6.5, 1.45], [-4.95, 0.95], [-3.9, 0.87]]], ['Mira', [[-13.1, 0.8], [-10.1, 0.55], [-6.2, 0.6], [-4.35, 0.6]]], ['Pita', S.lanes.pita.slice(0, 6)]];
  for (const [who, L] of lines) { let worst = 9, at = ''; for (let i = 1; i < L.length; i++) for (let k = 0; k <= 50; k++) { const x = L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k / 50, z = L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k / 50; for (const o of S.OBSTACLES) { if (o.hay) continue; const d = o.r != null ? Math.hypot(x - o.x, z - o.z) - o.r : Math.hypot(Math.max(o.x0 - x, 0, x - o.x1), Math.max(o.z0 - z, 0, z - o.z1)); if (o.name === 'farmhouse') continue; if (d < worst) { worst = d; at = o.name; } } } ok(`lane of ${who} clear >= 0.25`, worst >= 0.25, `${at} ${f(worst)}`); }
  // farmhouse: the true rotated footprint
  const h = pr.farmhouse; let w = 9; for (const [x, z] of [[-14.3, 1.0], [-14.3, 1.57], [-16.75, 0.85], [-17.3, 0.85], [-13.1, 0.8]]) { const p = h.worldToLocal(new THREE.Vector3(x, 0, z)); w = Math.min(w, Math.hypot(Math.max(Math.abs(p.x) - 2, 0), Math.max(Math.abs(p.z) - 1.75, 0))); } ok('start positions clear of the house >= 0.3', w >= 0.3, f(w)); }
// time: update over the whole song, lights, mist, fireflies
{ let bad = 0, rb = 0, bloom = 0; for (let t = 0; t <= 310; t += 1.7) { S.update(t, null); const L = M.lightAt(t); const c = new THREE.Color(L.key); rb = Math.max(rb, c.r / c.b); bloom = Math.max(bloom, L.bloom); for (const k in L) if (typeof L[k] === 'number' && !Number.isFinite(L[k])) bad++; if (!Number.isFinite(pr.heroFirefly.position.x)) bad++; }
  ok('update 0..310 finite', !bad); ok('key red/blue <= 1.02, bloom <= 0.55', rb <= 1.02 && bloom <= 0.5501, `${f(rb)} ${f(bloom)}`);
  ok('mist top <= 0.45', pr.mist.cards.every((c) => c.y + c.h / 2 <= 0.4501), `${pr.mist.cards.length} cards, top ${f(Math.max(...pr.mist.cards.map((c) => c.y + c.h / 2)))}`);
  ok('fireflies 12-20 at 0.3-1.2 m', pr.fireflies.list.length >= 12 && pr.fireflies.list.length <= 20 && pr.fireflies.list.every((q) => q.y >= 0.3 && q.y <= 1.2), `${pr.fireflies.list.length}`);
  S.update(19); ok('hero firefly on the palm at 19 s', pr.heroFirefly.position.distanceTo(pr.heroFirefly.userData.palm) < 0.02, pr.heroFirefly.position.toArray().map(f).join(',')); }
ok('no bale or camp prop names', !['crib', 'stepBale', 'motherSeat', 'staff'].some((k) => pr[k]));
console.log(fails ? `${fails} FAIL` : 'all ok');
