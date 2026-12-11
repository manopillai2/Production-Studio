// Episode 52 "Jolly Old Saint Nicholas" v2: code-built hand props (self-contained, three.js only). Copy of Nick6Props.js (buildProps and wrapBox unchanged)
// plus the v2 house props at the end (buildV2Props). Every prop: +z = front/face side, y up, metres.
// API: projects/ep52-jolly-old-saint-nicholas/props-notes.md (v1 props) and v2/props-notes-v2.md (v2 props)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max, sqrt, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

// ------------------------------------------------------------------ small builders
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
function put(parent, mesh, pos = [0, 0, 0], cast = true) { mesh.position.set(...pos); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
const group = (parent, pos = [0, 0, 0], ry = 0) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; };
const ball = (parent, mat, r, pos, scale = [1, 1, 1]) => { const m = put(parent, new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat), pos); m.scale.set(...scale); return m; };
const cyl = (parent, mat, r1, r2, h, pos, sides = 24) => put(parent, new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sides), mat), pos);
/** rounded box: size [w,h,d], corner radius r */
const rbox = (parent, mat, size, pos, r = 0.006) => put(parent, new THREE.Mesh(new RoundedBoxGeometry(size[0], size[1], size[2], 3, min(r, min(...size) / 2 - 0.0005)), mat), pos);
const torus = (parent, mat, R, t, pos, arc = PI * 2) => put(parent, new THREE.Mesh(new THREE.TorusGeometry(R, t, 10, 32, arc), mat), pos);
/** soft capsule between two points (a, b arrays), radius r */
function soft(parent, mat, a, b, r) {
  const A = V(...a); const B = V(...b); const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, max(0.0001, len - 2 * r), 8, 16), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize());
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
function lumpy(radius, seed, detail = 4) {
  const g = new THREE.IcosahedronGeometry(radius, detail); const p = g.attributes.position; const r = rnd(seed);
  const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + 0.07 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.03 * sin(v.y / radius * 5 + a + v.x / radius * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
const tube = (parent, mat, pts, r, seg = 40) => put(parent, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 8, false), mat));
function starShape(R, r, n = 5) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n; const rr = i % 2 ? r : R; const x = cos(a) * rr; const y = sin(a) * rr; if (i) s.lineTo(x, y); else s.moveTo(x, y); } s.closePath(); return s; }
function flat(parent, mat, shape, pos, depth = 0.002) { const m = put(parent, new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }), mat), pos, false); return m; }
function bow(parent, mat, y, s = 1, z = 0) {
  for (const sx of [-1, 1]) { const l = torus(parent, mat, 0.03 * s, 0.011 * s, [sx * 0.03 * s, y, z]); l.rotation.z = sx * 0.55; l.scale.set(1, 0.8, 1); }
  ball(parent, mat, 0.016 * s, [0, y - 0.003 * s, z]);
}

// ------------------------------------------------------------------ gift box (origin = box centre)
export function wrapBox(color, ribbonColor, w = 0.14, h = 0.12, d = 0.12) {
  const g = new THREE.Group(); const m = std(color, { roughness: 0.55 }); const rib = std(ribbonColor, { roughness: 0.45 });
  const r = min(w, h, d) * 0.08;
  rbox(g, m, [w, h, d], [0, 0, 0], r);
  const t = 0.0105;
  rbox(g, rib, [w + 0.006, h + 0.006, 0.026], [0, 0, 0], 0.004);
  rbox(g, rib, [0.026, h + 0.006, d + 0.006], [0, 0, 0], 0.004);
  const bw = min(1, w / 0.14);
  bow(g, rib, h / 2 + 0.012 * bw, bw);
  g.userData.size = [w, h, d]; void t;
  return g;
}

// ================================================================== skates
function oneSkate(bootMat, furMat, bladeMat, sole, lace) {
  const g = group(null); // origin: heel bottom centre of blade, blade runs z -0.12..0.14
  // blade + stanchions
  rbox(g, bladeMat, [0.007, 0.016, 0.25], [0, 0.012, 0.01], 0.003);
  const curl = torus(g, bladeMat, 0.026, 0.0045, [0, 0.036, 0.133], PI * 1.15); curl.rotation.y = PI / 2; curl.rotation.z = -0.1; curl.rotation.x = 0; curl.rotation.set(0, PI / 2, -PI * 0.1);
  rbox(g, bladeMat, [0.009, 0.026, 0.012], [0, 0.03, -0.075], 0.003); rbox(g, bladeMat, [0.009, 0.026, 0.012], [0, 0.03, 0.095], 0.003);
  rbox(g, sole, [0.074, 0.016, 0.235], [0, 0.052, 0.01], 0.006);
  // foot (soft, rounded), toe, heel
  rbox(g, bootMat, [0.07, 0.07, 0.2], [0, 0.093, 0.025], 0.025);
  ball(g, bootMat, 0.036, [0, 0.093, 0.105], [1, 0.95, 1.15]);
  // ankle shaft, leaning back slightly
  const sh = cyl(g, bootMat, 0.04, 0.043, 0.13, [0, 0.175, -0.04]); sh.rotation.x = -0.12; sh.scale.set(1, 1, 0.95);
  ball(g, bootMat, 0.038, [0, 0.12, -0.045], [1, 1, 1.05]);
  // white fur cuff, a ring of soft puffs
  const fr = rnd(7);
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; ball(g, furMat, 0.0165 + 0.002 * fr(), [sin(a) * 0.04, 0.242, -0.052 + cos(a) * 0.04 * 0.95]); }
  const ring = torus(g, furMat, 0.04, 0.015, [0, 0.24, -0.052]); ring.rotation.x = PI / 2 - 0.12;
  // red lace strip on the front with tiny cross laces
  for (let i = 0; i < 4; i++) { const lc = rbox(g, lace, [0.044, 0.005, 0.005], [0, 0.145 + i * 0.022, -0.012 + i * 0.002 - 0.0], 0.002); lc.rotation.z = (i % 2 ? 1 : -1) * 0.25; lc.position.z += 0.03 - i * 0.013; }
  return g;
}

function buildSkates() {
  const group0 = group(null);
  const boot = std('#c7283a', { roughness: 0.55 }); const fur = std('#fbf7f0', { roughness: 1 });
  const blade = std('#cfd5de', { roughness: 0.35, metalness: 0.45 }); const sole = std('#5a3a2b', { roughness: 0.8 }); const lace = std('#fffaf0', { roughness: 0.7 });
  const lacesMat = std('#fffaf0', { roughness: 0.75 });
  const drop = 0.255 + 0.12; // from the loop apex to the blade bottoms
  const skA = oneSkate(boot, fur, blade, sole, lace); const skB = oneSkate(boot, fur, blade, sole, lace);
  skA.position.set(-0.075, -drop, 0.03 - 0.0); skA.rotation.z = 0.06; skA.rotation.y = 0.12;
  skB.position.set(0.075, -drop, 0.03); skB.rotation.z = -0.06; skB.rotation.y = -0.12;
  group0.add(skA, skB);
  // laces from each cuff up to a shared looped lace; the loop top is the origin (hand or hook)
  const cuffY = -drop + 0.255;
  for (const sx of [-1, 1]) {
    tube(group0, lacesMat, [[sx * 0.075, cuffY, -0.02], [sx * 0.07, cuffY + 0.03, -0.02], [sx * 0.04, cuffY + 0.075, -0.008], [sx * 0.012, -0.025, 0]], 0.0042, 24);
  }
  tube(group0, lacesMat, [[0.012, -0.025, 0], [0.026, -0.008, 0], [0.012, 0.006, 0], [-0.012, 0.006, 0], [-0.026, -0.008, 0], [-0.012, -0.025, 0]], 0.0048, 28); // the loop a finger or a hook holds
  group0.userData.hangDrop = drop;
  return { group: group0, lacesLoop: V(0, 0, 0), hangDrop: drop, length: 0.26 };
}

