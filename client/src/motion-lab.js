// Motion Lab page for tools/motion/lab-render.mjs: one scene, three camera views (front, side, three-quarter), white light.
// With compare, the stable version is drawn above the candidate.
import * as THREE from 'three';
import { loadGLTF } from './engine/three-common.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MotionLib } from './engine/human/MotionLib.js';
import { loadMotion } from './engine/motion/index.js';

const W = 1280, H = 720, HEAD = 60;
const modules = import.meta.glob('./engine/motion/lab/scenes/*.js');
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(W, H); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true;
const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d');
const load = async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene);
let lib, rows = [], def;

async function scenes() { const all = []; for (const k of Object.keys(modules).sort()) { try { all.push(...(await modules[k]()).default); } catch (e) { console.warn('skipped', k, e.message); } } return all; }
function stageFor() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0xdfe7ee);
  s.add(new THREE.HemisphereLight(0xffffff, 0xb8bcc0, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 1.4); d.position.set(2, 5, 3); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); const c = d.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; s.add(d);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0xcfd4cc })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true; s.add(floor);
  s.add(new THREE.GridHelper(40, 160, 0x8d948c, 0xb3b9b0)); // 25 cm squares: a sliding foot shows against them
  return s;
}
async function init(id, compare) {
  lib ||= await MotionLib.load({ readJSON: async (rel) => (await fetch(`/motionlib/${rel}`)).json() });
  def = (await scenes()).find((x) => x.id === id); if (!def) throw new Error(`no scene ${id}`);
  rows = [];
  for (const version of compare ? ['v1', 'v2'] : ['v2']) {
    const motion = await loadMotion('lab', { version }); const sc = await def.build({ motion, load, lib, THREE }); const scene = stageFor();
    for (const A of sc.actors) { scene.add(A.holder); A.obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); }
    for (const o of [sc.props, sc.objects]) if (o) { scene.add(o); o.traverse((m) => { if (m.isMesh) m.castShadow = true; }); }
    const row = { version, sc, scene }; row.need = measure(row, def.duration); rows.push(row);
  }
  return { duration: def.duration };
}
// where the scene wants the camera, or the middle of its characters
function focusOf(sc, t) {
  const f = sc.focus?.(t); if (f) return { ...f };
  const c = new THREE.Vector3(); let h = 0; for (const A of sc.actors) { c.add(A.pos('Hips')); h = Math.max(h, A.height || 1.2); } c.multiplyScalar(1 / sc.actors.length); return { x: c.x, z: c.z, height: h * 1.12 };
}
// nobody may be cut off: the tallest and widest the characters ever get around the focus point, over the whole clip
function measure(row, duration) {
  let top = 0, rad = 0; const bad = !row.sc.actors.length;
  for (let k = 0; k <= 16 && !bad; k++) {
    const t = (duration * k) / 16; row.sc.pose(t); row.scene.updateMatrixWorld(true); const f = focusOf(row.sc, t); if (f.y != null) return null; // a deliberate close-up
    for (const A of row.sc.actors) { const H = A.height || 1.2; for (const n of ['Head', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'Hips']) {
      const p = A.pos(n); top = Math.max(top, p.y + H * (n === 'Head' ? 0.42 : 0.08)); rad = Math.max(rad, Math.hypot(p.x - f.x, p.z - f.z) + H * (n === 'Head' ? 0.2 : 0.08)); } }
    for (const group of [row.sc.props, row.sc.objects]) if (group) {   // props too, up to a limit (no huge scenery)
      const box = new THREE.Box3().setFromObject(group); if (box.isEmpty()) continue; const H = Math.max(...row.sc.actors.map((A) => A.height || 1.2));
      const r = Math.max(...[box.min.x, box.max.x].flatMap((x) => [box.min.z, box.max.z].map((z) => Math.hypot(x - f.x, z - f.z))));
      rad = Math.max(rad, Math.min(r, H * 0.9)); top = Math.max(top, Math.min(box.max.y, H * 1.6));
    }
  }
  return { top, width: rad * 2 };
}
const VIEWS = [['front', 0], ['side', Math.PI / 2], ['three-quarter', Math.PI / 4]];
const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 100);
function frame(t) {
  renderer.setScissorTest(true); renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.setClearColor(0xffffff); renderer.clear();
  const rh = (H - HEAD) / rows.length; const vw = Math.floor(W / 3);
  rows.forEach((row, r) => {
    row.sc.pose(t); row.scene.updateMatrixWorld(true);
    const f = focusOf(row.sc, t); if (row.need) { f.height = Math.max(f.height, row.need.top); f.width = Math.max(f.width || 0, row.need.width); }
    VIEWS.forEach(([, az], i) => {
      cam.aspect = (vw - 2) / rh; cam.updateProjectionMatrix();
      const size = Math.max(f.height, (f.width || 0) / cam.aspect); const dist = (size * 0.5) / Math.tan((cam.fov * Math.PI) / 360) * 1.12; const cy = f.y ?? f.height * 0.47;
      cam.position.set(f.x + Math.sin(az) * dist, cy + size * 0.12, f.z + Math.cos(az) * dist); cam.lookAt(f.x, cy, f.z);
      const y = H - HEAD - (r + 1) * rh; renderer.setViewport(i * vw + 1, y + 1, vw - 2, rh - 2); renderer.setScissor(i * vw + 1, y + 1, vw - 2, rh - 2); renderer.render(row.scene, cam);
    });
  });
  g.drawImage(renderer.domElement, 0, 0);
  g.fillStyle = '#1f2a33'; g.fillRect(0, 0, W, HEAD); g.fillStyle = '#fff'; g.font = 'bold 26px sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText(def.title, 16, 22); g.font = '17px sans-serif'; g.fillText(`movement: ${def.source}    ${t.toFixed(1)} s`, 16, 46);
  g.textAlign = 'center'; VIEWS.forEach(([n], i) => g.fillText(n, i * vw + vw / 2 + 120, 30));
  if (rows.length > 1) { g.textAlign = 'left'; g.font = 'bold 18px sans-serif'; rows.forEach((row, r) => { const y = HEAD + r * rh + 20; g.fillStyle = '#1f2a33'; g.fillText(row.version === 'v1' ? 'BEFORE (current stable v1)' : 'NEW (candidate v2)', 12, y); }); }
  return out.toDataURL('image/jpeg', 0.9);
}
window.LAB = { list: async () => (await scenes()).map((s) => ({ id: s.id, title: s.title, group: s.group || s.title, duration: s.duration, source: s.source })), init, frame };
