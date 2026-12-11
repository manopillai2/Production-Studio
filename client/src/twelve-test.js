// Standalone test harness for the Twelve Days modules (episode 51). Not part of the studio app. Open /twelve.html?mods=world,animals,crowd,cast
// v2 modules carry a 2 suffix: ?mods=world2,village2,animals2,crowd2,cast2 (any subset), or ?mods=stage2 (TwelveStage2 with every v2 module that exists; frames may carry pool: 'auto' | [lights]).
// window.__shoot([{ t, cam: [x,y,z, lx,ly,lz, fov] }]) -> jpeg data URLs.  window.__probe(t) -> module probes.
import * as THREE from 'three';
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') || 960), H = Number(q.get('h') || 540);
const FILE = { world: ['TwelveWorld', 'buildWorld'], animals: ['TwelveAnimals', 'buildAnimals'], crowd: ['TwelveCrowd', 'buildCrowd'], cast: ['TwelveCast', 'buildCast'] };
const CAP = { world: 'World', village: 'Village', animals: 'Animals', crowd: 'Crowd', cast: 'Cast' };
const pick = (mod) => { const names = Object.keys(mod).filter((k) => /^build[A-Z]/.test(k)); return mod[names.find((k) => k.endsWith('2')) || names[0]]; };
const MAP = Object.fromEntries(Object.entries(FILE).map(([k, [f, fn]]) => [k, () => import(/* @vite-ignore */ `./engine/${f}.js`).then((m) => m[fn])]));
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('app').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(q.get('sky') || '#9fbde8');
scene.add(new THREE.HemisphereLight('#f0f4ff', '#eeeae6', 1.0));
const sun = new THREE.DirectionalLight('#fffaf5', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); scene.add(sun, sun.target);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 140 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 1500);
const mods = [];
const names = (q.get('mods') || 'world').split(',').filter(Boolean);
let stage2 = null;
for (const n of names) {
  try {
    if (n === 'stage2') { const { TwelveStage2 } = await import('./engine/TwelveStage2.js'); stage2 = await TwelveStage2.create(); scene.add(stage2.group); window.__stage2 = stage2; if (stage2.missing.length) window.__missing = stage2.missing; mods.push({ name: 'stage2', group: stage2.group, update: (t, cam) => stage2.pose(t, cam), probe: (t) => stage2.probe(t) }); continue; }
    let build; if (MAP[n]) build = await MAP[n](); else if (n.endsWith('2') && CAP[n.slice(0, -1)]) build = pick(await import(/* @vite-ignore */ `./engine/Twelve${CAP[n.slice(0, -1)]}2.js`)); else throw new Error('unknown module ' + n);
    const m = build({}); m.name = n; scene.add(m.group); mods.push(m);
  } catch (e) { console.error('module', n, e); window.__errors = [...(window.__errors || []), `${n}: ${e.message}`]; }
}
window.__shoot = (frames) => frames.map(({ t, cam, sky, pool }) => {
  const [x, y, z, lx, ly, lz, fov] = cam;
  if (stage2) { stage2._shot = { setting: { twelve2: { pool } } }; stage2._look.set(lx, ly, lz); stage2._cam = camera; } camera.position.set(x, y, z); camera.up.set(0, 1, 0); camera.lookAt(lx, ly, lz); camera.fov = fov || 36; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  if (sky) scene.background.set(sky);
  sun.target.position.set(lx, ly, lz); sun.position.set(lx + 18, ly + 30, lz + 22); sun.target.updateMatrixWorld();
  for (const m of mods) m.update(t, camera);
  renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.88);
});
// probe keys drop the 2 suffix (world2 -> world) so the gate scripts read v1 and v2 the same way; stage2 returns { world, village, animals, crowd, cast } itself
window.__probe = (t) => { const o = {}; for (const m of mods.filter((q) => q.probe)) { if (m.name === 'stage2') Object.assign(o, m.probe(t)); else o[m.name.replace(/2$/, '')] = m.probe(t); } return o; };
window.__info = () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, mods: mods.map((m) => m.name) });
if (stage2) import('./engine/TwelveStage2.js').then((m) => { window.__trackKeys = m.makeTrackKeys; });
window.__ready = true;