// ================================================================== rag dolls
function buildDoll(dress, hairColor, seed, apron = false) {
  const g = group(null); // origin: centre of the torso (where a hand grips); feet at y -0.15, head top at +0.16
  const skin = std('#f1c9a5', { roughness: 0.85 }); const dressM = std(dress, { roughness: 0.9 }); const hair = std(hairColor, { roughness: 1 });
  const black = std('#1c1c1c', { roughness: 0.4 }); const cheek = std('#f08a8a', { roughness: 0.9 });
  const lumpyMat = std('#f1c9a5', { roughness: 0.9 });
  // soft legs and boots
  for (const sx of [-1, 1]) {
    soft(g, std('#f4eadb', { roughness: 0.95 }), [sx * 0.022, -0.07, 0], [sx * 0.025, -0.125, 0.004], 0.0165);
    ball(g, std('#5a3d2c', { roughness: 0.7 }), 0.021, [sx * 0.025, -0.135, 0.01], [1, 0.75, 1.3]);
    soft(g, skin, [sx * 0.05, 0.035, 0], [sx * 0.075, -0.03, 0.01], 0.014); // arm
    ball(g, skin, 0.015, [sx * 0.077, -0.037, 0.012]); // hand
    ball(g, dressM, 0.021, [sx * 0.05, 0.035, 0]); // puffed sleeve
  }
  // dress: a soft bell from the shoulders to the knees
  const dr = put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.082, 0.14, 32, 1), dressM), [0, -0.025, 0]);
  ball(g, dressM, 0.04, [0, 0.03, 0], [1.1, 0.95, 0.85]);
  torus(g, std('#fff6e6', { roughness: 0.9 }), 0.082, 0.005, [0, -0.095, 0]).rotation.x = PI / 2; // hem trim
  const belt = torus(g, std(apron ? '#ffffff' : '#ffd86b', { roughness: 0.7 }), 0.048, 0.006, [0, -0.012, 0]); belt.rotation.x = PI / 2;
  if (apron) rbox(g, std('#fffaf0', { roughness: 0.9 }), [0.06, 0.07, 0.004], [0, -0.05, 0.063], 0.002).rotation.x = 0.16;
  // neck + head
  cyl(g, skin, 0.015, 0.017, 0.03, [0, 0.07, 0]);
  const head = group(g, [0, 0.105, 0]);
  put(head, new THREE.Mesh(lumpy(0.052, seed, 4), lumpyMat), [0, 0, 0]).scale.set(1, 0.98, 0.95);
  for (const sx of [-1, 1]) {
    ball(head, black, 0.0065, [sx * 0.02, 0.006, 0.047], [1, 1.05, 0.6]); // dot eyes
    ball(head, cheek, 0.011, [sx * 0.033, -0.014, 0.041], [1, 0.8, 0.4]); // rosy cheeks
  }
  ball(head, std('#d86a6a', { roughness: 0.7 }), 0.005, [0, -0.02, 0.05], [1.8, 0.7, 0.5]); // tiny mouth
  ball(head, skin, 0.006, [0, -0.005, 0.052]); // nose bump
  // yarn hair: back cap, fringe, two bunches
  const hr = rnd(seed + 5);
  const cap = put(head, new THREE.Mesh(new THREE.SphereGeometry(0.056, 28, 18, 0, PI * 2, 0, PI * 0.62), hair), [0, 0.003, -0.006]); cap.rotation.x = -0.18;
  for (let i = 0; i < 9; i++) { const a = -0.95 + i * (1.9 / 8); ball(head, hair, 0.0105 + 0.002 * hr(), [sin(a) * 0.046, 0.038 + 0.003 * hr() - Math.abs(a) * 0.012, cos(a) * 0.042 + 0.003]); }
  for (const sx of [-1, 1]) {
    const pig = tube(head, hair, [[sx * 0.052, 0.015, -0.005], [sx * 0.066, -0.015, 0.0], [sx * 0.07, -0.05, 0.004], [sx * 0.066, -0.075, 0.008]], 0.0075, 20);
    pig.castShadow = true;
    ball(head, hair, 0.011, [sx * 0.066, -0.08, 0.008], [1, 1.3, 1]);
    ball(head, std('#ff8a8a'), 0.007, [sx * 0.053, 0.012, 0.0]); // hair tie
  }
  g.userData.height = 0.30;
  return g;
}

// ================================================================== storybook
function buildBook(o = {}) {
  const root = group(null); // origin: centre of the spine edge; book extends +x (width .17), y +-0.11 (height .22), z faces front
  const W = 0.17; const H = 0.22;
  const cover = std(o.cover || '#2f58b8', { roughness: 0.6 }); const cream = std('#f7efd8', { roughness: 0.9 }); const gold = std('#e8b738', { roughness: 0.35, metalness: 0.4, emissive: '#3a2a00', emissiveIntensity: 0.15 });
  const ink = std('#7a5a3a', { roughness: 0.9 }); const red = std('#d4524a', { roughness: 0.8 }); const blue = std('#4d86c9', { roughness: 0.8 });
  // back cover + page block + spine
  rbox(root, cover, [W, H, 0.006], [W / 2, 0, -0.0095], 0.003);
  rbox(root, cream, [W - 0.008, H - 0.008, 0.016], [W / 2 + 0.002, 0, 0.0005], 0.002);
  const spine = cyl(root, cover, 0.0125, 0.0125, H, [0.001, 0, 0.0], 20); void spine;
  // right page (visible when open)
  const rightPage = group(root, [0, 0, 0.0095]); rightPage.visible = false;
  rbox(rightPage, cream, [W - 0.01, H - 0.012, 0.0015], [W / 2, 0, 0.0], 0.0007);
  const rp = group(rightPage, [0, 0, 0.001]);
  // little house on the right page
  rbox(rp, red, [0.07, 0.05, 0.002], [0.09, -0.03, 0], 0.001);
  const roof = new THREE.Shape(); roof.moveTo(-0.045, 0); roof.lineTo(0.045, 0); roof.lineTo(0, 0.035); roof.closePath();
  flat(rp, ink, roof, [0.09, -0.005, 0]);
  rbox(rp, cream, [0.014, 0.026, 0.0025], [0.09, -0.042, 0.0005], 0.0005); rbox(rp, blue, [0.012, 0.012, 0.0025], [0.07, -0.025, 0.0005], 0.0005); rbox(rp, blue, [0.012, 0.012, 0.0025], [0.11, -0.025, 0.0005], 0.0005);
  for (let i = 0; i < 4; i++) rbox(rp, ink, [0.1 - (i % 2) * 0.03, 0.004, 0.0016], [0.085, 0.045 - i * 0.012 + 0.03, 0], 0.001); // lines of text
  // front cover hinged at the spine (pivot at origin)
  const hinge = group(root, [0, 0, 0.0095]);
  const frontCover = group(hinge, [0, 0, 0]);
  rbox(frontCover, cover, [W, H, 0.006], [W / 2, 0, 0], 0.003);
  const star = o.noStar ? null : flat(frontCover, gold, starShape(0.034, 0.015), [W / 2 + 0.003, 0.012, 0.003], 0.003);
  if (!o.noStar) rbox(frontCover, gold, [0.1, 0.006, 0.002], [W / 2 + 0.003, -0.05, 0.003], 0.001); // title bar
  rbox(frontCover, std(o.hinge || '#244a9a', { roughness: 0.6 }), [0.007, H, 0.0068], [0.0035, 0, 0], 0.002); // darker hinge band
  // inner left page, glued inside the cover (local -z face of the cover); shapes face -z
  const leftPage = group(frontCover, [0, 0, -0.0035]); leftPage.visible = false;
  rbox(leftPage, cream, [W - 0.01, H - 0.012, 0.0015], [W / 2, 0, 0], 0.0007);
  const lp = group(leftPage, [0, 0, -0.001]); lp.rotation.y = PI; lp.position.x = W; // mirror so shapes face -z; local x flipped
  flat(lp, gold, starShape(0.026, 0.011), [W / 2, 0.025, 0], 0.0015);
  for (let i = 0; i < 3; i++) rbox(lp, ink, [0.1 - i * 0.02, 0.004, 0.0016], [W / 2, -0.03 - i * 0.012, 0], 0.001);
  void star;
  const api = {
    group: root, width: W, height: H, frontCover, hinge,
    /** k 0..1: 0 closed, 1 fully open (cover flipped to -x); pages show when k > 0.02 */
    open(k) {
      k = max(0, min(1, k)); const e = k * k * (3 - 2 * k);
      frontCover.rotation.y = e * PI * 0.985;
      hinge.position.z = 0.0095 - e * 0.0; // spine-level pivot; cover swings about it
      frontCover.position.z = 0;
      leftPage.visible = rightPage.visible = k > 0.02;
      return api;
    },
  };
  api.open(0);
  return api;
}

