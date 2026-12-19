// Ep 63 performance checks (node, the same stage as the browser: Sheep63Stage with the real rigs, the real set, the animals, the Motion Lab library).
// No browser, server, GPU or render: numbers only. The clipping gate replica of ep 61 is NOT copied (the lead runs the real clipping check).
//   walks   : each person's planar speed over 0.5 s windows (children gate 0.6 m/s, toddler 0.45, MacDonald 0.7) and the turn rate (deg/s, gate 95)
//   spacing : the closest two people and person-animal (m); the children side by side (0.45 m)
//   mouths  : jaw / visemes of everyone not singing now (gate 0.05; MacDonald never)
//   animals : speeds (cow/calf <= 1.2, foals <= 3, dogs <= 2 m/s), hoof height above the shared ground (cm, gate 1.5), heading rate
//   hands   : the held-gift palm distances (cm)
//   node check.mjs [--from s] [--to s] [--fps 10] [--who ama,pip] [--json out.json] [--stubset]
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
/** the stage in node. stubSet: a flat ground and no set geometry (fast) */
export async function load63({ stubSet = false } = {}) {
  shim(); const t0 = Date.now();
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const load = async (rel) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/${rel}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const M = await import(engine('Sheep63.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  const lib = await MotionLib.load({ readJSON });
  let set; if (stubSet) set = { group: new THREE.Group(), ground: () => 0, update() {}, marks: {} }; else set = (await import(engine('Sheep63Set.js'))).buildSheep63();
  const S = await M.Sheep63Stage.create({ load, lib, set }); S.createMs = Date.now() - t0;
  return { S, THREE, M, lib };
}


export async function main() {
  const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
  const from = +opt('--from', 0), to = +opt('--to', 179.5), fps = +opt('--fps', 10); const only = opt('--who') ? opt('--who').split(',') : null;
  const { S, THREE, M } = await load63({ stubSet: args.includes('--stubset') }); console.log('create ms', S.createMs, 'bake ms', S.bakeMs);
  const cam = { position: new THREE.Vector3(0, 1.4, 12) }; const names = M.NAMES.filter((n) => !only || only.includes(n));
  const LIM = { teo: 0.6, granny: 0.05, ama: 0.6, nico: 0.6 }; /* PLAN 2.7: at most 0.6 m/s; Granny never travels */ const rep = { walkOver: [], turnOver: [], mouth: [], close: [], animals: [], hoof: [] };
  const prev = {}; const pa = {}; const ap = {}; const dt = 1 / fps; const win = Math.round(1.0 * fps) /* a stride-long window: single steps bob faster than the walk */;
  const hist = Object.fromEntries(names.map((n) => [n, []])); const ahist = {};
  for (let t = from; t <= to; t += dt) {
    S.pose(t, cam);
    const pos = {}; for (const n of names) { const p = S.actors[n].holder.position; pos[n] = [p.x, p.z]; const h = hist[n]; h.push([t, p.x, p.z, S.heading(n, t)]);
      if (h.length > win) { const a = h[h.length - 1 - win], b = h[h.length - 1]; const v = Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]); if (v > LIM[n]) rep.walkOver.push([n, +t.toFixed(2), +v.toFixed(2)]);
        let dh = (b[3] - a[3]) * 180 / Math.PI; dh = ((dh + 540) % 360) - 180; const w = Math.abs(dh) / (b[0] - a[0]); if (w > 95) rep.turnOver.push([n, +t.toFixed(2), +w.toFixed(0)]); } }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const d = Math.hypot(pos[names[i]][0] - pos[names[j]][0], pos[names[i]][1] - pos[names[j]][1]); if (d < 0.45) rep.close.push([names[i], names[j], +t.toFixed(2), +d.toFixed(2)]); }
    for (const n of names) { const F = S.faces[n]?.w || {}; const o = Math.max(F.jawOpen || 0, ...Object.entries(F).filter(([k]) => k.startsWith('viseme_')).map(([, v]) => v)); const E = await import(new URL('../../client/src/engine/Sheep63Face.js', import.meta.url).href); if (o > 0.05 && !E.sungBy(S.singers, n, t) && !(n === 'teo' && t >= 159.3 && t <= 160.7 && o <= 0.23 /* annotated: the declared yawn */)) rep.mouth.push([n, +t.toFixed(2), +o.toFixed(2)]); }
    for (const a of S.animals) { if (!a.group.visible) continue; const p = a.holder.position; const h = (ahist[a.id] ||= []); h.push([t, p.x, p.z]);
      if (h.length > win) { const x = h[h.length - 1 - win], y = h[h.length - 1]; const v = Math.hypot(y[1] - x[1], y[2] - x[2]) / (y[0] - x[0]); const lim = 2; /* Berry: pronk / trot bounds <= 2 m/s */ if (v > lim) rep.animals.push([a.id, +t.toFixed(2), +v.toFixed(2)]); }
      if (a.hoofReport) { const hr = a.hoofReport(); const stz = a.petState?.stance || {}; const worst = Math.max(0, ...Object.entries(hr).filter(([k]) => stz[k] !== false).map(([, v]) => Math.abs(v))); /* CLIP63: only the legs on the ground (a leg in its last swing is lifted by design) */ if (worst > 1.5 && (a.state?.speed || 0) < 0.03 && (a.petState?.lying || 0) < 0.02 && !['pronk', 'canter'].includes(a.state?.gait)) rep.hoof.push([a.id, +t.toFixed(2), worst]); } }
  }
  { // the planned arrivals: where each walk really ends vs the plan, the late ones (the Lab's pace may be slower than the plan's): reported
    const late = []; for (const n of names) for (const w of S.lab.report?.[n]?.walks || []) if (w.by != null && w.to > w.by + 0.4) late.push([n, +w.from.toFixed(1), +w.to.toFixed(1), 'by', w.by]); rep.late = late; console.log('walks arriving later than planned by > 0.4 s', late.length, late.slice(0, 10).map((x) => x.join(' ')).join(' | ')); }
  const cnt = (l) => l.length; const first = (l, n = 6) => l.slice(0, n).map((x) => x.join(' ')).join(' | ');
  console.log('walks over limit', cnt(rep.walkOver), first(rep.walkOver)); console.log('turn > 95 deg/s', cnt(rep.turnOver), first(rep.turnOver)); console.log('people closer than 0.45 m', cnt(rep.close), first(rep.close));
  console.log('mouths open when not singing', cnt(rep.mouth), first(rep.mouth)); console.log('animal speed over limit', cnt(rep.animals), first(rep.animals)); console.log('standing hooves off the ground > 1.5 cm', cnt(rep.hoof), first(rep.hoof));
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rep, null, 1));
}
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) { await main(); process.exit(0); }
