// Standalone test harness for the Twelve Days modules (episode 51). Not part of the studio app. Open /twelve.html?mods=world,animals,crowd,cast
// window.__shoot([{ t, cam: [x,y,z, lx,ly,lz, fov] }]) -> jpeg data URLs.  window.__probe(t) -> module probes.
import * as THREE from 'three';
const q = new URLSearchParams(location.search);
const W = Number(q.get('w') || 960), H = Number(q.get('h') || 540);
const FILE = { world: ['TwelveWorld', 'buildWorld'], animals: ['TwelveAnimals', 'buildAnimals'], crowd: ['TwelveCrowd', 'buildCrowd'], cast: ['TwelveCast2', 'buildCast'], figs: ['TwelveCast2Test', 'buildFigs'] };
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
for (const n of names) {
  try { const build = await MAP[n](); const m = build({}); m.name = n; scene.add(m.group); mods.push(m); } catch (e) { console.error('module', n, e); window.__errors = [...(window.__errors || []), `${n}: ${e.message}`]; }
}
window.__shoot = (frames) => frames.map(({ t, cam, sky }) => {
  const [x, y, z, lx, ly, lz, fov] = cam; camera.position.set(x, y, z); camera.up.set(0, 1, 0); camera.lookAt(lx, ly, lz); camera.fov = fov || 36; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  if (sky) scene.background.set(sky);
  sun.target.position.set(lx, ly, lz); sun.position.set(lx + 18, ly + 30, lz + 22); sun.target.updateMatrixWorld();
  for (const m of mods) m.update(t, camera);
  renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', 0.88);
});
window.__probe = (t) => Object.fromEntries(mods.filter((m) => m.probe).map((m) => [m.name, m.probe(t)]));
window.__info = () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, mods: mods.map((m) => m.name) });
window.__ready = true;