// ================================================================== teddy
function buildTeddy() {
  const g = group(null); // origin: bottom of the seat (floor / lap contact), seated, ~0.32 m to the ears
  const fur = std('#c58b52', { roughness: 1 }); const muzzleM = std('#e6c79a', { roughness: 1 }); const dark = std('#1a1410', { roughness: 0.35 }); const inner = std('#e0a98a', { roughness: 1 });
  const bowM = std('#c92f3a', { roughness: 0.6 });
  const body = put(g, new THREE.Mesh(lumpy(0.105, 3, 4), fur), [0, 0.105, 0]); body.scale.set(1, 1.05, 0.9);
  ball(g, muzzleM, 0.07, [0, 0.1, 0.075], [1, 1.1, 0.35]); // belly patch
  const head = group(g, [0, 0.245, 0.01]);
  put(head, new THREE.Mesh(lumpy(0.075, 11, 4), fur)).scale.set(1.05, 0.95, 0.95);
  for (const sx of [-1, 1]) {
    ball(head, fur, 0.03, [sx * 0.06, 0.06, -0.005]); ball(head, inner, 0.018, [sx * 0.06, 0.06, 0.015], [1, 1, 0.5]);
    ball(head, dark, 0.0085, [sx * 0.028, 0.017, 0.066]); // bead eyes
    ball(head, std('#ffffff', { roughness: 0.2 }), 0.002, [sx * 0.026, 0.021, 0.073]);
  }
  ball(head, muzzleM, 0.036, [0, -0.018, 0.06], [1.15, 0.85, 0.95]); // muzzle
  ball(head, dark, 0.0095, [0, -0.002, 0.092], [1.3, 0.9, 0.8]); // nose
  torus(head, dark, 0.012, 0.0016, [0, -0.026, 0.092], PI).rotation.z = PI; // smile
  // red bow at the neck
  const neck = group(g, [0, 0.19, 0.075]); for (const sx of [-1, 1]) { const l = torus(neck, bowM, 0.026, 0.011, [sx * 0.03, 0, 0.005]); l.rotation.z = sx * 0.5; l.scale.set(1, 0.85, 1.2); }
  ball(neck, bowM, 0.0155, [0, 0, 0.006]);
  // legs sticking forward (seated), feet pads
  for (const sx of [-1, 1]) {
    const leg = group(g, [sx * 0.065, 0.04, 0.07]);
    soft(leg, fur, [0, 0, 0], [sx * 0.01, -0.005, 0.085], 0.036);
    ball(leg, muzzleM, 0.026, [sx * 0.012, -0.006, 0.12], [1, 1, 0.35]);
    // left arm (x+) hangs; right arm (x-) is the waving paw
  }
  const armL = group(g, [0.095, 0.17, 0.02]); armL.userData.rest = 0.45;
  const armR = group(g, [-0.095, 0.17, 0.02]);
  for (const [arm, s] of [[armL, 1], [armR, -1]]) { soft(arm, fur, [0, 0, 0], [0, -0.075, 0.012], 0.029); ball(arm, muzzleM, 0.02, [0, -0.083, 0.02], [1, 1, 0.8]); void s; }
  armL.rotation.z = 0.42;
  const api = {
    group: g, height: 0.32, head, armR, armL,
    /** right paw (teddy's right = -x) swings up and waves: k 0..1 is one full wave cycle */
    wave(k) { armR.rotation.z = -(1.9 + 0.38 * sin(k * PI * 2)); armR.rotation.x = 0; return api; },
    /** relaxed seated pose: paws down, head straight */
    sitPose() { armR.rotation.z = -0.42; armL.rotation.z = 0.42; head.rotation.set(0, 0, 0); return api; },
  };
  api.sitPose();
  return api;
}

// ================================================================== patchwork quilt (mesh in world space)
function quiltTexture() {
  const px = 12; const nx = 6; const ny = 5; const w = nx * px; const h = ny * px;
  const pal = ['#e05a5a', '#f0b84a', '#4f9a74', '#4d86c9', '#f2e6d0', '#9a64b8', '#f08a5a', '#8fc3d6'];
  const data = new Uint8Array(w * h * 4); const r = rnd(21);
  const cols = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) cols.push(new THREE.Color(pal[(i * 3 + j * 5 + floorR(r() * 3)) % pal.length]).convertSRGBToLinear());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ci = floorR(x / px); const cj = floorR(y / px); const c = cols[cj * nx + ci];
    const lx = x % px; const ly = y % px; const edge = (lx === 0 || ly === 0 || lx === px - 1 || ly === px - 1);
    const stitch = (lx === 2 || ly === 2 || lx === px - 3 || ly === px - 3) && ((lx + ly) % 2 === 0);
    const k = edge ? 0.78 : stitch ? 1.12 : 1; const i4 = (y * w + x) * 4;
    data[i4] = min(255, floorR(c.r * 255 * k)); data[i4 + 1] = min(255, floorR(c.g * 255 * k)); data[i4 + 2] = min(255, floorR(c.b * 255 * k)); data[i4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
function floorR(v) { return Math.floor(v); }

function buildQuilt() {
  const WIDTH = 0.9; const LEN = 0.7; const NX = 36; const NY = 28;
  const root = new THREE.Group(); root.name = 'quilt';
  const geo = new THREE.PlaneGeometry(1, 1, NX, NY); // uv set by PlaneGeometry (u across, v up)
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NX + 1) * (NY + 1) * 3), 3));
  const mat = std('#ffffff', { roughness: 0.95, side: THREE.DoubleSide }); mat.map = quiltTexture();
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; root.add(mesh);
  // a thin white binding along the top edge hides the cut (follows the same edge)
  const L = V(); const R = V(); const lap = V(); const out = V(); const tmp = V();
  const api = {
    group: root, width: WIDTH, length: LEN,
    /** points = {cornerL, cornerR, lapPoint}: world Vector3s. Top edge hangs 1.5 cm beneath the hands, lower rows sag and fall toward the lap. */
    update(points) {
      const { cornerL, cornerR, lapPoint } = points; root.visible = true;
      root.updateWorldMatrix(true, false); const inv = root.matrixWorld.clone().invert();
      L.copy(cornerL).applyMatrix4(inv); R.copy(cornerR).applyMatrix4(inv); lap.copy(lapPoint).applyMatrix4(inv);
      const dist = L.distanceTo(R); const slack = min(0.2, sqrt(max(0, WIDTH * WIDTH - dist * dist)) * 0.3); // cloth wider than the grip hangs in a swag
      const mid = tmp.copy(L).add(R).multiplyScalar(0.5);
      out.set(lap.x - mid.x, 0, lap.z - mid.z); if (out.length() < 0.05) out.set(0, 0, 1); out.normalize(); // direction the cloth falls toward the lap
      const hDir = V(R.x - L.x, 0, R.z - L.z); if (hDir.length() < 1e-4) hDir.set(1, 0, 0); hDir.normalize();
      const dropAbs = max(0.03, mid.y - lap.y); const pos = geo.attributes.position;
      for (let j = 0; j <= NY; j++) {
        const s = j / NY * LEN; // distance down the cloth from the top edge
        for (let i = 0; i <= NX; i++) {
          const u = i / NX; const edgeSag = 4 * u * (1 - u) * slack; // top-edge swag
          const topX = L.x + (R.x - L.x) * u; const topY = L.y + (R.y - L.y) * u - 0.015 - edgeSag * 0.5; const topZ = L.z + (R.z - L.z) * u - 0.004;
          // path: falls straight down until it meets the lap height, then lies toward the lap (smooth bend)
          const dropHere = max(0.03, topY - lap.y);
          const fall = softMin(s, dropHere, 0.06); // vertical drop with a rounded bend at the lap
          const lie = max(0, s - fall); // the rest of the cloth lies toward the lap
          const spread = (u - 0.5) * WIDTH * (1 - min(1, dist / WIDTH)) * 0.35 * (s / LEN); // fans a little wider below a narrow grip
          const ripple = 0.012 * sin(u * 22 + s * 5) * (0.2 + s / LEN) + 0.006 * sin(u * 9 - s * 11);
          const base = V(topX, topY - fall, topZ);
          base.addScaledVector(out, lie + ripple * 0.5);
          base.addScaledVector(hDir, spread);
          base.y += 0.008 * sin(u * 14 + s * 3) * (s / LEN);
          if (s > dropHere) base.y = max(base.y, lap.y + 0.004); // never below the lap surface
          pos.setXYZ(j * (NX + 1) + i, base.x, j === 0 ? min(base.y, topY) : base.y, base.z);
        }
      }
      pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
      return api;
    },
    hide() { root.visible = false; return api; },
  };
  api.hide();
  return api;
}
/** smooth minimum: ~min(a, b) with a rounded corner of width k */
function softMin(a, b, k) { const h = max(k - Math.abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }

// ================================================================== dog biscuits (origin = centre of the pair)
function bone(parent, mat, len, ang, y) {
  const b = group(parent, [0, y, 0]); b.rotation.y = ang;
  const r = 0.0105; cyl(b, mat, r, r, len, [0, 0, 0], 20).rotation.z = PI / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) ball(b, mat, 0.0175, [sx * len / 2, 0, sz * 0.0115], [1, 0.75, 1]);
  return b;
}
function buildBiscuits() {
  const g = group(null);
  const bis = std('#d9a85f', { roughness: 0.9 }); const rib = std('#d4402f', { roughness: 0.5 });
  bone(g, bis, 0.1, 0.45, 0.0135); bone(g, bis, 0.095, -0.5, 0.0325).position.x = 0.004;
  const bw = group(g, [0, 0.05, 0.0]); bow(bw, rib, 0, 0.85);
  for (const sx of [-1, 1]) { const t = soft(bw, rib, [sx * 0.004, -0.004, 0], [sx * 0.028, -0.028, 0.004], 0.0042); void t; }
  bw.position.y = 0.05;
  return { group: g, length: 0.1 };
}

