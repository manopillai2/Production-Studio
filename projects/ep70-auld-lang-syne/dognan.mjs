import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Auld70Stage } = await import(engine('Auld70.js')); const s = await Auld70Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1, 0); cam.updateMatrixWorld(true);
const bad = {}; let n = 0; for (let t = 0; t < 187; t += 0.5) { s.pose(t, cam); n++; for (const [k, b] of Object.entries(s.tam.A.q.bones)) if (!b.matrixWorld.elements.every(Number.isFinite)) (bad[k] ||= []).push(t); }
console.log(n, 'times; bones with bad numbers:', Object.keys(bad).length ? JSON.stringify(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, v.length]))) : 'none');
const m = []; s.tam.group.traverse((o) => { if (o.isSkinnedMesh && /puppy_body/.test(o.name)) m.push(o); }); s.pose(52, cam); s.group.updateMatrixWorld(true);
for (const b of m[0].skeleton.bones) { const e = b.matrixWorld; const d = e.determinant(); console.log(b.name, 'y', (e.elements[13] * 100).toFixed(1), 'det^1/3', Math.cbrt(d).toFixed(3), b.quaternion.length().toFixed(3)); }
const g = m[0].geometry; console.log('index', g.index.count / 3, 'groups', g.groups.length, 'normal ok', [...g.attributes.normal.array].every(Number.isFinite), 'color ok', [...g.attributes.color.array].every(Number.isFinite), g.attributes.color.array.constructor.name, g.attributes.color.normalized);
let lo = 9, hi = -9; for (const v of g.attributes.color.array) { lo = Math.min(lo, v); hi = Math.max(hi, v); } console.log('color range', lo, hi); process.exit(0);
