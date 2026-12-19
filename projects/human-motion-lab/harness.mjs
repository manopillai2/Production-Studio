// Headless loader for the Motion Lab stage (client/src/engine/HumanLab.js) in node: real v3 rigs, the neutral set, the library.
//   const { S, THREE } = await loadLab({ data, only })
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { register } from 'node:module';
import { ROOT, engine } from '../ep58-away-in-a-manger/natural/harness.mjs';
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
export { ROOT };
export const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
export async function loadLab({ data = null, only = null } = {}) {
  shim(); const _t = Date.now(); const LG = (s) => process.env.LABDEBUG && console.log("[lab]", s, Date.now() - _t);
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  LG("three"); const load = async (n) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/episode-58-cast/${n}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const T = await import(engine('HumanLab.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  LG("engine"); const lib = await MotionLib.load({ readJSON }); LG("lib");
  const perf = data || JSON.parse(fs.readFileSync(path.join(ROOT, 'projects/human-motion-lab/performance-lab.json'), 'utf8'));
  const t0 = Date.now(); const S = await T.HumanLab.create({ load, lib, data: perf, only }); S.createMs = Date.now() - t0;
  return { S, THREE, T, perf };
}