// ================================================================== Santa's sack (origin = floor, centre of base, 0.55 m tall)
function buildSack() {
  const g = group(null);
  const cloth = std('#b3252f', { roughness: 1, side: THREE.DoubleSide }); const rope = std('#d8c7a0', { roughness: 0.95 });
  const body = put(g, new THREE.Mesh(lumpy(0.2, 81, 5), cloth), [0, 0.206, 0]); body.scale.set(1, 1.0, 0.92);
  // gathered neck: a flared cloth mouth with soft folds
  const neckGeo = new THREE.CylinderGeometry(0.15, 0.085, 0.15, 36, 6, true); const p = neckGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const f = 1 + 0.08 * sin(a * 7) * (p.getY(i) + 0.075) / 0.15; p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f); }
  neckGeo.computeVertexNormals(); put(g, new THREE.Mesh(neckGeo, cloth), [0, 0.395, 0]);
  const rp = torus(g, rope, 0.088, 0.0125, [0, 0.335, 0]); rp.rotation.x = PI / 2; // cinching rope
  for (const sx of [-1, 1]) tube(g, rope, [[sx * 0.04, 0.335, 0.084], [sx * 0.07, 0.31, 0.098], [sx * 0.085, 0.27, 0.09]], 0.009, 14);
  ball(g, rope, 0.018, [0, 0.335, 0.088]);
  // gifts peeking out of the mouth
  const gifts = [[-0.06, 0.42, -0.02, [0.12, 0.13, 0.11], '#3a6fd8', '#ffd23f', 0.5, 0.25], [0.065, 0.43, 0.03, [0.1, 0.15, 0.1], '#f3c13a', '#d42b34', -0.4, -0.2], [0.0, 0.405, 0.045, [0.12, 0.1, 0.09], '#2f9a62', '#ffffff', 0.3, 0.1], [0.01, 0.44, -0.05, [0.1, 0.1, 0.1], '#7a4fc0', '#f6ecd2', 0.9, -0.15], [-0.035, 0.455, 0.04, [0.08, 0.09, 0.08], '#f2645a', '#ffffff', -0.8, 0.2]];
  for (const [x, y, z, s, c, r, ry, rz] of gifts) { const b = wrapBox(c, r, ...s); b.position.set(x, y, z); b.rotation.set(0, ry, rz); g.add(b); }
  return { group: g, height: 0.55 };
}

// ================================================================== v7: Snowdrop's gift: a pink ball of yarn tied with a red ribbon and a big bow (origin = ball centre, radius 0.07, rests with its bottom 0.07 below the origin)
function buildCatGift() {
  const g = group(null); const R = 0.07;
  const wool = std('#f3a6c6', { roughness: 1 }); const wool2 = std('#fbd3e2', { roughness: 1 }); const rib = std('#d42b34', { roughness: 0.45 });
  ball(g, wool, R, [0, 0, 0]);
  for (let i = 0; i < 6; i++) { const t = torus(g, i % 2 ? wool2 : wool, R * 1.003, 0.0065, [0, 0, 0]); t.rotation.set(i * 0.52, i * 0.9, i * 0.31); }
  const band = torus(g, rib, R * 1.02, 0.011, [0, 0, 0]); band.rotation.x = PI / 2 - 0.35; band.rotation.z = 0.2;
  const bw = group(g, [0.0, R * 0.94, 0.03]); bow(bw, rib, 0, 1.45); bw.rotation.x = -0.3;
  tube(g, wool, [[0.05, -R + 0.01, 0.045], [0.12, -R + 0.006, 0.09], [0.17, -R + 0.006, 0.07], [0.2, -R + 0.006, 0.12]], 0.0045, 24);
  return { group: g, radius: R };
}

// ================================================================== all props
export function buildProps() {
  const skates = buildSkates();
  const dolly = { group: buildDoll('#d2342f', '#f2cf4a', 5) };
  const doll2 = { group: buildDoll('#3f7fc4', '#7a4a2a', 17, true) };
  const book = buildBook();
  const teddy = buildTeddy();
  const quilt = buildQuilt();
  const biscuits = buildBiscuits();
  const sack = buildSack();
  const catGift = buildCatGift();
  const out = { skates, dolly, doll2, book, teddy, quilt, biscuits, sack, catGift };
  out.all = [skates.group, dolly.group, doll2.group, book.group, teddy.group, quilt.group, biscuits.group, sack.group, catGift.group];
  return out;
}

