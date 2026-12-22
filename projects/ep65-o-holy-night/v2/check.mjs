// Ep 65 v2 performance checks (node; the same stage as the browser with the real rigs; no server, no render). Numbers only.
//   node v2/check.mjs [--from s] [--to s] [--fps 4] [--only gaps,lean,wrist,soles,walks,turns,mouths,spacing,cradle,animals,positions,log] [--every 10]
// The set is the real one (Holy65v2Set); realSet: false only freezes its update() (faster, for the camera solver). Split long runs with --from / --to.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, engine, load65 } from '../check.mjs';

const mod = (p) => pathToFileURL(path.join(ROOT, 'client/node_modules', p)).href;

export async function load65v2({ realSet = true, animals = true, v3 = false, v4 = false } = {}) {
  // v1's loader installs the node shims (json imports, fake document); a throw-away import of its module is all we need from it
  const { register } = await import('node:module');
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' || k === 'createImageData' ? (a, b, c, d) => ({ data: new Uint8ClampedArray(4 * (c || a || 1) * (d || b || 1)) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
  const t0 = Date.now();
  const THREE = await import(mod('three/build/three.module.js'));
  const { GLTFLoader } = await import(mod('three/examples/jsm/loaders/GLTFLoader.js'));
  const load = async (rel) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/${rel}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const M = await import(engine('Holy65v2.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const lib = await MotionLib.load({ readJSON: async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8')) });
  const set = (await import(engine('Holy65v2Set.js'))).buildHoly65v2();
  if (!realSet) set.update = () => {};
  const S = await M.Holy65v2Stage.create({ load, lib, set, animals, v3, v4 }); S.createMs = Date.now() - t0;
  return { S, THREE, M, lib };
}
void load65;

