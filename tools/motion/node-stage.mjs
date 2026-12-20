// Run the engine in node (no browser, no renderer): a minimal DOM stand-in, GLB loading from storage, the motion library.
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const url = (rel) => pathToFileURL(path.join(ROOT, rel)).href;
export const engine = (f) => url(`client/src/engine/${f}`);
let done = false;
/** redirect: { 'File.js': 'tools/.../shim.mjs' } - imports of ./File.js inside the engine go to the shim */
export function setup(redirect = {}) {
  if (done) return; done = true;
  const map = Object.fromEntries(Object.entries(redirect).map(([k, v]) => [`./${k}`, url(v)]));
  const hooks = `const map=${JSON.stringify(map)};
    export async function resolve(s, ctx, next) { if (map[s] && ctx.parentURL && ctx.parentURL.includes('/client/src/engine/')) return { url: map[s], shortCircuit: true }; return next(s, ctx); }
    export async function load(u, ctx, next) { if (u.endsWith('.json')) return next(u, { ...ctx, importAttributes: { type: 'json' } }); return next(u, ctx); }`;
  register('data:text/javascript,' + encodeURIComponent(hooks));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
export async function kit() {
  setup();
  const THREE = await import(url('client/node_modules/three/build/three.module.js'));
  const { GLTFLoader } = await import(url('client/node_modules/three/examples/jsm/loaders/GLTFLoader.js'));
  const load = async (rel) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/${rel}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const lib = await MotionLib.load({ readJSON: async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8')) });
  return { THREE, load, lib };
}
