// Headless loader for the ep 60 Lab stage (client/src/engine/Rose60Lab.js) in node: the real cast GLBs, the real Rose60Set.js, the motion library.
//   const { S, THREE, cam } = await loadRose60Lab()
// No server, no vite, no render: node only (json imports and /media fetches are shimmed, canvas is a stub).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
import { register } from 'node:module';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const noop = () => {};
let shimmed = false;
function shim() {
  if (shimmed) return; shimmed = true;
  register('data:text/javascript,' + encodeURIComponent('export async function load(url, ctx, next) { if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } }); return next(url, ctx); }'));
  globalThis.self ??= globalThis; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close: noop });
  globalThis.ProgressEvent ??= class { constructor(t, o) { this.type = t; Object.assign(this, o); } };
  const ctx = new Proxy({}, { get: (t, k) => (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop: noop }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : t[k] ?? noop), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => ctx, toDataURL: () => '', addEventListener: noop }), createElementNS: () => ({ style: {}, addEventListener: noop }) };
  const RealRequest = globalThis.Request; globalThis.Request = class extends RealRequest { constructor(u, o) { super(typeof u === 'string' && u.startsWith('/') ? 'http://x.local' + u : u, o); } };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { let s = String(u?.url ?? u).replace('http://x.local', ''); if (s.startsWith('/media/')) return new Response(fs.readFileSync(path.join(ROOT, 'storage', s)), { status: 200 }); return realFetch(u, o); };
}
export const engine = (f) => pathToFileURL(path.join(ROOT, 'client/src/engine', f)).href;
export async function loadRose60Lab() {
  shim();
  const THREE = await import(pathToFileURL(path.join(ROOT, 'client/node_modules/three/build/three.module.js')).href);
  const M = await import(engine('Rose60Lab.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  const t0 = Date.now(); const S = await M.Rose60Lab.create({ readJSON }); S.createMs = Date.now() - t0;
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 100); cam.position.set(-0.6, 0.9, 2.6); cam.lookAt(-0.6, 0.6, -1); cam.updateMatrixWorld(true);
  return { S, THREE, M, cam };
}
