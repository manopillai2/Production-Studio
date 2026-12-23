// Episode 70: the things the friends hold and share (PLAN.md sections 3 and 7): five daisy cups with cocoa and steam, the pot, Tam's bowl, the two pickable daisies, water rings and splash drops, and the five word cards (a screen overlay).
// Where a cup is at song time t = its track in Auld70Acts.js; this file only builds and draws.
import * as THREE from 'three';
import { kit, canvasTex, mat } from './Fable69Kit.js';
import { leafGeo, petalGeo, plantMat, tubeGeo, stemCurve, LEAF, LEAF2, STEM } from './Fable69Plants.js';
import { glowSprite, TEX, rnd } from './Sheep63Tex.js';
import { CUPS, POT, BOWL, TABLE, DAISY, STREAM, ground70 } from './Auld70Layout.js';

const { PI, sin, cos, max, min } = Math; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const CREAM = '#FFF9EC';

/** an enamel cup standing on y = 0: cream body, thick rolled rim and handle(s) in its colour, a painted daisy on the front (+z), cocoa 1 cm under the rim */
export function daisyCup({ r, h, c, two }) {
  const G = new THREE.Group(); const K = kit(G); const v = (x, y) => new THREE.Vector2(x, y); const t = 0.005;
  const prof = [v(0, 0), v(r * 0.72, 0), v(r * 0.82, 0.004), v(r * 0.93, h * 0.3), v(r, h * 0.96), v(r, h), v(r - t, h), v(r - t * 1.4, h * 0.9), v(r * 0.8, h * 0.3), v(0, h * 0.2)];
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: CREAM, roughness: 0.28, side: THREE.DoubleSide })); body.castShadow = body.receiveShadow = true; G.add(body);
  const cm = { roughness: 0.3 }; K.torus(r - t * 0.5, 0.0052, c, 0, h, 0, G, { rot: [PI / 2, 0, 0], mat: cm }); K.torus(r * 0.80, 0.0045, c, 0, 0.006, 0, G, { rot: [PI / 2, 0, 0], mat: cm });
  for (const s of two ? [1, -1] : [1]) { const cv = new THREE.CatmullRomCurve3([[0.94, 0.80], [1.38, 0.86], [1.62, 0.58], [1.36, 0.27], [0.90, 0.22]].map(([x, y]) => V(s * x * r, y * h, 0))); const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 22, 0.0075, 9), mat(c, cm)); m.castShadow = true; G.add(m); }
  const cocoa = new THREE.Mesh(new THREE.CircleGeometry(r - t * 1.4, 28), new THREE.MeshStandardMaterial({ color: '#7A4A2C', roughness: 0.35 })); cocoa.rotation.x = -PI / 2; cocoa.position.y = h - 0.012; G.add(cocoa);
  // the painted daisy: flat petals lying on the curved front
  const R = r * 0.66, cy = h * 0.52; const pm = mat('#FFFFFF', { roughness: 0.4 }); const om = mat(c, cm);
  const put = (x, y, sx, sy, rot, m, lift) => { const a = x / (r * 0.965); const g = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m); const q = new THREE.Group(); q.position.set(sin(a) * (r * 0.965 + lift), y, cos(a) * (r * 0.965 + lift)); q.rotation.y = a; g.rotation.z = rot; g.scale.set(sx, sy, 0.0022); q.add(g); G.add(q); };
  put(0, cy, R * 1.02, R * 1.02, 0, om, -0.0012); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; put(sin(a) * R * 0.55, cy + cos(a) * R * 0.55, R * 0.205, R * 0.40, -a, pm, 0.0012); } put(0, cy, R * 0.27, R * 0.27, 0, mat('#F6BE2C', { roughness: 0.5 }), 0.0034);
  G.userData = { r, h }; return G;
}
/** a pickable daisy: root at the soil, head at 0.15 m facing up and south */
function heroDaisy(seed) {
  const G = new THREE.Group(); const cv = stemCurve(0.15, 0, 0.012, 0.012, seed); const s = new THREE.Mesh(tubeGeo(cv, 0.0052, 0.004), plantMat(STEM, { side: THREE.FrontSide })); s.castShadow = true; G.add(s);
  const lf = new THREE.Mesh(leafGeo(0.055, 0.022, 0.35, 0.3), plantMat(seed % 2 ? LEAF : LEAF2)); lf.position.copy(cv.getPointAt(0.42)); lf.rotation.set(0, seed, 0.6); G.add(lf);
  const hd = new THREE.Group(); hd.position.copy(cv.getPointAt(1)); hd.rotation.x = -0.45; G.add(hd); const pm = plantMat('#FFFFFF', { roughness: 0.55 });
  for (const [n, L, off, tilt] of [[11, 0.040, 0, 0.12], [9, 0.033, 0.3, 0.28]]) for (let i = 0; i < n; i++) { const pv = new THREE.Group(); pv.rotation.z = off + i / n * PI * 2; const p = new THREE.Mesh(petalGeo(L, 0.017, 0.25), pm); p.rotation.x = tilt; p.castShadow = true; pv.add(p); hd.add(pv); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 14, 10), new THREE.MeshStandardMaterial({ color: '#F6BE2C', roughness: 0.8 })); c.scale.z = 0.6; c.position.z = 0.004; hd.add(c); return G;
}
const CARD = { CUP: [0, 0], DAISY: 1, STREAM: 1, HAND: 1, FRIEND: 1 };
/** a word card picture: one flat picture and the word in dark navy rounded capitals */
function cardTex(word) {
  return canvasTex(512, 420, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(28,40,80,0.18)'; g.beginPath(); g.roundRect(16, 20, w - 28, h - 28, 52); g.fill(); g.fillStyle = '#FFF8E6'; g.beginPath(); g.roundRect(10, 10, w - 28, h - 28, 52); g.fill(); g.strokeStyle = '#F2B92E'; g.lineWidth = 9; g.stroke();
    const cx = 248, cy = 138; const daisy = (x, y, r) => { g.fillStyle = '#FFFFFF'; g.strokeStyle = '#C9D3E6'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { g.save(); g.translate(x, y); g.rotate(i / 10 * PI * 2); g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.2, r * 0.4, 0, 0, PI * 2); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#F6BE2C'; g.beginPath(); g.arc(x, y, r * 0.28, 0, PI * 2); g.fill(); };
    if (word === 'CUP' || word === 'DAISY') { g.fillStyle = '#8CC8EE'; g.beginPath(); g.roundRect(48, 32, w - 112, 232, 36); g.fill(); }
    if (word === 'CUP') { g.strokeStyle = '#D8343A'; g.lineWidth = 20; g.beginPath(); g.arc(cx + 84, cy + 4, 38, -1.3, 1.3); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(cx - 84, cy - 78); g.lineTo(cx + 84, cy - 78); g.lineTo(cx + 66, cy + 88); g.lineTo(cx - 66, cy + 88); g.closePath(); g.fill(); g.strokeStyle = '#D8343A'; g.lineWidth = 12; g.lineJoin = 'round'; g.stroke(); daisy(cx, cy + 8, 50); }
    else if (word === 'DAISY') { g.strokeStyle = '#4C9038'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 12, cy + 70, cx, cy + 112); g.stroke(); g.fillStyle = '#5FA050'; g.beginPath(); g.ellipse(cx + 36, cy + 84, 34, 13, -0.5, 0, PI * 2); g.fill(); daisy(cx, cy - 16, 82); }
    else if (word === 'STREAM') { g.lineCap = 'round'; g.lineWidth = 22; ['#4D9BD8', '#6CB6E8', '#4D9BD8'].forEach((c, k) => { g.strokeStyle = c; g.beginPath(); for (let i = 0; i <= 60; i++) { const x = cx - 140 + i / 60 * 280, y = cy - 52 + k * 58 + 15 * sin(i / 60 * PI * 5 + k); g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); }); }
    else if (word === 'HAND') { g.fillStyle = '#E9A878'; for (const [x, y, r, hh] of [[-52, -42, -0.22, 62], [-18, -66, -0.07, 72], [18, -66, 0.07, 72], [52, -42, 0.22, 62]]) { g.save(); g.translate(cx + x, cy + y + 30); g.rotate(r); g.beginPath(); g.roundRect(-15, -hh, 30, hh + 30, 15); g.fill(); g.restore(); } g.beginPath(); g.roundRect(cx - 68, cy - 18, 136, 118, 46); g.fill(); g.save(); g.translate(cx + 74, cy + 30); g.rotate(0.85); g.beginPath(); g.roundRect(-16, -58, 32, 92, 16); g.fill(); g.restore(); }
    else { for (const [x, sk, hr] of [[-70, '#F6CDAE', '#B8512A'], [70, '#6B4028', '#17100C']]) { g.fillStyle = hr; g.beginPath(); g.arc(cx + x, cy - 10, 74, 0, PI * 2); g.fill(); g.fillStyle = sk; g.beginPath(); g.arc(cx + x, cy + 8, 62, 0, PI * 2); g.fill(); g.fillStyle = '#221A16'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + x + s * 22, cy + 2, 8, 0, PI * 2); g.fill(); } g.strokeStyle = '#A8403C'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(cx + x, cy + 14, 28, 0.35, PI - 0.35); g.stroke(); } }
    g.fillStyle = '#22305E'; g.font = '900 104px "Baloo 2", "Arial Rounded MT Bold", Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, cx, 326, 440); });
}
/** the card schedule: [word, from, to, corner] (PLAN 8); corner 'R' top right, 'L' top left */
export const CARDS = [['CUP', 38.56, 40.64, 'R'], ['CUP', 68.16, 70.2, 'R'], ['DAISY', 80.9, 82.36, 'L'], ['CUP', 99.6, 101.7, 'R'], ['STREAM', 107.9, 109.24, 'R'], ['CUP', 129.16, 131.2, 'R'], ['HAND', 138.4, 139.8, 'R'], ['FRIEND', 139.98, 141.6, 'R'], ['HAND', 141.92, 143.6, 'R'], ['CUP', 162.72, 165, 'R']];