// ====================================================================================================
// v2 HOUSE PROPS (ep 52 v2). Matte, metalness 0, soft shapes. Documented in v2/props-notes-v2.md
// ====================================================================================================
const abs = Math.abs;
const mat0 = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const clamp01 = (k) => max(0, min(1, k));
const sstep = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
/** smooth (shared-vertex) lumpy ball for the v2 props: soft shading, no facets */
function lumpyS(radius, seed, detail = 3) {
  let g = new THREE.IcosahedronGeometry(radius, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position; const r = rnd(seed); const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + 0.06 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.03 * sin(v.y / radius * 5 + a); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
/** lathe from a profile [[radius, y], ...] with optional vertex-colour stripes (stripeFn(y) -> THREE.Color) */
function latheGeo(profile, seg = 28, stripeFn = null) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  if (stripeFn) {
    const p = g.attributes.position; const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const c = stripeFn(p.getY(i)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ SOCK-DOLL (origin = its middle; 0.28 m tall; face +z)
export function buildSockDoll() {
  const root = group(null);
  const cream = new THREE.Color('#f6ecda'); const pink = new THREE.Color('#e9a0a6');
  const stripedMat = mat0('#ffffff', { vertexColors: true, roughness: 0.97 });
  const skinM = mat0('#f6ecda', { roughness: 0.97 });
  const stripe = (y) => (Math.floor((y + 1) * 40) % 2 ? pink : cream);
  const yellow = mat0('#f3c93b', { roughness: 0.7 }); const button = mat0('#3a2a22', { roughness: 0.35 }); const thread = mat0('#6a3a3a', { roughness: 0.9 });
  const cheekM = mat0('#f08a8a', { roughness: 0.95 }); const ribM = mat0('#d4605e', { roughness: 0.95 });
  // chain of floppy joints: hip (root) -> waist -> neck -> head; each swings a little in sway()
  const hip = group(root, [0, -0.125, 0]);
  put(hip, new THREE.Mesh(latheGeo([[0.0, 0.0], [0.034, 0.002], [0.036, 0.03], [0.031, 0.075]], 28, (y) => stripe(y)), stripedMat), [0, 0, 0]);
  put(hip, new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 10, 26), ribM), [0, 0.002, 0]).rotation.x = PI / 2; // ribbed cuff = the bottom edge
  const waist = group(hip, [0, 0.07, 0]);
  put(waist, new THREE.Mesh(latheGeo([[0.031, 0.0], [0.034, 0.03], [0.030, 0.062]], 28, (y) => stripe(y + 0.07)), stripedMat), [0, 0, 0]);
  const neck = group(waist, [0, 0.06, 0]);
  put(neck, new THREE.Mesh(latheGeo([[0.030, 0.0], [0.017, 0.016]], 24, () => cream), stripedMat), [0, 0, 0]);
  // arms: two knotted sock scraps with a little round hand knot
  const arms = [];
  for (const sx of [-1, 1]) {
    const arm = group(waist, [sx * 0.034, 0.045, 0]); arm.rotation.z = sx * -0.55; arm.userData.sx = sx;
    soft(arm, skinM, [0, 0, 0], [0, -0.058, 0.004], 0.012);
    ball(arm, skinM, 0.0135, [0, -0.066, 0.005]);
    arms.push(arm);
  }
  // head: the knotted toe, a soft round ball tied at the neck with the yellow bow
  const head = group(neck, [0, 0.016, 0]);
  const HC = 0.044; const HR = 0.05;
  ball(head, skinM, HR, [0, HC, 0], [1, 0.98, 0.95]);
  put(head, new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 20), skinM), [0, 0.003, 0]).rotation.x = PI / 2;
  const sz = (dx, dy) => 0.0475 * sqrt(max(0.01, 1 - (dx / HR) ** 2 - (dy / 0.049) ** 2));
  // face: button eyes, stitched smile, rosy cheeks
  for (const sx of [-1, 1]) {
    ball(head, button, 0.0085, [sx * 0.02, HC + 0.008, sz(0.02, 0.008) - 0.002], [1, 1, 0.55]);
    ball(head, mat0('#ffffff', { roughness: 0.2 }), 0.0022, [sx * 0.0175, HC + 0.0115, sz(0.0175, 0.0115) + 0.0012]);
    ball(head, cheekM, 0.0105, [sx * 0.034, HC - 0.010, sz(0.034, -0.010) - 0.002], [1, 0.8, 0.4]);
    const xs = rbox(head, thread, [0.012, 0.0015, 0.0015], [sx * 0.02, HC + 0.0235, sz(0.02, 0.0235) + 0.0008], 0.0006); xs.rotation.z = -sx * 0.25; // little eyebrow stitch
  }
  for (let i = 0; i < 7; i++) {
    const a = -PI / 2 - 0.4 * PI + i / 6 * 0.8 * PI; const dx = cos(a) * 0.015; const dy = 0.001 + sin(a) * 0.0125;
    const d = rbox(head, thread, [0.0032, 0.0012, 0.0012], [dx, HC + dy, sz(dx, dy) + 0.0006], 0.0004); d.rotation.z = a + PI / 2;
  }
  // loose sock-tail tufts at the top (what is left of the toe knot) and the yellow bow at the neck
  for (const sx of [-1, 1]) { soft(head, skinM, [sx * 0.008, 0.088, 0], [sx * 0.026, 0.104, 0.004], 0.0095); ball(head, skinM, 0.0105, [sx * 0.027, 0.105, 0.004]); }
  const bowG = group(head, [0, 0.004, 0.024]); bow(bowG, yellow, 0, 0.62, 0);
  for (const sx of [-1, 1]) soft(bowG, yellow, [sx * 0.004, -0.003, 0], [sx * 0.016, -0.02, 0.003], 0.004);
  const api = {
    group: root, height: 0.28, head, waist, hip, neck,
    /** floppy sway: t seconds, amp 0..1 (0 = limp, hanging straight), lean = forward bend in rad when held by the middle. */
    sway(t = 0, amp = 1, lean = 0) {
      hip.rotation.set(lean * 0.4 + 0.05 * amp * sin(t * 2.1), 0, 0.07 * amp * sin(t * 1.6));
      waist.rotation.set(lean * 0.5 + 0.08 * amp * sin(t * 2.3 + 0.8), 0, 0.09 * amp * sin(t * 1.9 + 0.5));
      neck.rotation.set(lean * 0.3 + 0.10 * amp * sin(t * 2.6 + 1.6), 0, 0.12 * amp * sin(t * 2.2 + 1.1));
      head.rotation.z = 0.10 * amp * sin(t * 2.9 + 2.0); head.rotation.x = 0.05 * amp * sin(t * 3.1);
      for (const a of arms) a.rotation.z = a.userData.sx * (-0.55 - 0.18 * amp * sin(t * 3.3 + a.userData.sx));
      return api;
    },
    /** tuck pose: head lolls onto the shoulder (k 0..1). Call after sway(). */
    sleepPose(k = 1) { head.rotation.z += 0.35 * clamp01(k); neck.rotation.z += 0.25 * clamp01(k); return api; },
  };
  api.sway(0, 0, 0);
  return api;
}

