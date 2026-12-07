import * as THREE from 'three';
export const OAK = {
  floor: 2.4, C: [0, -0.9], R: 2.3, N: 10, theta0: -0.22, WH: 2.1, trunk: [0, -3.0, 1.15], deck: [1.36, 2.23, 1.55],
  ring: [0, -1.2, 5.6], gateAng: 0.55, pulley: [3.15, 3.9, 3.0], WIN: { D: 1.1, sill: 0.6 }, DOOR: { w: 0.7, h: 1.3 }, FIR: [-1.6, 2.4, 0.4], RAIL: 0.45,
};
const { PI, sin, cos, min, max, sqrt, atan2, hypot } = Math;
export const clamp01 = (x) => min(1, max(0, x)); export const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** Floor height under (x, z): 2.4 inside the cabin and on the deck, 0 elsewhere. */
export const surface6 = (x, z) => (hypot(x - OAK.C[0], z - OAK.C[1]) < OAK.R * 0.99 || hypot(x - OAK.deck[0], z - OAK.deck[1]) < OAK.deck[2] ? OAK.floor : 0);
/** Linear lookup in [[t, v]…] with eased steps. */
export const keyed = (k, u, dflt = 0) => { if (!k?.length) return dflt; if (u <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (u < k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * ease((u - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k.at(-1)[1]; };
const cache = new Map();
export const tex = (key, w, h, draw, rep) => { let t = cache.get(key); if (!t) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; cache.set(key, t); } if (!rep) return t; const q = t.clone(); q.needsUpdate = true; q.repeat.set(...rep); return q; };
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
export const mesh = (g, m, shadow = true) => { const o = new THREE.Mesh(g, m); o.castShadow = shadow; o.receiveShadow = true; return o; };
export const flat = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.noCast = true; } }); return o; };
export const free = (o) => { o.traverse((m) => { m.userData.noCollide = true; }); return o; };
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const glowTex = () => tex('o6glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const glow = (color, size, opacity = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false })); s.scale.setScalar(size); s.userData.noCast = s.userData.noCollide = true; return s; };
export const O6 = { tex, std, mesh, flat, free, at, glow, rnd, ease, clamp01 };
export const plankTex = (key, base, line, rep) => tex(key, 256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) { g.fillStyle = `rgba(60,30,10,${0.06 + 0.06 * rnd(y, 1)})`; g.fillRect(0, y * 32, w, 32); g.fillStyle = line; g.fillRect(0, y * 32, w, 3); for (let i = 0; i < 10; i++) { g.fillStyle = 'rgba(70,35,12,0.12)'; g.fillRect(rnd(i, y) * w, y * 32 + 6 + rnd(i, y + 3) * 20, 20 + rnd(i, y + 5) * 60, 1.5); } } }, rep);
export const barkTex = (rep) => tex('o6bark', 256, 512, (g, w, h) => { g.fillStyle = '#8C7E72'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd(i, 2) * w, k = rnd(i, 4); g.strokeStyle = k > 0.5 ? 'rgba(60,40,30,0.5)' : 'rgba(190,175,160,0.35)'; g.lineWidth = 2 + 6 * rnd(i, 5); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 64) g.lineTo(x + (rnd(i, y) - 0.5) * 30, y); g.stroke(); } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(96,120,80,0.22)'; g.beginPath(); g.ellipse(rnd(i, 8) * w, h * (0.6 + 0.4 * rnd(i, 9)), 24, 12, 0, 0, 7); g.fill(); } }, rep);
// ep 5 v3 (6 Dec 2026): W8.on (set by oak6sky {warm8:true}) makes the snow warm cream instead of lilac; every older film leaves it false.
export const W8 = { on: false };
export const snowM = () => (W8.on ? std('#FFF3E6', { roughness: 0.9, emissive: '#7A4A30', emissiveIntensity: 0.26 }) : std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 }));
/** One snow pillow lying along a branch curve. */
export const pillows = (curve, n, r) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const p = curve.getPoint(0.12 + 0.8 * (i + 0.5) / n); const s = mesh(new THREE.SphereGeometry(1, 14, 9), snowM(), false); s.scale.set(r * 1.5, r * 0.6, r * 1.5); s.position.set(p.x, p.y + r * 0.45, p.z); g.add(s); } return g; };

