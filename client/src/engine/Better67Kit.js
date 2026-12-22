// Episode 68 v3: the small kit every furnishing is built from (cached materials, boxes, rounded boxes, cylinders, spheres, groups, canvas textures). Pure geometry, no assets (0 Meshy credits).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const { PI, sin, cos } = Math;
export const canvasTex = (w, h, draw, repeat = null, aniso = 4) => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (repeat) t.repeat.set(...repeat); return t;
};
const M = {};
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o, (kk, v) => (v && v.isTexture ? v.uuid : v)); return (M[k] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o })); };

/** a builder bound to a parent group: every helper returns the mesh (or group) it adds. o: { mat, rot: [x,y,z], cast, name, m (material) } */
export function kit(parent) {
  const add = (geo, c, x, y, z, p = parent, o = {}) => { const m = new THREE.Mesh(geo, o.m || mat(c, o.mat || {})); m.position.set(x, y, z); m.castShadow = o.cast !== false; m.receiveShadow = true; if (o.rot) m.rotation.set(...o.rot); if (o.name) m.name = o.name; p.add(m); return m; };
  const K = {
    mat, add,
    box: (w, h, d, c, x, y, z, p, o) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p, o),
    rbox: (w, h, d, c, x, y, z, p, o = {}, r = 0.03) => add(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, x, y, z, p, o),
    cyl: (r0, r1, h, c, x, y, z, p, o, seg = 18) => add(new THREE.CylinderGeometry(r0, r1, h, seg), c, x, y, z, p, o),
    sph: (r, c, x, y, z, p, o, sc) => { const m = add(new THREE.SphereGeometry(r, 16, 12), c, x, y, z, p, o); if (sc) m.scale.set(...sc); return m; },
    cone: (r, h, c, x, y, z, p, o, seg = 16) => add(new THREE.ConeGeometry(r, h, seg), c, x, y, z, p, o),
    torus: (R, r, c, x, y, z, p, o = {}) => add(new THREE.TorusGeometry(R, r, 10, 28), c, x, y, z, p, o),
    plane: (w, h, c, x, y, z, p, o = {}) => add(new THREE.PlaneGeometry(w, h), c, x, y, z, p, { ...o, cast: false }),
    grp: (x, y, z, ry = 0, p = parent) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; },
    /** a shape built from points [[x, y], ...] extruded depth d (along +z), centred on z */
    shape: (pts, d, c, x, y, z, p, o = {}) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => s[i ? 'lineTo' : 'moveTo'](a, b)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return add(g, c, x, y, z, p, o); },
    star: (r, c, em = 0, depth = 0.16) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; sh[i ? 'lineTo' : 'moveTo'](cos(a) * rr, sin(a) * rr); } sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: r * depth, bevelEnabled: true, bevelSize: r * 0.04, bevelThickness: r * 0.04, bevelSegments: 1 }); g.translate(0, 0, -r * depth / 2); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, emissive: c, emissiveIntensity: em })); },
  };
  return K;
}
/** an arched opening outline (centre x, sill, top, width) as a THREE.Path, inset m smaller on every side */
export function archPath(cx, sill, top, w, inset = 0, P = THREE.Path) {
  const r = w / 2 - inset; const h = new P(); h.moveTo(cx - r, sill + inset); h.lineTo(cx + r, sill + inset); h.lineTo(cx + r, top - r - inset * 0); h.absarc(cx, top - r - inset * 0, r, 0, PI, false); h.closePath(); return h;
}
