// v2b-pets (17 Dec 2026, draft-11): palm-to-surface probe for every pet / toy touch window of ep 61.
// For each sampled frame: the palm point (A.palm.at in the hand bone, as the validator's sampler) to the NEAREST posed vertex of the
// touched object (toy: its meshes; lamb / cow: every mesh of the beast, skinned vertices posed by SkinnedMesh.getVertexPosition),
// minus the palm half thickness (0.012 m x height / 1.6, as tools/checks/v1-validation CONTACT.palmHalf). Negative = inside.
// For the carried toy also: the toy's offset from the palms' midpoint (spread = float / lag while carried).
// usage: node projects/ep61-away-in-a-manger-v2/v2/measure/pets-probe.mjs [fps=12] > out.json
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { projectShots } = await import(pathToFileURL(path.join(ROOT, 'tools/checks/v1-validation/gate.mjs')));
const AD = await import(pathToFileURL(path.join(ROOT, 'tools/checks/v1-validation/adapters/manger61.mjs')));
const shots = projectShots(61); const R = await AD.open({ ROOT, shots }); const S = R._S, THREE = R._THREE;
const fps = Number(process.argv[2] || 12);
if (process.env.TOY_P) { const [a, b] = process.env.TOY_P.split(",").map(Number); S.gifts.toy.palmAbs = a; S.gifts.toy.fingersIn = b; } // sweep
if (process.env.PETS_OFF) { const PR = await import(pathToFileURL(path.join(ROOT, 'client/src/engine/Manger61Props.js'))); if (PR.PETS_FLAGS) PR.PETS_FLAGS.toyGrip = false; } // the draft-10 toy grip, for before numbers
const v = new THREE.Vector3();
function cloud(root) { const pts = []; root.updateMatrixWorld(true); root.traverse((o) => { if (!o.isMesh || !o.visible) return; const pos = o.geometry.attributes.position; const step = Math.max(1, Math.floor(pos.count / 6000));
  for (let i = 0; i < pos.count; i += step) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); pts.push(v.x, v.y, v.z); } }); return pts; }
function near(p, pts) { let b = Infinity; for (let i = 0; i < pts.length; i += 3) { const d = (pts[i] - p.x) ** 2 + (pts[i + 1] - p.y) ** 2 + (pts[i + 2] - p.z) ** 2; if (d < b) b = d; } return Math.sqrt(b); }
const _av = new Map();
function armVerts(A, s) { const key = A.holder.uuid + s; if (_av.has(key)) return _av.get(key); const out = [];
  A.holder.traverse((m) => { if (!m.isSkinnedMesh) return; const bones = m.skeleton.bones; const want = new Set(bones.map((b, i) => (b.name.includes(`${s}ForeArm`) || b.name.includes(`${s}Hand`) ? i : -1)).filter((i) => i >= 0)); if (!want.size) return;
    const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; const idx = []; for (let i = 0; i < si.count; i++) { let best = 0, bi = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > best) { best = w; bi = si.getComponent(i, k); } } if (want.has(bi) && i % 2 === 0) idx.push(i); } if (idx.length) out.push([m, idx]); });
  _av.set(key, out); return out; }