async function main() {
  const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
  const from = +opt('--from', 0), to = +opt('--to', 310), fps = +opt('--fps', 4), every = +opt('--every', 10);
  const only = opt('--only') ? opt('--only').split(',') : null; const on = (k) => !only || only.includes(k);
  const { S, THREE, M } = await load65v2();
  const { trunkLean } = await import(engine('motion/v2/skills/holy65bposture.js'));
  console.log(`created in ${(S.createMs / 1000).toFixed(1)} s; lamb stroke ${S.lambOK ? 'on' : 'off (palms together)'}, gap at trial ${((S.lambGap ?? 0) * 100).toFixed(1)} cm`);
  if (on('log')) console.log('walk log:', S.walkLog.filter((x) => x.log).map((x) => x.log).join(' | ') || 'no late events');
  if (on('walks')) for (const n of M.NAMES) for (const w of S.lab.report[n].walks) if (w.to > from && w.from < to) console.log(`  ${n.padEnd(9)} ${(+w.from).toFixed(1)}-${(+w.to).toFixed(1)}  ${w.len} m  ${w.mps} m/s  k ${w.k}`);
  const worst = (m, k, v, t) => { const o = m.get(k); if (!o || v > o.v) m.set(k, { v, t }); };
  const maps = Object.fromEntries(['gaps', 'soles', 'mouths', 'turns', 'heads', 'near', 'cradle', 'baby', 'animals', 'wrist', 'lean'].map((k) => [k, new Map()]));
  const lean = {}; const last = {}; const cam = { position: new THREE.Vector3(2.5, 0.9, 3) };
  // animal surfaces: ~250 skinned vertices per animal
  const meshes = {}; if (S.animals) for (const [id, a] of Object.entries(S.animals.byId)) { const list = []; a.holder.traverse((o) => { if (o.isMesh && o.geometry.attributes.position) list.push(o); }); const total = list.reduce((s, o) => s + o.geometry.attributes.position.count, 0); meshes[id] = { list, step: Math.max(1, Math.floor(total / 250)) }; }
  const surface = (id) => { const out = []; for (const o of meshes[id].list) { if (!o.visible) continue; for (let i = 0; i < o.geometry.attributes.position.count; i += meshes[id].step) out.push(o.localToWorld(o.getVertexPosition(i, new THREE.Vector3()))); } return out; };
  const PARTS = [['Head', 1], ['Spine2', 0.12], ['Hips', 0.11], ['LeftLeg', 0.05], ['RightLeg', 0.05], ['LeftFoot', 0.04], ['RightFoot', 0.04]];
  const vis = (n) => S.actors[n].holder.visible; let nextPos = from; const t0 = Date.now();
  const CR = { x: 3.3, z: -5.0, a: 0.5, b: 0.28, top: 0.48 };
  const rimDist = (p) => { let best = 9; for (let i = 0; i < 40; i++) { const u = (i / 40) * Math.PI * 2; best = Math.min(best, Math.hypot(p.x - CR.x - CR.a * Math.cos(u), p.z - CR.z - CR.b * Math.sin(u), Math.max(0, p.y - CR.top))); } return best; };
  for (let i = 0; ; i++) {
    const t = from + i / fps; if (t > to) break; S.pose(t, cam);
    if (on('gaps')) for (const g of S.gaps) worst(maps.gaps, g.label, g.gap * 100, t);
    const J = {}; for (const n of M.NAMES) if (vis(n)) J[n] = PARTS.map(([b, r]) => ({ p: b === 'Head' ? S.actors[n].headPoint() : S.actors[n].pos(b), r: b === 'Head' ? S.actors[n].headHalf : r, b }));
    for (const n of M.NAMES) {
      if (!vis(n)) continue; const A = S.actors[n]; const F = S.faces[n].w;
      if (on('soles')) { let low = 9; for (const v of S.soles[n]()) low = Math.min(low, v.y - S.ground(v.x, v.z)); worst(maps.soles, `${n} sink`, -low * 100, t); if (!S.posed[n]) worst(maps.soles, `${n} float (walk/stand)`, low * 100, t); }
      if (on('mouths') && n !== 'mama') { const m = Math.max(0, ...Object.entries(F).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v)); if (S.mouth(t)) worst(maps.mouths, `${n} viseme while sung`, m, t); }
      if (on('lean') && (S.exempt[n] || 0) < 0.02 && (S.seated[n] || !S.posed[n])) { const L = trunkLean(A); const k = `${n} ${S.seated[n] ? 'seated' : 'standing'}`; (lean[k] ||= { fwd: [], side: [], at: [] }); lean[k].fwd.push(L.fwd); lean[k].side.push(Math.abs(L.side)); lean[k].at.push(t); }
      if (on('wrist')) for (const [side, w] of Object.entries(S.wrist[n] || {})) { worst(maps.wrist, `${n} wrist back`, -w.flex || 0, t); worst(maps.wrist, `${n} wrist fwd`, w.flex || 0, t); worst(maps.wrist, `${n} wrist dev`, Math.abs(w.dev || 0), t); worst(maps.wrist, `${n} wrist twist`, Math.abs(w.twist || 0), t); void side; }
      const h = S.heading(n); const L = last[n]; if (on('turns') && L && t - L.t < 0.3 && !S.posed[n] && !L.posed) worst(maps.turns, `${n} body turn deg/s`, Math.abs(Math.atan2(Math.sin(h - L.h), Math.cos(h - L.h))) * 180 / Math.PI / (t - L.t), t); last[n] = { h, t, posed: S.posed[n] };
    }
    if (on('spacing')) for (let a = 0; a < M.NAMES.length; a++) for (let b = a + 1; b < M.NAMES.length; b++) { const na = M.NAMES[a], nb = M.NAMES[b]; if (!vis(na) || !vis(nb)) continue; const A = S.actors[na], B = S.actors[nb];
      worst(maps.heads, `${na}-${nb} head overlap cm`, (A.headHalf + B.headHalf - A.headPoint().distanceTo(B.headPoint())) * 100, t);
      const P = J[na][2].p, Q = J[nb][2].p; worst(maps.near, `${na}-${nb}`, -Math.hypot(P.x - Q.x, P.z - Q.z), t); }
    if (on('cradle')) { const head = S.babyHead();
      for (const n of M.NAMES) { if (!vis(n)) continue; const A = S.actors[n];
        for (const b of ['Hips', 'Spine', 'Spine2']) worst(maps.cradle, `${n} trunk to rim (cm, min)`, -rimDist(A.pos(b)) * 100, t);
        worst(maps.baby, `${n} head to baby head (cm, min)`, -(A.headPoint().distanceTo(head) - A.headHalf) * 100, t);
        for (const b of ['LeftHand', 'RightHand']) worst(maps.baby, `${n} hand to baby head (cm, min)`, -A.pos(b).distanceTo(head) * 100, t); } }
    if (on('animals') && S.animals) for (const id of Object.keys(meshes)) { const a = S.animals.byId[id]; if (!a.holder.visible) continue; const c = a.holder.getWorldPosition(new THREE.Vector3());
      const near = M.NAMES.filter((n) => J[n] && J[n].some((j) => j.p.distanceTo(c) < 2.6)); if (!near.length) continue; const V = surface(id);
      for (const n of near) { let best = 9; for (const j of J[n]) for (const v of V) { const d = v.distanceTo(j.p) - j.r; if (d < best) best = d; } worst(maps.animals, `${n}-${id} clearance cm (min)`, -best * 100, t); } }
    if (on('positions') && t >= nextPos) { nextPos += every; console.log(`t ${t.toFixed(0).padStart(3)} | ` + M.NAMES.filter(vis).map((n) => { const p = S.actors[n].pos('Hips'); return `${n} ${p.x.toFixed(2)},${p.z.toFixed(2)},${Math.round(S.heading(n) * 180 / Math.PI)}${S.posed[n] ? '*' : ''}`; }).join(' | ')); }
  }
  if (args.includes('--only') && only.includes('turnlist')) { const st = {}; const out = [];
    for (let i = 0; ; i++) { const t = from + i / 15; if (t > to) break; S.pose(t, cam); for (const n of M.NAMES) { if (!vis(n)) continue; const h = S.heading(n); const o = (st[n] ||= {}); const L = o.L; if (L && !S.posed[n] && !L.posed) { const v = Math.abs(Math.atan2(Math.sin(h - L.h), Math.cos(h - L.h))) * 180 / Math.PI * 15; if (v > 95) { if (o.run && t - o.run.b < 0.3) { o.run.b = t; o.run.v = Math.max(o.run.v, v); } else out.push(o.run = { n, a: t, b: t, v, h0: L.h * 180 / Math.PI }); o.run.h1 = h * 180 / Math.PI; } } o.L = { h, posed: S.posed[n] }; } }
    for (const r of out) console.log(`turn ${r.n} ${r.a.toFixed(2)}-${r.b.toFixed(2)} peak ${r.v.toFixed(0)} heading ${r.h0.toFixed(0)} to ${r.h1.toFixed(0)}`); }
  // foot slide: while a foot bone stays low (planted) its horizontal drift from where it landed (30 fps)
  if (args.includes('--only') && only.includes('slide')) { const st = {}; const bad = new Map(); const all = {}; const floorY = {};
    for (let i = 0; ; i++) { const t = from + i / 30; if (t > to) break; S.pose(t, cam);
      for (const n of M.NAMES) { if (!vis(n)) continue; for (const b of ['LeftToeBase', 'RightToeBase']) { const p = S.actors[n].pos(b); const k = n + ' ' + b; const h = p.y - S.ground(p.x, p.z); floorY[k] = Math.min(floorY[k] ?? 9, h);
        const down = h < floorY[k] + 0.008; const o = st[k];
        if (down && o && t - o.last < 0.05 && !S.posed[n]) { const d = Math.hypot(p.x - o.x, p.z - o.z); o.d = Math.max(o.d, d); o.last = t; }
        else { if (o && o.d > 0) { (all[n] ||= []).push(o.d * 100); if (o.d > 0.02) worst(bad, n, o.d * 100, o.t); } st[k] = down && !S.posed[n] ? { x: p.x, z: p.z, d: 0, t, last: t } : null; } } } }
    console.log('foot slide per planted stance, cm (limit 2): median / p95 / max, stances over 2');
    for (const [n, L] of Object.entries(all)) { L.sort((a, b) => a - b); console.log(`  ${n.padEnd(10)} ${L[L.length >> 1].toFixed(1)} / ${L[Math.floor(L.length * 0.95)].toFixed(1)} / ${L[L.length - 1].toFixed(1)}  ${L.filter((v) => v > 2).length} of ${L.length}${bad.get(n) ? '  worst @' + bad.get(n).t.toFixed(1) : ''}`); } }
  // a new visible action by a person or the baby: longest wait between starts (limit 4 s to 65 s, 6 s after)
  if (args.includes('--only') && only.includes('actions')) { const H = await import(engine('Holy65v2Hands.js')); const B = await import(engine('Holy65v2Baby.js')); const starts = [];
    const add = (t, what) => starts.push([t, what]);
    for (const [who, a, , k] of H.GESTURES) add(a, who + ' ' + k); for (const [who, , a] of H.WAVES) add(a, who + ' wave'); for (const [who, a] of H.CLAPS) add(a, who + ' clap');
    for (const x of H.TOUCHES) if (x[0] !== 'mary') add(x[2], x[0] + ' touch'); for (const x of H.HANDHOLDS) if (x[3] > 0) add(x[3], x[0] + ' takes hand'); for (const x of H.HIGHFIVES) add(x[3] - 0.7, 'high five'); add(H.SHH[0], 'shh'); add(H.FLOWER.pick - 1.6, 'picks flower');
    for (const p of H.PHASES) { if (p.pick[0] > 0) add(p.pick[0], p.who + ' picks ' + p.prop); if (p.put[0] > 0) add(p.put[0], p.who + ' puts ' + p.prop); for (const x of p.alt || []) add(x[0], p.who + ' shows ' + p.prop); }
    for (const n of M.NAMES) for (const w of S.lab.report[n].walks) add(+w.from, n + ' walks'); for (const [n, L] of Object.entries(M.POSTURES)) for (const P of L) { if (P.a > 0) add(P.a, n + ' ' + P.kind); if (P.b < 900) add(P.b, n + ' rises'); }
    for (const [n, L] of Object.entries(M.BOWS)) for (const x of L) add(x[0], n + ' bow'); for (const [n, L] of Object.entries(M.SWAY)) for (const x of L) add(x[0], n + ' sway');
    for (const p of Object.values(S.specs)) for (const e of p.events) if (e.act != null) add(e.act, p.name + ' act');
    for (const [a] of B.WAVE_BOTH) add(a, 'baby waves'); for (const [a] of B.REACH_BOTH) add(a, 'baby reaches');
    starts.sort((a, b) => a[0] - b[0]); const long = []; let prev = [0, 'start'];
    for (const x of [...starts.filter((x) => x[0] >= 0 && x[0] <= 310), [310, 'end']]) { const lim = prev[0] < 65 ? 4 : 6; if (x[0] - prev[0] > lim + 0.05) long.push(`${prev[0].toFixed(1)}-${x[0].toFixed(1)} (${(x[0] - prev[0]).toFixed(1)} s, after ${prev[1]})`); prev = x; }
    console.log(`new actions: ${starts.length}; waits over the limit: ${long.length}`); for (const l of long) console.log('  ' + l); }
  const print = (title, m, show, fmt = (v) => v.toFixed(2)) => { const L = [...m].filter(([, o]) => show(o.v)).sort((a, b) => b[1].v - a[1].v); if (!L.length) return; console.log(`\n${title}`); for (const [k, o] of L) console.log(`  ${k.padEnd(40)} ${fmt(o.v)} @${o.t.toFixed(2)}`); };
  const neg = (v) => (-v).toFixed(2);
  print('palm gaps cm (limit 1.5)', maps.gaps, () => true);
  print('soles cm (limit 2)', maps.soles, (v) => v > 1.3);
  print('listener visemes (limit 0.05)', maps.mouths, (v) => v > 0.05);
  print('body turn deg/s (limit 95)', maps.turns, (v) => v > 95);
  print('wrist deg (limits back 45, fwd 55, dev 25, twist 20)', maps.wrist, (v) => v > 1);
  print('head spheres overlap cm (limit 2)', maps.heads, (v) => v > 0.5);
  print('root distance m (people closer than 0.45)', maps.near, (v) => v > -0.45, neg);
  print('trunk to cradle rim cm (under 30)', maps.cradle, (v) => v > -30, neg);
  print('near the baby head cm (under 25)', maps.baby, (v) => v > -25, neg);
  print('person-animal clearance cm (under 50)', maps.animals, (v) => v > -50, neg);
  if (on('lean') && Object.keys(lean).length) { console.log('\ntrunk lean deg fwd median / p95 (standing adult 3/6, child 4/7, seated 8), side p95 (3)'); const q = (x, p) => [...x].sort((a, b) => a - b)[Math.floor((x.length - 1) * p)];
    for (const [k, L] of Object.entries(lean)) { const a = L.fwd.map(Math.abs); const i = a.indexOf(Math.max(...a)); console.log(`  ${k.padEnd(22)} ${q(a, 0.5).toFixed(1)} / ${q(a, 0.95).toFixed(1)}  max ${a[i].toFixed(1)} @${L.at[i].toFixed(1)}  side p95 ${q(L.side, 0.95).toFixed(1)}  n ${a.length}`); } }
  console.log(`\nsampled ${from}-${to} at ${fps} fps in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  process.exit(0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