// ------------------------------------------------------------------ OLD STORYBOOK for Nelly (origin = centre of the spine edge, like buildProps().book) + LOOSE PAGE
export function buildOldBook() {
  const api = buildBook({ cover: '#6f8a7d', hinge: '#566f63', noStar: true });
  const W = api.width; const H = api.height;
  const faded = mat0('#c9b788', { roughness: 0.95 }); const tape = mat0('#e9dcae', { roughness: 0.6, transparent: true, opacity: 0.92 }); const worn = mat0('#b8a579', { roughness: 0.95 });
  const fc = api.frontCover;
  // faded little star and title strip, scuffed corners, a ring stain
  flat(fc, faded, starShape(0.03, 0.013), [W / 2 + 0.003, 0.02, 0.0035], 0.0016);
  rbox(fc, faded, [0.095, 0.007, 0.0016], [W / 2 + 0.003, -0.045, 0.0035], 0.0006);
  for (const [x, y] of [[W - 0.012, H / 2 - 0.012], [W - 0.012, -H / 2 + 0.012], [0.02, -H / 2 + 0.012]]) { const c = ball(fc, worn, 0.019, [x, y, 0.0], [1, 1, 0.22]); c.position.z = 0.0028; }
  torus(fc, worn, 0.022, 0.0016, [W * 0.62, -0.075, 0.0034]);
  // masking tape: a long strip wrapped round the spine, plus two cross bits on the front
  rbox(api.group, tape, [0.0035, H * 0.74, 0.03], [-0.0122, 0.01, 0.0], 0.001);
  for (const y of [0.05, -0.05]) { const t = rbox(fc, tape, [0.05, 0.016, 0.0016], [0.03, y, 0.0036], 0.0005); t.rotation.z = 0.2 * (y > 0 ? 1 : -1); }
  // LOOSE PAGE: its own group; add it to the same parent as book.group; origin = page centre; page in the xy plane facing +z, 0.14 x 0.19
  const pw = 0.14; const ph = 0.19; const nx = 8; const ny = 10;
  const pg = new THREE.PlaneGeometry(pw, ph, nx, ny); const base = pg.attributes.position.array.slice();
  const pmesh = new THREE.Mesh(pg, mat0('#f7efd8', { roughness: 0.95, side: THREE.DoubleSide })); pmesh.castShadow = true; pmesh.receiveShadow = true;
  const pgroup = new THREE.Group(); const inner = new THREE.Group(); inner.rotation.order = 'YXZ'; pgroup.add(inner); inner.add(pmesh);   // yaw about the world up axis after tilting
  const ink = mat0('#7a5a3a', { roughness: 0.9 }); const redI = mat0('#d4524a', { roughness: 0.9 });
  const house = new THREE.Group(); inner.add(house); house.position.z = 0.0012;       // drawing, front side only
  const roofS = new THREE.Shape(); roofS.moveTo(-0.034, 0); roofS.lineTo(0.034, 0); roofS.lineTo(0, 0.028); roofS.closePath();
  flat(house, ink, roofS, [0, -0.008, 0], 0.0006); rbox(house, redI, [0.05, 0.034, 0.0012], [0, -0.025, 0.0], 0.0004);
  for (let i = 0; i < 4; i++) rbox(house, ink, [0.1 - (i % 2) * 0.03, 0.0035, 0.0010], [0, -0.062 - i * 0.011, 0], 0.0004);
  pgroup.visible = false;
  const lerp = (a, b, t) => a + (b - a) * t;
  const page = {
    group: pgroup, width: pw, height: ph,
    /** k 0..1 over the whole event. 0 = hidden (still in the book), 0..0.45 lifts and flutters up 0.34 m, 0.45..1 floats down in a slow zig-zag and lies flat, face up, on the floor.
        opts: drop = start height above the floor (default 0.55), drift = [dx, dz] landing offset (default [0.18, 0.10]), spin = landing yaw (default 0.7).
        Stays visible at k = 1. Returns the page group. */
    update(k, opts = {}) {
      const drop = opts.drop ?? 0.55; const [dx, dz] = opts.drift ?? [0.18, 0.10]; const spin = opts.spin ?? 0.7;
      k = clamp01(k); pgroup.visible = k > 0.001;
      const up = sstep(k / 0.45); const down = sstep((k - 0.45) / 0.55); const flutter = 1 - sstep((k - 0.80) / 0.2);
      let y; let x; let z; let rx; let ry; let rz; let curl;
      if (k <= 0.45) { y = 0.34 * up; x = 0.07 * up * sin(k * 20); z = 0.03 * up; rx = -0.5 * up + 0.25 * sin(k * 30) * up; rz = 0.35 * sin(k * 17) * up; ry = 0.9 * up; curl = 0.035 * up * (0.6 + 0.4 * sin(k * 40)); }
      else {
        y = lerp(0.34, -drop + 0.002, down) + 0.03 * sin(k * 24) * flutter * (1 - down);
        x = lerp(0.07 * sin(9), dx, down) + 0.09 * sin(k * 14) * flutter; z = lerp(0.03, dz, down) + 0.06 * cos(k * 11) * flutter;
        rx = lerp(-0.5, -PI / 2, down) + 0.3 * sin(k * 21) * flutter; rz = 0.4 * sin(k * 13) * flutter; ry = lerp(0.9, spin, down); curl = 0.03 * flutter + 0.006 * down;
      }
      inner.position.set(x, y, z); inner.rotation.set(rx, ry, rz);
      const pa = pg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const px = base[i * 3]; const py = base[i * 3 + 1]; pa.setZ(i, curl * (1 - (px / (pw / 2)) ** 2) * (0.5 + 0.5 * sin(py * 28 + k * 18))); }
      pa.needsUpdate = true; pg.computeVertexNormals();
      return pgroup;
    },
  };
  page.update(0);
  api.page = page;
  return api;
}

// ------------------------------------------------------------------ NEW STORYBOOK (bright cover) = the existing book with a bright red cover and a yellow ribbon + bow
export function buildNewBook() {
  const api = buildBook({ cover: '#e0453f', hinge: '#b6322d' });
  const rib = mat0('#ffd23f', { roughness: 0.6 });
  rbox(api.frontCover, rib, [0.014, api.height + 0.004, 0.0035], [0.034, 0, 0.0065], 0.0008);
  const bg = group(api.frontCover, [0.034, 0.075, 0.009]); bow(bg, rib, 0, 0.5);
  return api;
}

// ------------------------------------------------------------------ BOOT (Johnny's brown boot; origin = centre of the sole bottom; toe +z; 0.21 long, 0.20 tall, 0.116 wide)
export function buildBoot() {
  const root = group(null);
  const leather = mat0('#7a4a2c', { roughness: 0.6 }); const cap = mat0('#8e5a37', { roughness: 0.6 }); const sole = mat0('#2f2420', { roughness: 0.8 });
  const lace = mat0('#efe6d0', { roughness: 0.8 }); const lining = mat0('#c9a679', { roughness: 0.95 }); const cuffM = mat0('#a77040', { roughness: 0.7 });
  const tipper = group(root, [0, 0, 0]); // pivot group for tip()
  const body = tipper;
  rbox(body, sole, [0.088, 0.018, 0.205], [0, 0.009, 0.0], 0.008);                  // sole slab
  rbox(body, sole, [0.084, 0.014, 0.06], [0, 0.007, -0.062], 0.006);                // heel block
  ball(body, leather, 0.05, [0, 0.052, 0.012], [0.9, 0.78, 1.62]);                  // soft rounded upper
  ball(body, cap, 0.037, [0, 0.043, 0.071], [1.12, 0.78, 1.0]);                     // toe cap
  rbox(body, leather, [0.075, 0.06, 0.07], [0, 0.065, -0.04], 0.022);
  const shaft = cyl(body, leather, 0.043, 0.047, 0.10, [0, 0.115, -0.045], 28); shaft.scale.set(1, 1, 1.05); shaft.rotation.x = -0.06;
  const cuff = torus(body, cuffM, 0.046, 0.012, [0, 0.168, -0.052]); cuff.rotation.x = PI / 2 - 0.06; cuff.scale.set(1, 1, 1.05);
  const lin = cyl(body, lining, 0.036, 0.036, 0.012, [0, 0.172, -0.052], 24); lin.rotation.x = -0.06;
  const tongue = rbox(body, cap, [0.036, 0.075, 0.012], [0, 0.118, -0.0065], 0.005); tongue.rotation.x = 0.42;
  for (let i = 0; i < 4; i++) {                                                      // crossed laces up the ankle
    const y = 0.077 + i * 0.024; const z = 0.026 - i * 0.0185;
    for (const s of [-1, 1]) { const l = rbox(body, lace, [0.034, 0.0045, 0.0045], [0, y, z + 0.002], 0.002); l.rotation.z = s * 0.45; l.rotation.x = 0.4; }
    for (const s of [-1, 1]) ball(body, lace, 0.0055, [s * 0.021, y + s * 0.007, z + 0.001]);
  }
  bow(group(body, [0, 0.171, -0.0145]), lace, 0, 0.55, 0.012);
  const HW = 0.058;
  const api = {
    group: root, length: 0.21, height: 0.20, body,
    /** k 0..1: 0 standing, 1 lying on its -x side (cuff points -x) with the lowest point on the floor (y = 0). Rotates about the -x sole edge, so it can drop from the hand and stay grounded. */
    tip(k) { const a = sstep(k) * PI / 2; tipper.rotation.set(0, 0, a); tipper.position.set(-HW * (1 - cos(a)), HW * sin(a), 0); return api; },
  };
  api.tip(0);
  return api;
}

