// Episode 58 "Away in a Manger": the swaddled newborn, a code-built lying figure (0.52 m crown to feet). No files to load.
// Frame: x along the body (head at -x, feet at +x), y up (the face looks up), z across. Origin = centre of the swaddle's
// underside. Drawn face (CAST-08): smooth skin, round open eyes with a big iris, no lashes, closed sleeping arcs, tiny smile,
// round yawn mouth. set() is a pure function of its arguments: the same numbers give the same picture.
import * as THREE from 'three';

const { PI, sin, cos, max, min, sqrt } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

const SW_HALF = 0.19; // half length of the swaddle
const SW_R = 0.088; // chest radius
const HEAD_R = 0.066;

/** painted cream linen: warp and weft threads, slub noise, faint folds */
function linenTexture() {
  const N = 256; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, N, N);
  let s = 7; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < N; i += 2) { g.fillStyle = `rgba(150,125,85,${0.07 + R() * 0.05})`; g.fillRect(i, 0, 1, N); g.fillStyle = `rgba(255,252,240,${0.12 + R() * 0.08})`; g.fillRect(0, i, N, 1); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(170,140,95,${0.05 + R() * 0.08})`; const x = R() * N; const y = R() * N; g.fillRect(x, y, 3 + R() * 10, 1); g.fillRect(x, y, 1, 3 + R() * 8); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Manger58Baby {
  constructor() {
    const G = this.group = new THREE.Group(); G.name = 'manger58Baby';
    const tex = linenTexture(); tex.repeat.set(5, 2.4);
    const linen = std('#ffffff', { map: tex, roughness: 0.92 }); linen.side = THREE.DoubleSide;
    const hem = std('#e9dcc0', { roughness: 0.95 });
    const skin = std('#f0c4a0', { roughness: 0.62 }); const rosy = std('#f19c92', { roughness: 0.7 });
    const dark = std('#4a2b1f', { roughness: 0.5 }); const hairM = std('#4a2f22', { roughness: 0.85 });
    const add = (parent, geo, mat, pos, scale) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (scale) m.scale.set(...scale); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };

    // ---- swaddle: a lathe wrap lying along x, with a folded diagonal edge and a soft collar ----
    const SW = this.swaddle = new THREE.Group(); SW.position.y = SW_R * 0.93; G.add(SW);
    const prof = (u) => { // u 0 (neck end) .. 1 (feet): radius, a soft egg with a rounded foot end
      const base = SW_R * (0.74 + 0.26 * smooth(u / 0.22)) * (1 - 0.4 * smooth((u - 0.45) / 0.55));
      const cap = u > 0.9 ? sqrt(max(0.0025, 1 - ((u - 0.9) / 0.1) ** 2)) : 1;
      return base * cap;
    };
    const pts = []; const NU = 64;
    for (let i = 0; i <= NU; i++) { const u = i / NU; const wob = 1 + 0.012 * sin(u * 31) + 0.01 * sin(u * 9 + 1); pts.push(new THREE.Vector2(max(0.004, prof(u) * wob), -SW_HALF + 2 * SW_HALF * u)); }
    const lathe = new THREE.LatheGeometry(pts, 40); lathe.rotateZ(-PI / 2); // y axis -> +x
    const body = add(SW, lathe, linen); body.scale.set(1, 0.93, 1);
    // folded edge: a ribbon crossing the chest diagonally (over the right shoulder to the left hip)
    const ribbon = (u0, u1, th0, th1, w, lift, mat) => {
      const n = 28; const pos = []; const nor = []; const uv = []; const idx = [];
      for (let i = 0; i <= n; i++) {
        const k = i / n; const u = mix(u0, u1, k); const th = mix(th0, th1, k) + 0.1 * sin(k * 9); const r = prof(u) + lift + 0.004 * sin(k * 17);
        const x = -SW_HALF + 2 * SW_HALF * u; const out = V(0, cos(th), sin(th)); const base = V(x, out.y * r, out.z * r);
        const dth = (th1 - th0) / n; const dx = (u1 - u0) * 2 * SW_HALF / n; const tan = V(dx, -sin(th) * r * dth, cos(th) * r * dth).normalize();
        const side = out.clone().cross(tan).normalize();
        for (const sgn of [-1, 1]) { const p = base.clone().addScaledVector(side, sgn * w * (0.85 + 0.15 * sin(k * 6))).addScaledVector(out, sgn === 1 ? 0.0 : -0.002); pos.push(p.x, p.y, p.z); nor.push(out.x, out.y, out.z); uv.push(k * 3, sgn > 0 ? 1 : 0); }
        if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = add(SW, g, mat); m.scale.set(1, 0.93, 1); return m;
    };
    ribbon(0.12, 0.72, 0.55, 2.55, 0.026, 0.006, linen); // the fold
    ribbon(0.12, 0.72, 0.55, 2.55, 0.0045, 0.0105, hem); // its darker hem line
    ribbon(0.44, 0.5, -1.2, 2.2, 0.012, 0.004, hem); // soft band round the middle
    const collar = add(SW, new THREE.TorusGeometry(0.067, 0.011, 10, 32), linen, [-SW_HALF + 0.012, 0, 0]); collar.rotation.y = PI / 2; collar.scale.set(1, 1, 0.9);
    this.body = body;

    // ---- head: natural frame (face +z, up +y), then turned so the face looks up with the chin toward the feet ----
    this.neck = new THREE.Group(); this.neck.position.set(-SW_HALF - 0.01, SW_R * 0.93 * 0.86, 0); G.add(this.neck);
    const H = this.head = new THREE.Group(); H.position.set(-0.065, 0.0, 0); this.neck.add(H);
    const turn = new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)); const FACE = new THREE.Group(); FACE.quaternion.setFromRotationMatrix(turn); H.add(FACE);
    add(FACE, new THREE.SphereGeometry(HEAD_R, 40, 28), skin, [0, 0.002, 0], [1, 0.97, 1.02]);
    for (const s of [1, -1]) add(FACE, new THREE.SphereGeometry(0.025, 20, 14), skin, [s * 0.034, -0.024, 0.04], [1, 0.9, 0.9]); // round cheeks
    add(FACE, new THREE.SphereGeometry(0.02, 16, 12), skin, [0, -0.052, 0.04], [1.2, 0.8, 0.9]); // chin
    for (const s of [1, -1]) add(FACE, new THREE.SphereGeometry(0.013, 14, 10), skin, [s * 0.066, 0.0, -0.002], [0.5, 1.1, 0.9]); // ears
    add(FACE, new THREE.SphereGeometry(0.009, 14, 10), skin, [0, -0.012, 0.067], [1, 0.85, 0.9]); // button nose
    // soft dark-brown hair: a cap tipped back from the forehead and one little curl
    const cap = add(FACE, new THREE.SphereGeometry(HEAD_R * 1.025, 32, 14, 0, PI * 2, 0, 1.12), hairM, [0, 0.002, -0.004], [1, 0.98, 1.03]); cap.rotation.x = -0.3;
    add(FACE, new THREE.SphereGeometry(0.0125, 12, 9), hairM, [0.004, 0.058, 0.026], [1.2, 0.9, 1.2]); const curl = add(FACE, new THREE.TorusGeometry(0.0085, 0.0034, 6, 12, PI * 1.5), hairM, [0.004, 0.066, 0.033]); curl.rotation.set(0.4, 0.2, 0.3);
    for (const s of [1, -1]) add(FACE, new THREE.SphereGeometry(0.0135, 12, 9), rosy, [s * 0.043, -0.02, 0.0575], [1.15, 0.75, 0.3]); // blush
    // eyes: open (white, big iris, catchlight) and closed (soft arc), both on the face sphere
    const face = (x, y) => { const z = sqrt(max(0, (HEAD_R * 1.0) ** 2 - x * x - (y / 0.97) ** 2)) * 1.02; return V(x, y, z); };
    const aim = (o, p) => { o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 0, 1), p.clone().multiplyScalar(1).setY(p.y / 0.94).normalize()); };
    const glint = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    this.eyeOpen = []; this.eyeShut = [];
    for (const s of [1, -1]) {
      const p = face(s * 0.0265, 0.006); const O = new THREE.Group(); aim(O, p); O.position.addScaledVector(V(0, 0, 1).applyQuaternion(O.quaternion), -0.002); FACE.add(O); this.eyeOpen.push(O);
      add(O, new THREE.SphereGeometry(0.0125, 20, 14), std('#fbf6ee', { roughness: 0.3 }), [0, 0, 0], [1, 1.05, 0.3]).castShadow = false;
      add(O, new THREE.SphereGeometry(0.0102, 20, 14), std('#4b2c1b', { roughness: 0.2 }), [-s * 0.0006, -0.0006, 0.0028], [1, 1.04, 0.3]).castShadow = false;
      add(O, new THREE.SphereGeometry(0.0052, 14, 10), std('#120b08', { roughness: 0.2 }), [-s * 0.0006, -0.0006, 0.0052], [1, 1, 0.3]).castShadow = false;
      add(O, new THREE.SphereGeometry(0.0028, 10, 8), glint, [-s * 0.0042, 0.0042, 0.0072], [1, 1, 0.4]);
      add(O, new THREE.SphereGeometry(0.0013, 8, 6), glint, [s * 0.0034, -0.0036, 0.0074], [1, 1, 0.4]);
      const C = new THREE.Group(); aim(C, face(s * 0.0265, 0.004)); C.position.addScaledVector(V(0, 0, 1).applyQuaternion(C.quaternion), 0.001); FACE.add(C); this.eyeShut.push(C);
      const arc = add(C, new THREE.TorusGeometry(0.0125, 0.0023, 6, 16, PI * 0.8), dark); arc.rotation.z = PI * 1.1; arc.castShadow = false; // a soft curve, ends turned up
    }
    // mouth: a tiny smile (scaled by smile) and a round yawn mouth
    const mouthAt = face(0, -0.0345); const M = this.mouth = new THREE.Group(); aim(M, mouthAt); FACE.add(M); M.position.addScaledVector(V(0, 0, 1).applyQuaternion(M.quaternion), 0.0015);
    const smileGeo = new THREE.TorusGeometry(0.0125, 0.0022, 6, 18, PI * 0.72); this.smile = add(M, smileGeo, std('#b5584f', { roughness: 0.5 })); this.smile.rotation.z = PI * 1.14; this.smile.castShadow = false; this.smile.position.y = 0.0105;
    this.yawn = add(M, new THREE.SphereGeometry(0.0105, 18, 12), std('#7a2f33', { roughness: 0.4 }), [0, -0.002, 0], [1, 1, 0.3]); this.yawn.castShadow = false; this.yawn.visible = false;
    this.tongue = add(M, new THREE.SphereGeometry(0.0055, 12, 8), std('#d9788a', { roughness: 0.5 }), [0, -0.0045, 0.0012], [1.2, 0.6, 0.3]); this.tongue.castShadow = false; this.tongue.visible = false;

    // ---- the tiny hand: lying toward the head on the +z side of the chest, it comes out of a fold in the linen ----
    const HAND_X = -0.045; this.handBase = V(HAND_X, 0, 0);
    const hand = this.hand = new THREE.Group(); SW.add(hand);
    const th0 = 1.05; this.handAngle = th0; // angle round the swaddle (0 = up, + toward +z)
    this.fingers = [];
    const palm = add(hand, new THREE.SphereGeometry(0.0155, 18, 12), skin, [0, 0, 0], [1.15, 0.62, 1.0]);
    const wrist = add(hand, new THREE.CylinderGeometry(0.0085, 0.0105, 0.06, 12), skin, [0.04, 0, 0]); wrist.rotation.z = PI / 2 - 0.12; wrist.position.set(0.045, -0.004, 0); // the arm dips back into the fold
    for (let i = 0; i < 4; i++) { // four short fingers toward -x (the head), curling down around a finger
      const F = new THREE.Group(); F.position.set(-0.0125, 0.0, (i - 1.5) * 0.0062); hand.add(F);
      add(F, new THREE.CapsuleGeometry(0.0034, 0.0085, 4, 8), skin, [-0.0058, 0, 0]).rotation.z = PI / 2;
      const tip = new THREE.Group(); tip.position.set(-0.0115, 0, 0); F.add(tip); add(tip, new THREE.CapsuleGeometry(0.0031, 0.004, 4, 8), skin, [-0.003, 0, 0]).rotation.z = PI / 2;
      this.fingers.push({ F, tip });
    }
    const thumb = new THREE.Group(); thumb.position.set(-0.004, 0, -0.0145); hand.add(thumb); add(thumb, new THREE.CapsuleGeometry(0.0036, 0.0075, 4, 8), skin, [-0.005, 0, 0]).rotation.z = PI / 2; this.thumb = thumb;
    this.crease = add(SW, new THREE.SphereGeometry(0.018, 14, 8), std('#a99572', { roughness: 0.95 }), [0, 0, 0], [1.5, 0.12, 0.8]); this.crease.castShadow = false; // the fold the hand slips out of

    // ---- anchors (world-space resolved through Object3D matrices) ----
    const anchor = (name, x, y, z, parent = G) => { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); parent.add(o); this[name] = o; return o; };
    anchor('gripBack', -0.105, 0.0, 0); // under the shoulders and neck
    anchor('gripBottom', 0.115, 0.0, 0); // under the bottom and legs
    anchor('fingerPoint', 0, 0, 0, hand); // palm of the tiny hand, the finger enters from above
    this.fingerPoint.position.set(-0.004, 0.012, 0);
    anchor('headTop', -0.255 - 0.062, 0.075, 0); // crown of the head: halo anchor
    anchor('headCenter', -0.255, 0.075, 0, G);
    this.headCenter.position.set(-0.255, 0.075, 0);

    this.state = {};
    this.set({ eyes: 0, smile: 0.3, yawn: 0, handOut: 0, headTurn: 0, breathe: 0 });
  }

  /** size of the figure (crown to feet) */
  get length() { return 0.52; }

  /**
   * eyes 0..1 open (0 = asleep), smile 0..1, yawn 0..1, handOut 0..1 (0 inside the linen, 1 resting out), grip 0..1 (fingers closed round a finger),
   * headTurn -1..1 (the face rolls about 20 deg either way on top of the resting 57 deg toward +z), breathe = time in seconds.
   */
  set({ eyes, smile, yawn, handOut, grip, headTurn, breathe } = {}) {
    const S = Object.assign(this.state, Object.fromEntries(Object.entries({ eyes, smile, yawn, handOut, grip, headTurn, breathe }).filter(([, v]) => v !== undefined)));
    const e = clamp(S.eyes ?? 0); const sm = clamp(S.smile ?? 0); const yw = clamp(S.yawn ?? 0); const ho = clamp(S.handOut ?? 0); const gr = clamp(S.grip ?? 0);
    // eyes: open ones squash to a line as they close, then the soft arcs take over
    const op = smooth((e - 0.12) / 0.6);
    for (const O of this.eyeOpen) { O.visible = op > 0.04; O.scale.set(1, max(0.05, op), 1); }
    for (const C of this.eyeShut) C.visible = op <= 0.04 || e < 0.25;
    for (const C of this.eyeShut) C.visible = e < 0.3;
    // mouth: the smile arc (a little at rest), a round yawn that replaces it
    this.smile.visible = yw < 0.12; const k = 0.35 + 0.65 * sm; this.smile.scale.set(0.82 + 0.38 * sm, k, 1);
    this.smile.position.y = 0.0105 - 0.001 * sm;
    this.yawn.visible = yw >= 0.12; this.yawn.scale.set(0.55 + 0.45 * yw, 0.4 + 0.9 * yw, 0.3); this.tongue.visible = yw > 0.5; this.tongue.position.y = -0.004 - 0.003 * yw;
    // head: rolled toward +z, plus a turn
    this.neck.rotation.x = 1.0 + clamp(S.headTurn ?? 0, -1, 1) * 0.35;
    // hand: out of the fold toward the head, resting just above the linen; the arm (wrist) trails back into the fold
    const th = this.handAngle; const r = 0.088 * 0.86; const lift = mix(-0.03, 0.04, smooth(ho)); const rr = r + lift; // palm ends about 1 cm above the linen
    this.hand.position.set(this.handBase.x - 0.02 * smooth(ho), cos(th) * rr * 0.93, sin(th) * rr);
    this.hand.rotation.set(th, 0, 0); this.hand.scale.setScalar(0.4 + 0.6 * smooth(ho * 2)); this.hand.visible = ho > 0.02;
    this.crease.visible = ho > 0.02; this.crease.position.set(this.handBase.x + 0.05, cos(th) * (0.088 + 0.0035) * 0.93, sin(th) * (0.088 + 0.0035)); this.crease.rotation.x = th;
    this.fingers.forEach(({ F, tip }, i) => { F.rotation.z = -(0.12 + gr * 1.05) * (1 + 0.05 * i); tip.rotation.z = -(0.2 + gr * 1.1); F.rotation.y = (i - 1.5) * 0.05 * (1 - gr); });
    this.thumb.rotation.y = -0.3 - gr * 0.5; this.thumb.rotation.z = -0.1 - gr * 0.6;
    // breathing: 0.3 Hz, scale 1.0-1.012 across the body
    const b = 1 + 0.006 * (1 + sin((S.breathe ?? 0) * 2 * PI * 0.3 - PI / 2)); this.swaddle.scale.set(1, b, b);
    this.swaddle.position.y = 0.088 * 0.93 * b;
    this.group.updateMatrixWorld(true);
    return this;
  }
}