const palm = (A, s) => { const hb = A.b[`${s}Hand`]; return A.palm?.[s]?.at ? hb.localToWorld(A.palm[s].at.clone()) : A.pos(`${s}Hand`); };
const half = (A) => 0.012 * (A.height || 1.6) / 1.6;
const out = { fps, windows: {} };
const W = [
  { id: 'toy-pick', from: 12.6, to: 14.6, kind: 'toy' }, { id: 'toy-carry-both-1', from: 14.6, to: 32.8, kind: 'toy' }, { id: 'toy-swap-1', from: 32.8, to: 33.9, kind: 'toy' },
  { id: 'toy-one-left', from: 33.9, to: 37.6, kind: 'toy' }, { id: 'toy-swap-2', from: 37.6, to: 38.7, kind: 'toy' }, { id: 'toy-carry-both-2', from: 38.7, to: 196.5, kind: 'toy', step: 4 },
  { id: 'toy-place', from: 196.5, to: 199.5, kind: 'toy' },
  { id: 'lamb-stroke', from: 216.2, to: 220.2, kind: 'pet', who: 'teo', side: 'Left', beast: 'lamb', core: [216.65, 219.6] },
  { id: 'cow-stroke', from: 252.1, to: 254.5, kind: 'pet', who: 'ama', side: 'Right', beast: 'cow', core: [252.55, 253.9] },
];
const only = process.argv[3] ? process.argv[3].split(',') : null;
for (const w of W) { if (only && !only.includes(w.id)) continue;
  const rows = []; const dt = (w.step || 1) / fps;
  for (let t = w.from; t <= w.to + 1e-6; t += dt) { S.pose(t); S.group.updateMatrixWorld(true);
    if (w.kind === 'toy') { const st = S.giftT.state('toy', t); const key = st.held || null; if (!key || st.mode === 'rest') continue; const A = S.actors[key.held];
      const pts = cloud(S.gifts.toy.group); const sides = key.hand === 'both' ? ['Left', 'Right'] : [key.hand];
      const g = {}; for (const s of sides) g[s] = +((near(palm(A, s), pts) - half(A)) * 100).toFixed(2);
      const c = new THREE.Vector3(); S.gifts.toy.group.getWorldPosition(c); const mid = sides.map((s) => palm(A, s)).reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / sides.length);
      // forearm clearance: the forearm axis (ForeArm -> Hand, 6 points, the last 30 % skipped: the wrist / hand) to the toy's surface, minus 0.7 x sleeveR
      const fore = {}; for (const s of sides) { const a = A.pos(`${s}ForeArm`), b = A.pos(`${s}Hand`); let m = Infinity; for (let k = 0; k <= 5; k++) m = Math.min(m, near(a.clone().lerp(b, k / 5 * 0.7), pts)); fore[s] = +((m - 0.7 * (A.sleeveR || 0.04)) * 100).toFixed(2); }
      // skin depth: Teo's forearm / hand / finger skin vertices (dominant bone) inside the toy's main wool ellipsoid (centre 0,0.07,-0.005; radii 6, 4.8, 7.5 cm)
      const inv = S.gifts.toy.group.matrixWorld.clone().invert(); const skin = {};
      for (const s of sides) { let worst = 0; for (const [m, idx] of armVerts(A, s)) for (const i of idx) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); const qx = v.x / 0.06, qy = (v.y - 0.07) / 0.048, qz = (v.z + 0.005) / 0.075; const r = Math.sqrt(qx * qx + qy * qy + qz * qz); if (r < 1) worst = Math.max(worst, (1 - r) * 0.048); } skin[s] = +(worst * 100).toFixed(2); }
      const hips = A.pos('Hips'); rows.push({ skinInCm: skin, skinMaxCm: Math.max(...Object.values(skin)), foreCm: fore, foreMinCm: Math.min(...Object.values(fore)), t: +t.toFixed(3), mode: st.mode, hand: key.hand, gapCm: g, worstCm: Math.max(...Object.values(g)), offCm: c.clone().sub(mid).toArray().map((x) => +(x * 100).toFixed(1)), toyAboveHipsCm: +((c.y - hips.y) * 100).toFixed(1) });
    } else { const A = S.actors[w.who]; const B = S[w.beast]; const pts = cloud(B.group); const p = palm(A, w.side); const d = (near(p, pts) - half(A)) * 100; const other = palm(A, w.side === 'Left' ? 'Right' : 'Left'); const tg = S.petTarget ? S.petTarget(t, w.core[0] - 0.45, w.beast) : null; /* the stroke TARGET (palm anchor) to the fur: the prediction where the touch is off this draft */ rows.push({ t: +t.toFixed(3), core: t >= w.core[0] && t <= w.core[1], gapCm: +d.toFixed(2), targetCm: tg ? +(near(tg.p, pts) * 100).toFixed(2) : null, otherCm: +((near(other, pts) - half(A)) * 100).toFixed(2) }); }
  }
  const core = rows.filter((r) => r.core !== false && (w.kind === 'pet' ? r.core : r.mode === 'held' || r.mode === 'swap'));
  const vals = core.map((r) => (w.kind === 'pet' ? r.gapCm : r.worstCm)); const sorted = [...vals].sort((a, b) => a - b);
  const offs = core.filter((r) => r.offCm).map((r) => r.offCm); const spread = offs.length ? [0, 1, 2].map((k) => { const a = offs.map((o) => o[k]); return +(Math.max(...a) - Math.min(...a)).toFixed(1); }) : null;
  const fm = core.filter((r) => r.foreMinCm != null).map((r) => r.foreMinCm);
  const sk = core.filter((r) => r.skinMaxCm != null).map((r) => r.skinMaxCm);
  out.windows[w.id] = { skinInMaxCm: sk.length ? Math.max(...sk) : null, skinIn15: sk.length ? sk.filter((x) => x > 1.5).length : null, foreMinCm: fm.length ? Math.min(...fm) : null, foreUnder0: fm.length ? fm.filter((x) => x < 0).length : null, frames: rows.length, coreFrames: core.length, maxCm: sorted.at(-1) ?? null, p50Cm: sorted[Math.floor(sorted.length / 2)] ?? null, minCm: sorted[0] ?? null, within1cm: core.length ? +(vals.filter((x) => x <= 1 && x >= -1).length / core.length).toFixed(2) : null, offSpreadCm: spread, rows };
  console.error(w.id, JSON.stringify({ ...out.windows[w.id], rows: undefined }));
}
console.log(JSON.stringify(out));
process.exit(0);