// ------------------------------------------------------------------ COOKIE PLATE with 4 cookies, one bitten (origin = centre of the plate bottom; plate r 0.112, cookies on top)
function cookieOutline(R, kBite, biteAng, kind = 'round', n = 72) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2; let r = R;
    if (kind === 'star') r = R * (0.72 + 0.28 * (0.5 + 0.5 * cos(a * 5)) ** 0.7);
    if (kind === 'heart') { const x = 16 * sin(a) ** 3; const y = 13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a); pts.push(new THREE.Vector2(x / 17 * R * 1.05, y / 17 * R * 1.05 + R * 0.05)); continue; }
    if (kBite > 0) { const d = Math.atan2(sin(a - biteAng), cos(a - biteAng)); const w = 0.62; if (abs(d) < w) { const s = 1 - (d / w) ** 2; r -= R * 0.62 * kBite * s * (0.82 + 0.18 * cos(d * 13)); } }
    pts.push(new THREE.Vector2(cos(a) * r, sin(a) * r));
  }
  return pts;
}
function cookieGeo(R, kBite, biteAng, kind) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(cookieOutline(R, kBite, biteAng, kind)), { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 1 });
  g.rotateX(-PI / 2); g.translate(0, 0.004, 0); return g;     // shape x,y -> x,-z ; thickness up
}
export function buildCookiePlate() {
  const root = group(null);
  const china = mat0('#f6f4ee', { roughness: 0.35 }); const rimM = mat0('#4f86c9', { roughness: 0.4 });
  put(root, new THREE.Mesh(latheGeo([[0.0, 0.0], [0.07, 0.0], [0.092, 0.006], [0.112, 0.021], [0.108, 0.023], [0.09, 0.011], [0.0, 0.009]], 48), china), [0, 0, 0]);
  torus(root, rimM, 0.1085, 0.0016, [0, 0.0222, 0]).rotation.x = PI / 2;
  const dough = mat0('#d9a15c', { roughness: 0.9 }); const doughD = mat0('#c68a45', { roughness: 0.9 }); const chip = mat0('#4a2e22', { roughness: 0.8 });
  const iceR = mat0('#d94b45', { roughness: 0.7 }); const iceG = mat0('#3f9a5e', { roughness: 0.7 }); const iceW = mat0('#fbf6ec', { roughness: 0.7 });
  const spots = [{ x: -0.036, z: 0.026, kind: 'round', R: 0.027, mat: dough, deco: 'chips' }, { x: 0.038, z: 0.03, kind: 'star', R: 0.03, mat: doughD, deco: 'ice' },
                 { x: -0.02, z: -0.04, kind: 'heart', R: 0.03, mat: dough, deco: 'ice2' }, { x: 0.036, z: -0.034, kind: 'round', R: 0.027, mat: doughD, deco: 'sprinkles' }];
  const cookies = []; const rr = rnd(33);
  spots.forEach((s, i) => {
    const g = group(root, [s.x, 0.0105, s.z], i * 1.7); const mesh = new THREE.Mesh(cookieGeo(s.R, 0, 0, s.kind), s.mat); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
    const decos = [];
    if (s.deco === 'chips') for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + 0.3; const rad = k % 2 ? 0.015 : 0.007; decos.push(ball(g, chip, 0.0034, [cos(a) * rad, 0.0138, -sin(a) * rad], [1, 0.6, 1])); }
    if (s.deco === 'ice') { const st = flat(g, iceW, starShape(0.0155, 0.0075), [0, 0.0148, 0], 0.0012); st.rotation.x = -PI / 2; decos.push(st); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + PI / 2; decos.push(ball(g, iceR, 0.0026, [cos(a) * 0.02, 0.0138, -sin(a) * 0.02], [1, 0.6, 1])); } }
    if (s.deco === 'ice2') decos.push(ball(g, iceR, 0.0105, [0, 0.0138, -0.003], [1, 0.3, 1]));
    if (s.deco === 'sprinkles') for (let k = 0; k < 11; k++) { const a = rr() * PI * 2; const rad = 0.004 + rr() * 0.017; const sp = rbox(g, k % 2 ? iceR : iceG, [0.007, 0.0026, 0.0026], [cos(a) * rad, 0.0138, -sin(a) * rad], 0.001); sp.rotation.y = rr() * PI; decos.push(sp); }
    cookies.push({ group: g, mesh, decos, spot: s });
  });
  const crumbs = [];
  for (let k = 0; k < 5; k++) { const c = ball(root, doughD, 0.0032 + 0.001 * rr(), [-0.058 + k * 0.006, 0.012, 0.02 + 0.012 * rr()], [1, 0.7, 1]); c.visible = false; crumbs.push(c); }
  const bitten = cookies[0]; let lastK = -1;
  const api = {
    group: root, radius: 0.112, cookies, bittenCookie: bitten.group,
    /** k 0..1: a scalloped bite taken out of cookie 0 (its group's local frame; angle = direction of the bite, default 1.4 pi = towards the front (+z) and slightly -x; shape angle a points to (cos a, -sin a) in x,z); crumbs appear for k > 0.5. */
    bite(k, angle = PI * 1.4) {
      k = clamp01(k); if (abs(k - lastK) < 1e-3) return api; lastK = k;
      const old = bitten.mesh.geometry; bitten.mesh.geometry = cookieGeo(bitten.spot.R, k * 0.9, angle, 'round'); old.dispose();
      for (const d of bitten.decos) { const ang = Math.atan2(-d.position.z, d.position.x); const dd = Math.atan2(sin(ang - angle), cos(ang - angle)); const rad = sqrt(d.position.x ** 2 + d.position.z ** 2); d.visible = !(k > 0.15 && abs(dd) < 0.62 && rad > bitten.spot.R * (1 - 0.62 * 0.9 * k) * 0.8); }
      crumbs.forEach((c, i) => { c.visible = k > 0.5 + i * 0.05; });
      return api;
    },
    /** show/hide one cookie (0..3), e.g. when it is taken away */
    show(i, on = true) { cookies[i].group.visible = on; return api; },
  };
  api.bite(0);
  return api;
}

// ------------------------------------------------------------------ MILK GLASS (origin = centre of the base; 0.105 tall, 0.072 wide at the rim)
export function buildMilkGlass() {
  const root = group(null);
  const glassM = mat0('#dfeef7', { roughness: 0.08, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const milkM = mat0('#fbfaf6', { roughness: 0.55 }); const baseM = mat0('#cfe1ee', { roughness: 0.2, transparent: true, opacity: 0.55 }); const bandM = mat0('#e8574f', { roughness: 0.6 });
  const R0 = 0.030; const R1 = 0.036; const Hh = 0.105; const wall = 0.0024; const maxH = 0.083;
  const rAt = (y) => R0 + (R1 - R0) * (y / Hh);
  const outer = new THREE.Mesh(latheGeo([[0.0, 0.0], [R0 - 0.002, 0.0], [R0, 0.004], [R1, Hh], [R1 - wall, Hh], [R0 - wall, 0.008], [0.0, 0.008]], 36), glassM); outer.renderOrder = 2; put(root, outer, [0, 0, 0], false);
  put(root, new THREE.Mesh(new THREE.CylinderGeometry(R0 - 0.002, R0 - 0.001, 0.008, 30), baseM), [0, 0.004, 0], false);
  torus(root, bandM, rAt(0.062) + 0.0012, 0.0016, [0, 0.062, 0]).rotation.x = PI / 2;
  const milk = group(root, [0, 0.008, 0]);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 36, 1, true), milkM); milk.add(col);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(1, 36), milkM); surf.rotation.x = -PI / 2; milk.add(surf);
  let level = 0.8;
  const api = {
    group: root, height: Hh, level: () => level,
    /** k 0..1 fill (1 = about 2 cm below the rim); a sip lowers it. */
    setLevel(k) {
      level = clamp01(k); const h = max(0.0001, level * maxH); milk.visible = level > 0.001;
      col.geometry.dispose(); col.geometry = new THREE.CylinderGeometry(rAt(0.008 + h) - wall - 0.0003, rAt(0.008) - wall - 0.0003, h, 36, 1, true); col.position.y = h / 2;
      surf.scale.setScalar(rAt(0.008 + h) - wall - 0.0003); surf.position.y = h; return api;
    },
    /** tilt towards a mouth (rad around z; positive tips the rim toward -x) */
    tilt(a) { root.rotation.z = a; return api; },
  };
  api.setLevel(0.8);
  return api;
}

