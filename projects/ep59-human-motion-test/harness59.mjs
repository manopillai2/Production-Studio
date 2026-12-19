// Headless loader for the ep 59 movement test stage (HumanTest59) in node: real v3 rigs, the neutral set, the baby; canvas stubbed.
//   const { S, THREE } = await loadTest({ lib: 'auto' | 'synthetic', armBake: true })
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { register } from 'node:module';
import { ROOT, engine } from '../ep58-away-in-a-manger/natural/harness.mjs';
let shimmed = false;
function shim() { // the same shims as the ep 58 harness (JSON imports, a canvas stub)
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
export { ROOT };
export async function loadTest({ lib = 'auto', armBake = process.env.ARMBAKE !== '0', data = null } = {}) {
  shim();
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const load = async (n) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/episode-58-cast/${n}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const T = await import(engine('HumanTest59.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  let L = null; if (lib === 'auto') { try { L = await MotionLib.load({ readJSON }); } catch (e) { console.error('library load failed:', e.message); } }
  const t0 = Date.now();
  const S = await T.HumanTest59.create({ load, lib: L || undefined, readJSON: L ? readJSON : async () => { throw new Error('no library'); }, data: data || undefined, armBake });
  S.createMs = Date.now() - t0;
  return { S, THREE, T };
}
