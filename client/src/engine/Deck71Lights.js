// Episode 71: light as pure functions of song time and place (inside the hall, outside on the snow). Near-white everywhere; warmth only at the fire and the small lights.
import * as THREE from 'three';
import { skyAt } from './Deck71Set.js';
const { sin, max, min } = Math; const clamp = (x) => max(0, min(1, x)); const sm = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString();
export function lightingAt(t, inside = true) {
  const S = skyAt(t), n = S.night; const bg = '#' + S.hor.getHexString(); const mid = 0.22 * sm((t - 99.6) / 0.3) * (1 - sm((t - 101.5) / 2));
  if (inside) return { cine: { hemi: { sky: mix('#F2F5FF', '#DDE3FF', n), ground: '#C9BEB2', i: 0.92 - 0.12 * n }, sun: { color: mix('#FFFFFF', '#FFF8EE', n), i: 1.75 - 0.2 * n, pos: [-0.4, 0.75, 0.85] }, rim: { color: '#F2F6FF', i: 0.55 }, env: 0.34, bg }, grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.1, contrast: 1.05, exposure: 1.0, vignette: 0.14 }, bloom: { strength: 0.26 + 0.10 * n + mid, threshold: 0.88 } };
  const dawn = sm((t - 100) / 5) * (1 - sm((t - 109) / 4));
  return { cine: { hemi: { sky: mix('#DCE9FF', '#8C9BE0', n), ground: mix('#DCE4F0', '#5C6896', n), i: 0.72 - 0.15 * n }, sun: { color: mix(mix('#FFFFFF', '#FFF0E0', dawn), '#D3DCFF', n), i: 1.65 - 0.9 * n, pos: [0.42, 0.62, -0.8] }, rim: { color: '#EEF4FF', i: 0.5 }, env: 0.30, bg }, grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.12, contrast: 1.06, exposure: 0.94, vignette: 0.12 }, bloom: { strength: 0.2 + 0.2 * n, threshold: 0.94 } };
}
/** no-shadow point lights and the Yule fire (from 55 s) */
export function buildLights(G) {
  const point = (name, c, dist, x, y, z) => { const l = new THREE.PointLight(c, 0, dist, 2); l.name = name; l.position.set(x, y, z); l.castShadow = false; G.add(l); return l; };
  const a = point('deck71_fillW', '#FFFFFF', 7, -2.3, 2.6, -3.0), b = point('deck71_fillE', '#FFFFFF', 7, 2.2, 2.6, -3.0), fire = point('deck71_fire', '#FFC088', 3.4, -2.2, 0.5, -5.95);
  const flames = []; for (let i = 0; i < 9; i++) { const k = i % 3; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), new THREE.MeshBasicMaterial({ color: ['#FF9A3C', '#FFC24A', '#FFEFA8'][k], transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false })); const P = m.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const y = P.getY(j); const q = y > 0 ? (1 - y) ** 0.75 + 0.02 : 1; P.setX(j, P.getX(j) * q); P.setZ(j, P.getZ(j) * q); } m.userData = { x: -2.2 + ((i * 37) % 9 - 4) * 0.082, s: [1, 0.72, 0.42][k], k, i }; m.renderOrder = 2 + k; m.visible = false; G.add(m); flames.push(m); }
  return { update(t) { const f = sm((t - 55) / 2.5); a.intensity = 0.9; b.intensity = 0.7; fire.intensity = f * 0.9 * (0.9 + 0.1 * sin(t * 9.3) * sin(t * 5.1));
    for (const m of flames) { const u = m.userData; m.visible = f > 0.01; const w = 0.5 + 0.5 * sin(t * (5 + u.i * 0.7) + u.i * 2.1); const h = f * u.s * (0.15 + 0.06 * w); m.scale.set(0.085 * u.s * f + 0.001, h + 0.001, 0.05 * u.s * f + 0.001); m.position.set(u.x + 0.012 * sin(t * 4 + u.i), 0.27 + h * 0.75, -6.66 + 0.03 * u.k); } } };
}