// ------------------------------------------------------------------ SAUCER (origin = centre of the bottom; r 0.076, 0.0175 tall) with a milk puddle
export function buildSaucer() {
  const root = group(null);
  const china = mat0('#f6f4ee', { roughness: 0.35 }); const rimM = mat0('#e0624f', { roughness: 0.4 }); const milkM = mat0('#fbfaf6', { roughness: 0.4 });
  put(root, new THREE.Mesh(latheGeo([[0.0, 0.0], [0.034, 0.0], [0.06, 0.006], [0.076, 0.016], [0.073, 0.0175], [0.058, 0.009], [0.0, 0.0065]], 40), china), [0, 0, 0]);
  torus(root, rimM, 0.0745, 0.0013, [0, 0.0168, 0]).rotation.x = PI / 2;
  const pud = put(root, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.003, 36), milkM), [0, 0.0085, 0], false);
  const api = {
    group: root, radius: 0.076,
    /** k 1 = full puddle, 0 = empty (Snowdrop laps it up) */
    setMilk(k) { k = clamp01(k); pud.visible = k > 0.02; pud.scale.set(max(0.05, k), 1, max(0.05, k)); pud.position.y = 0.0075 + 0.003 * k; return api; },
  };
  return api;
}

// ------------------------------------------------------------------ CARROT (origin = middle of its 0.17 m length incl. leaves; tip +z at z 0.085; leaves at -z; 0.032 thick)
export function buildCarrot() {
  const root = group(null);
  const orange = mat0('#f08a24', { roughness: 0.65 }); const ringM = mat0('#d9731a', { roughness: 0.7 }); const green = mat0('#4f9b3d', { roughness: 0.8 });
  const L = 0.13; const z0 = -0.045;
  const radAt = (t) => 0.016 * (1 - t) ** 0.8 * (1 - 0.12 * t) + 0.0015 * (1 - t);
  const prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push([max(0.0008, radAt(t)), t * L]); }
  const geo = latheGeo(prof, 24); geo.rotateX(PI / 2); geo.translate(0, 0, z0);   // lathe y -> +z: thick end at z0, tip at z0 + L
  put(root, new THREE.Mesh(geo, orange), [0, 0, 0]);
  for (let i = 0; i < 5; i++) { const t = 0.15 + i * 0.15; torus(root, ringM, radAt(t) + 0.0004, 0.0009, [0, 0, z0 + t * L]); }
  const r2 = rnd(9);
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; const lf = ball(root, green, 0.008, [sin(a) * 0.006, cos(a) * 0.006, z0 - 0.02 - 0.004 * r2()], [0.5, 0.5, 2.6]); lf.rotation.set(cos(a) * 0.3, -sin(a) * 0.3, 0); }
  ball(root, green, 0.012, [0, 0, z0], [1, 1, 0.5]);
  return { group: root, length: 0.17, tipZ: z0 + L, leafZ: z0 - 0.04 };
}

// ------------------------------------------------------------------ REINDEER BUCKET with oat filler and a carrot slot (origin = centre of the bottom; 0.22 tall, 0.30 across the rim)
export function buildBucket() {
  const root = group(null);
  const tin = mat0('#7fa6c9', { roughness: 0.6 }); const tinD = mat0('#5f86ab', { roughness: 0.65 }); const rope = mat0('#c9a56a', { roughness: 0.9 });
  const oats = mat0('#d8b25e', { roughness: 0.95 }); const red = mat0('#d4402f', { roughness: 0.7 });
  put(root, new THREE.Mesh(latheGeo([[0.0, 0.0], [0.10, 0.0], [0.103, 0.006], [0.15, 0.218], [0.142, 0.218], [0.096, 0.012], [0.0, 0.011]], 40), tin), [0, 0, 0]);
  for (const y of [0.07, 0.15]) torus(root, tinD, 0.103 + 0.047 * (y - 0.006) / 0.212 + 0.001, 0.004, [0, y, 0]).rotation.x = PI / 2;
  torus(root, tinD, 0.1485, 0.0062, [0, 0.2185, 0]).rotation.x = PI / 2;
  ball(root, oats, 0.14, [0, 0.185, 0], [1, 0.34, 1]);                           // oat mound
  const r3 = rnd(4);
  for (let i = 0; i < 26; i++) { const a = r3() * PI * 2; const rad = 0.12 * sqrt(r3()); const st = rbox(root, oats, [0.0035, 0.0035, 0.04 + 0.03 * r3()], [cos(a) * rad, 0.226 + 0.018 * r3(), sin(a) * rad], 0.0012); st.rotation.set(r3() - 0.5, r3() * PI, r3() - 0.5); }
  tube(root, rope, [[-0.148, 0.215, 0], [-0.13, 0.32, 0], [0, 0.375, 0], [0.13, 0.32, 0], [0.148, 0.215, 0]], 0.0055, 40);
  bow(group(root, [0, 0.366, 0.01]), red, 0, 0.8);
  const car = buildCarrot().group; car.visible = false; root.add(car);
  const slotPos = V(0.02, 0.255, 0.03);
  const api = {
    group: root, height: 0.22, rimRadius: 0.15, slot: slotPos,
    /** k 0..1: 0 hidden; 0..0.6 the carrot comes down from 0.30 m above the slot; 0.6..1 it settles into the oats, tip down, leaning; stays at 1 */
    carrot(k) {
      k = clamp01(k); car.visible = k > 0.001; const d = sstep(k / 0.6); const s = sstep((k - 0.6) / 0.4);
      car.position.set(slotPos.x, slotPos.y + 0.30 * (1 - d), slotPos.z); car.rotation.set(1.05 + 0.35 * s, 0.35, 0); return api;
    },
    /** world position of the slot (where a hand should release the carrot) */
    slotWorld() { return root.localToWorld(slotPos.clone()); },
  };
  api.carrot(0);
  return api;
}

// ------------------------------------------------------------------ WRAPPED GIFT VARIANTS (all origin = centre; userData.size [w,h,d])
export function buildGiftVariants() {
  const cube = wrapBox('#3a6fd8', '#ffd23f', 0.13, 0.12, 0.12);
  const tall = wrapBox('#d4402f', '#fbf6ec', 0.09, 0.2, 0.09);
  const flatG = wrapBox('#2f9a62', '#f3c13a', 0.2, 0.05, 0.15);
  const round = new THREE.Group(); const rm = mat0('#7a4fc0', { roughness: 0.6 }); const rib = mat0('#f6ecd2', { roughness: 0.5 });
  cyl(round, rm, 0.07, 0.07, 0.1, [0, 0, 0], 36); cyl(round, rm, 0.074, 0.074, 0.02, [0, 0.055, 0], 36);
  torus(round, rib, 0.0725, 0.007, [0, 0.0, 0]).rotation.x = PI / 2; bow(round, rib, 0.075, 0.9); round.userData.size = [0.15, 0.13, 0.15];
  const bag = new THREE.Group(); const bm = mat0('#f2645a', { roughness: 0.95 });
  put(bag, new THREE.Mesh(lumpyS(0.07, 12, 3), bm), [0, 0, 0]).scale.set(1, 0.95, 1);
  cyl(bag, bm, 0.012, 0.03, 0.04, [0, 0.075, 0], 16); torus(bag, rib, 0.016, 0.0035, [0, 0.072, 0]).rotation.x = PI / 2; bow(bag, rib, 0.1, 0.7); bag.userData.size = [0.14, 0.16, 0.14];
  return { cube, tall, flat: flatG, round, bag, all: [cube, tall, flatG, round, bag] };
}

// ------------------------------------------------------------------ all v2 props
export function buildV2Props() {
  const sockDoll = buildSockDoll(); const oldBook = buildOldBook(); const newBook = buildNewBook(); const boot = buildBoot();
  const cookiePlate = buildCookiePlate(); const milkGlass = buildMilkGlass(); const saucer = buildSaucer(); const carrot = buildCarrot();
  const bucket = buildBucket(); const gifts = buildGiftVariants();
  const out = { sockDoll, oldBook, newBook, boot, cookiePlate, milkGlass, saucer, carrot, bucket, gifts };
  out.all = [sockDoll.group, oldBook.group, oldBook.page.group, newBook.group, boot.group, cookiePlate.group, milkGlass.group, saucer.group, carrot.group, bucket.group, ...gifts.all];
  return out;
}

void hypot;
