// Headless loader for the ep 58 stages in node (same shims as ../check.mjs): real glb rigs, real set, baby and animals; canvas stubbed.
//   const { S, THREE, M } = await loadStage({ natural: true, cast: 'v3', lib: 'auto'|'synthetic' })
import fs from 'node:fs'; import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self = globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'canvas' ? {} : k === 'measureText' ? () => ({ width: 10 }) : k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx), set: () => true, apply: () => ctx });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {}, toDataURL: () => '' }), createElementNS: () => ({ style: {}, addEventListener() {} }) };
}
export const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
export async function loadStage({ natural = true, cast = natural ? 'v3' : 'v1', lib = 'auto', data = null } = {}) {
  shim();
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const { GLTFLoader } = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/examples/jsm/loaders/GLTFLoader.js')).href);
  const dir = cast === 'v1' ? '' : cast + '/';
  const load = async (n) => { const buf = fs.readFileSync(path.join(ROOT, `storage/media/episode-58-cast/${natural ? '' : dir}${n}.glb`)); const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength); return (await new Promise((res, rej) => new GLTFLoader().parse(ab, '', res, rej))).scene; };
  const M = await import(engine('Manger58.js'));
  if (!natural) return { S: await M.Manger58Stage.create({ load }), THREE, M };
  const N = await import(engine('Manger58Natural.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library');
  const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  let L = null; if (lib === 'auto' && fs.existsSync(path.join(libDir, 'library.json'))) { try { L = await MotionLib.load({ readJSON }); } catch (e) { console.error('library load failed:', e.message); } }
  const S = await N.Manger58Natural.create({ load, cast, lib: L || undefined, readJSON: L ? readJSON : async () => { throw new Error('no library'); }, data: data || undefined, armBake: process.env.ARMBAKE !== '0' });
  return { S, THREE, M, N };
}
