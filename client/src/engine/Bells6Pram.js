// Episode 43 preview v2: a proper pram (the v1 box-on-wheels was rejected). Open boat-shaped bassinet with a quilted inside,
// a ribbed folding hood at the far end, chrome frame with crossed struts, four spoked wheels and a curved handle.
// Origin on the ground under the middle of the bassinet; the pushing parent stands at -z; the baby sits facing -z.
import * as THREE from 'three';

const { PI, sin, cos } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const HANDLE = { x: 0.15, y: 0.9, z: -0.56 };

export function buildPram() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: '#B71F35', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  const cream = new THREE.MeshPhysicalMaterial({ color: '#FFF3DC', roughness: 0.9, sheen: 0.8, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#E8E4DC', metalness: 1, roughness: 0.18, envMapIntensity: 1.8 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#25252C', roughness: 0.85 });
  const leather = new THREE.MeshStandardMaterial({ color: '#6A3A22', roughness: 0.6 });
  const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const tube = (pts, r, m, seg = 32) => add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m));
  const W = 0.2;
  // side profile (z, y): flat rim, rounded belly
  const rim = 0.64, side = [[-0.37, rim], [-0.36, 0.52], [-0.3, 0.43], [-0.17, 0.385], [0.02, 0.37], [0.2, 0.39], [0.32, 0.45], [0.37, 0.54], [0.38, rim]];
  const shape = new THREE.Shape(); side.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y))); shape.closePath();
  for (const s of [-1, 1]) { const panel = add(new THREE.Mesh(new THREE.ShapeGeometry(shape), paint), s * W, 0, 0); panel.rotation.y = -PI / 2; }
  { const pos = [], idx = []; side.forEach(([z, y], i) => { pos.push(-W, y, z, W, y, z); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); add(new THREE.Mesh(q, paint)); }
  for (const s of [-1, 1]) { tube(side.map(([z, y]) => [s * (W + 0.002), y, z]), 0.009, chrome, 40); tube([[s * W, rim, -0.37], [s * (W + 0.004), rim + 0.004, 0], [s * W, rim, 0.38]], 0.022, cream, 20); }
  tube([[-W, rim, -0.37], [0, rim + 0.004, -0.38], [W, rim, -0.37]], 0.022, cream, 14); tube([[-W, rim, 0.38], [W, rim, 0.38]], 0.022, cream, 6);
  // snowflake on each side
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const bar = add(new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.14), cream), s * (W + 0.004), 0.5, 0); bar.rotation.x = (i * PI) / 3; }
  // quilted blanket over the baby's legs (the -z half), with a folded edge
  { const q = new THREE.PlaneGeometry(2 * W - 0.025, 0.42, 20, 20); q.rotateX(-PI / 2); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const u = x / W, v = z / 0.21; p.setY(i, 0.06 * (1 - u * u) * (1 - 0.4 * v * v) + 0.006 * Math.abs(sin(x * 48) * sin(z * 48))); } q.computeVertexNormals(); add(new THREE.Mesh(q, new THREE.MeshPhysicalMaterial({ color: '#F6C24E', roughness: 0.95, sheen: 0.8, sheenColor: new THREE.Color('#fff2c8'), side: THREE.DoubleSide })), 0, 0.605, -0.145); }
  tube([[-W + 0.02, 0.618, 0.065], [0, 0.685, 0.07], [W - 0.02, 0.618, 0.065]], 0.02, cream, 20);
  // pillow behind the baby
  const pillow = add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 18), cream), 0, 0.69, 0.28); pillow.scale.set(1.15, 0.85, 0.5);
  // folding hood: ribs over the far end
  { const R = 0.235; const hood = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 18, 0, PI, 0, PI * 0.62), paint); hood.rotation.set(0, 0, 0); add(hood, 0, rim, 0.31); hood.scale.set(0.92, 0.72, 0.55);
    for (const a of [0, 0.42, 0.84, 1.24]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = (i / 12) * PI; pts.push([-cos(t) * R * 0.93, rim + sin(t) * cos(a) * R * 0.73, 0.31 + sin(t) * sin(a) * R * 0.56]); } tube(pts, a ? 0.006 : 0.013, a ? chrome : cream, 24); } }
  // frame: crossed struts down to the two axles
  for (const s of [-1, 1]) { tube([[s * 0.17, 0.42, -0.22], [s * 0.2, 0.28, 0.04], [s * 0.235, 0.14, 0.3]], 0.012, chrome, 12); tube([[s * 0.175, 0.42, 0.22], [s * 0.2, 0.28, -0.04], [s * 0.235, 0.15, -0.31]], 0.012, chrome, 12); }
  tube([[-0.25, 0.13, 0.3], [0.25, 0.13, 0.3]], 0.009, chrome, 4); tube([[-0.25, 0.15, -0.31], [0.25, 0.15, -0.31]], 0.009, chrome, 4);
  // handle: from the bassinet end, up and back to the parent's hands
  for (const s of [-1, 1]) tube([[s * 0.185, 0.54, -0.34], [s * 0.19, 0.74, -0.43], [s * HANDLE.x, HANDLE.y, HANDLE.z]], 0.012, chrome, 20);
  tube([[-HANDLE.x, HANDLE.y, HANDLE.z], [HANDLE.x, HANDLE.y, HANDLE.z]], 0.019, leather, 6);
  const wheels = [];
  for (const [x, z, r] of [[-0.255, 0.3, 0.13], [0.255, 0.3, 0.13], [-0.255, -0.31, 0.15], [0.255, -0.31, 0.15]]) {
    const w = new THREE.Group();
    for (const [rr, th, m] of [[r - 0.016, 0.018, rubber], [r - 0.036, 0.007, chrome]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(rr, th, 12, 36), m); t.rotation.y = PI / 2; t.castShadow = true; w.add(t); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.045, 16), paint); hub.rotation.z = PI / 2; w.add(hub);
    for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, (r - 0.034) * 2, 6), chrome); sp.rotation.x = (i * PI) / 6; w.add(sp); }
    w.position.set(x, r, z); g.add(w); wheels.push({ w, r });
  }
  return { group: g, wheels };
}
