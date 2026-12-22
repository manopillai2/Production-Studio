// Runs the set/props code with a strict fake canvas so every canvas draw path executes (unknown methods throw)
const OK = new Set('fillRect strokeRect beginPath moveTo lineTo arc ellipse closePath fill stroke fillText strokeText roundRect rect createLinearGradient createRadialGradient setLineDash save restore translate rotate scale clip quadraticCurveTo bezierCurveTo measureText clearRect drawImage createPattern getImageData putImageData arcTo setTransform'.split(' '));
let calls = 0; const grad = { addColorStop() {} };
const ctx = new Proxy({}, { get: (t, k) => { if (k in t) return t[k]; if (!OK.has(k)) throw new Error('canvas method not in the 2D API: ' + String(k)); return (...a) => { calls++; if (/Gradient/.test(k)) return grad; if (k === 'measureText') return { width: 10 }; if (k === 'getImageData') return { data: new Uint8ClampedArray(4 * a[2] * a[3]) }; return undefined; }; }, set: (t, k, v) => { t[k] = v; return true; } });
const cv = () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, addEventListener() {} });
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
globalThis.document = { createElement: (n) => { if (n !== 'canvas') throw new Error('createElement ' + n); return cv(); } };
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.updateMatrixWorld(true);
for (const t of [1, 40, 100, 130, 150, 170]) s.pose(t, cam);
console.log('canvas calls', calls, 'ok'); process.exit(0);