const hdScale = (d) => d.children[2].scale.setScalar(1.4);
export function buildProps(G) {
  const K = kit(G); const P = { cups: {}, cards: {} };
  for (const [n, d] of Object.entries(CUPS)) { const c = daisyCup(d); c.name = `auld70_cup_${n}`; c.position.set(d.at[0], TABLE.y, d.at[1]); G.add(c); P.cups[n] = c; c.userData.steam = [0, 1, 2].map(() => glowSprite(G, 0, 0, 0, 0.1, '#FFFFFF', 0, TEX.puffTex())); }
  { const g = K.grp(POT[0], TABLE.y, POT[1], 0.5); P.pot = g; g.name = 'auld70_pot'; const pr = [[0, 0], [0.06, 0], [0.085, 0.03], [0.09, 0.07], [0.07, 0.115], [0.05, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 30), mat('#5E9FC6', { roughness: 0.3 })); m.castShadow = true; g.add(m); K.sph(0.05, '#5E9FC6', 0, 0.128, 0, g, { mat: { roughness: 0.3 } }, [1, 0.35, 1]); K.sph(0.013, '#FFF9EC', 0, 0.153, 0, g); const sp = new THREE.CatmullRomCurve3([V(0.075, 0.05, 0), V(0.125, 0.07, 0), V(0.14, 0.115, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(sp, 12, 0.013, 8), mat('#5E9FC6', { roughness: 0.3 }))); const hc = new THREE.CatmullRomCurve3([V(-0.075, 0.1, 0), V(-0.13, 0.1, 0), V(-0.125, 0.04, 0), V(-0.085, 0.035, 0)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(hc, 14, 0.008, 8), mat('#FFF9EC', { roughness: 0.3 }))); }
  { const g = K.grp(BOWL[0], 0.012, BOWL[1]); const pr = [[0, 0.004], [0.08, 0.004], [0.095, 0.05], [0.102, 0.05], [0.105, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pr, 30), mat('#3F78C8', { roughness: 0.3, side: THREE.DoubleSide })); m.castShadow = true; g.add(m); K.cyl(0.09, 0.09, 0.004, '#A9DBF2', 0, 0.037, 0, g, { mat: { roughness: 0.1 } }); }
  P.daisy = {}; for (const [k, [x, z]] of Object.entries(DAISY)) { const d = heroDaisy(k === 'I' ? 1 : 2); d.position.set(x, ground70(x, z) - 0.006, z); d.name = `auld70_daisy_${k}`; hdScale(d); G.add(d); P.daisy[k] = d; }
  // rings and drops on the stream: events registered by the stage, drawn as pure functions of t
  const rt = TEX.ringTex(); P.ev = []; const rings = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0, depthWrite: false, color: '#F2FAFF' })); m.renderOrder = 3; m.visible = false; G.add(m); return m; });
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#DDF2FF', roughness: 0.1, emissive: '#BFE2F6', emissiveIntensity: 0.25 }), 160); drops.frustumCulled = false; G.add(drops); const q = new THREE.Object3D(); const R = rnd(707); const dr = Array.from({ length: 34 }, () => [R() * PI * 2, 0.35 + R() * 0.75, 1.0 + R() * 1.0, 0.006 + R() * 0.009]);
  /** ev: [t, x, z, ring size, number of drops, strength] */
  P.water = (ev, t) => { let k = 0, n = 0; for (const [t0, x, z, s, nd, st] of ev) { const u = (t - t0) / 1.3; if (u > 0 && u < 1 && k < rings.length) { const m = rings[k++]; m.visible = true; m.position.set(x, -STREAM.water + 0.006 + k * 0.0004, z); m.scale.setScalar(s * (0.2 + 0.8 * u)); m.material.opacity = 0.75 * (1 - u); } const a = t - t0; if (a > 0 && a < 0.8) for (let i = 0; i < nd && n < 160; i++) { const [an, sp, up, r] = dr[i % 34]; const y = -STREAM.water + up * st * a - 4.9 * a * a; if (y < -STREAM.water) continue; q.position.set(x + cos(an) * sp * st * a, y, z + sin(an) * sp * st * a); q.scale.setScalar(r); q.updateMatrix(); drops.setMatrixAt(n++, q.matrix); } } for (; k < rings.length; k++) rings[k].visible = false; drops.count = n; drops.instanceMatrix.needsUpdate = true; };
  // word cards: planes fixed to the lens, drawn last
  P.cardG = new THREE.Group(); P.cardG.name = 'auld70_cards'; G.add(P.cardG); for (const w of Object.keys(CARD)) { const m = new THREE.Mesh(new THREE.PlaneGeometry(512 / 420, 1), new THREE.MeshBasicMaterial({ map: cardTex(w), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, opacity: 0 })); m.renderOrder = 999; m.visible = false; P.cardG.add(m); P.cards[w] = m; }
  P.showCards = (t, cam) => { for (const m of Object.values(P.cards)) m.visible = false; if (!cam) return; const c = CARDS.find(([, a, b]) => t >= a && t < b); if (!c) return; const m = P.cards[c[0]]; const k = smooth((t - c[1]) / 0.25); const D = 0.5; const hh = Math.tan(cam.fov * PI / 360) * D, hw = hh * cam.aspect; const s = 0.40 * hh * (0.85 + 0.15 * k); const side = c[3] === 'L' ? -1 : 1; P.cardG.position.copy(cam.position); P.cardG.quaternion.copy(cam.quaternion); m.scale.setScalar(s); m.position.set(side * (hw - s * 0.61 - hh * 0.07), hh * (side < 0 ? 0.70 : 0.70) , -D); m.material.opacity = k; m.visible = true; P.cardG.updateMatrixWorld(true); };
  P.update = (t) => { for (const c of Object.values(P.cups)) { const st = c.userData.steam; const on = t < 72 || (t > 135 && t < 172) ? 1 : 0; st.forEach((s, i) => { const u = (t * 0.55 + i / 3 + c.userData.r * 7) % 1; s.visible = !!on; s.position.set(c.position.x + 0.014 * sin(t * 2 + i * 2), c.position.y + c.userData.h + 0.01 + 0.13 * u, c.position.z); s.scale.setScalar(0.035 + 0.06 * u); s.material.opacity = 0.34 * sin(PI * u) * on; }); } };
  return P;
}
