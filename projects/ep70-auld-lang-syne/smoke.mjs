// Headless smoke test and hand-gap measurement of the ep 70 stage over the sample shots.  node smoke.mjs [step s]
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const T0 = Date.now();
const { Auld70Stage } = await import(engine('Auld70.js')); const s = await Auld70Stage.create({ load, lib }); console.log('stage in', Date.now() - T0, 'ms');
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1, 2); cam.updateMatrixWorld(true);
const W = process.argv[3] ? process.argv[3].split(',').map((x) => x.split('-').map(Number)) : [[0, 187.5]]; const st = +(process.argv[2] || 0.12); const G = {}; let bad = 0;
for (const [a, b] of W) for (let t = a; t < b - 0.01; t += st) { try { s.pose(t, cam); for (const [n, a1] of Object.entries(s.actors)) { const h = a1.pos('Head'); if (![h.x, h.y, h.z].every(Number.isFinite)) { bad++; console.log('NaN', n, t); } } for (const [k, b] of Object.entries(s.tam.A.q.bones)) if (!b.quaternion.toArray().every(Number.isFinite)) { bad++; if (bad < 9) console.log('NaN tam', k, t); } for (const [n, g] of s.state.gaps) if (!G[n] || g > G[n][0]) G[n] = [g, t]; } catch (e) { bad++; if (bad < 4) console.log('ERR', t, e.stack.split('\n').slice(0, 4).join(' | ')); } }
s.group.traverse((o) => { if (o.isMesh && !o.geometry?.attributes?.position) { bad++; console.log('EMPTY MESH', o.name); } }); console.log('problems', bad); for (const [n, [g, t]] of Object.entries(G)) console.log(n.padEnd(14), g.toFixed(1), 'cm at', t.toFixed(2)); process.exit(0);
