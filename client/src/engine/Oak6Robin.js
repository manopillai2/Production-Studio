// "The House in the Old Oak" (episode 40): the robin. Rounder, bigger glinting eyes with lids, feather gradient, a beak that opens.
// oak6robin {size:1.3, keys:[{t, p:[x,y,z], ry, fly:true}], taps:[u…], chirp:[u…], sing:[[a,b]…], sleep:[a,b], flap:[[a,b]…], tilt:[{t,a}]}
// The path is a list of resting spots; between two keys with fly:true the robin flies along a 0.3 m arc with flapping wings.
// A perch on a moving body is done by Oak6Perform (eq.perch). Origin at the feet, faces +z.
import * as THREE from 'three';
import { std, mesh, free, at, ease, clamp01, keyed } from './Oak6Base.js';

const { PI, sin, cos, min, max } = Math;
const col = (c) => new THREE.Color(c);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 24, 16), m, false); o.scale.set(sx, sy, sz); return o; };

function oak6robin(p) {
  const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); const s = (p.size ?? 1.3);
  const brown = '#8A5A38', dark = '#5E3A22', red = '#EE4A28', cream = '#F7EAD8';
  const paint = (r, sx, sy, sz, test) => { const geo = new THREE.SphereGeometry(r, 48, 32); const P = geo.attributes.position, C = []; const base = col(brown);
    for (let i = 0; i < P.count; i++) { const c = test(P.getX(i) / r, P.getY(i) / r, P.getZ(i) / r, base.clone()); C.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const o = mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.75, sheen: 0.7, sheenRoughness: 0.55, sheenColor: col('#ffd9b0'), emissive: col('#1a0c06') }), false); o.scale.set(sx, sy, sz); return o; };
  const mix = (c, hex, k) => c.lerp(col(hex), clamp01(k));
  const body = paint(0.1 * s, 1.0, 1.0, 1.08, (x, y, z, c) => { mix(c, red, (z - 0.12 - 0.25 * x * x + 0.3 * y) * 5); mix(c, cream, (-y - 0.5) * 6 * (z + 0.5)); return c; });
  body.position.y = 0.125 * s; g.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.235 * s, 0.03 * s); g.add(head);
  head.add(paint(0.078 * s, 1, 0.97, 0.98, (x, y, z, c) => { mix(c, red, (z - 0.3 - 0.5 * max(0, y - 0.05) - 0.35 * x * x) * 6); return c; }));
  const eyeM = new THREE.MeshPhysicalMaterial({ color: '#140a06', roughness: 0.06, clearcoat: 1 });
  const eyes = [-1, 1].map((d) => { const e = new THREE.Group(); e.position.set(d * 0.036 * s, 0.014 * s, 0.064 * s); e.rotation.y = d * 0.35; head.add(e); e.add(ball(0.024 * s, eyeM, 1, 1.1, 0.6));
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.0075 * s, 14), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); gl.position.set(-0.007 * s, 0.009 * s, 0.015 * s); e.add(gl); return e; });
  const lids = [-1, 1].map((d) => { const l = mesh(new THREE.TorusGeometry(0.018 * s, 0.0035 * s, 8, 20, PI), std(dark), false); l.position.set(d * 0.036 * s, 0.012 * s, 0.075 * s); l.rotation.set(0, d * 0.35, PI); l.visible = false; head.add(l); return l; });
  const beakM = new THREE.MeshStandardMaterial({ color: '#F2A52A', roughness: 0.45, emissive: '#4a2a00' });
  const beak = (h, y) => { const q = new THREE.Group(); q.position.set(0, y * s, 0.07 * s); const c = mesh(new THREE.ConeGeometry(0.02 * s, h * s, 20), beakM, false); c.rotation.x = PI / 2; c.position.z = (h * s) / 2; c.scale.z = 0.55; q.add(c); head.add(q); return q; };
  const upper = beak(0.052, -0.011), lower = beak(0.038, -0.021);
  const wings = [-1, 1].map((d) => { const w = new THREE.Group(); w.position.set(d * 0.092 * s, 0.165 * s, -0.005 * s); g.add(w);
    const a = ball(0.062 * s, std(dark), 0.32, 0.72, 1.12); a.position.set(d * 0.006 * s, -0.035 * s, -0.025 * s); a.rotation.x = 0.35; w.add(a);
    for (let i = 0; i < 3; i++) { const f = ball(0.024 * s, std(i % 2 ? brown : dark), 0.35, 0.45, 1.7); f.position.set(d * 0.01 * s, (-0.045 - i * 0.017) * s, (-0.07 - i * 0.004) * s); f.rotation.x = 0.42; w.add(f); } return { w, d }; });
  const cheeks = p.cheeks ? [-1, 1].map((d) => { const c = new THREE.Mesh(new THREE.CircleGeometry(0.02 * s, 14), new THREE.MeshBasicMaterial({ color: '#FF8A7A', transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false })); c.position.set(d * 0.05 * s, -0.012 * s, 0.066 * s); c.rotation.y = d * 0.6; head.add(c); return c; }) : []; // 3 Dec rework: expression
  const tail = new THREE.Group(); tail.position.set(0, 0.11 * s, -0.095 * s); g.add(tail);
  for (let i = -1; i <= 1; i++) { const f = ball(0.03 * s, std(dark), 0.42, 0.18, 2.0); f.position.set(i * 0.016 * s, 0.012 * s, -0.048 * s); f.rotation.set(0.45, i * 0.2, 0); tail.add(f); }
  const legM = std('#8A4A28');
  const legs = [-1, 1].map((d) => { const l = mesh(new THREE.CylinderGeometry(0.006 * s, 0.006 * s, 0.05 * s, 8), legM, false); l.position.set(d * 0.033 * s, 0.026 * s, 0.012 * s); g.add(l); const toes = new THREE.Group(); toes.position.set(d * 0.033 * s, 0.003 * s, 0.012 * s); for (const a of [-0.55, 0, 0.55]) { const t = mesh(new THREE.CylinderGeometry(0.0045 * s, 0.0045 * s, 0.035 * s, 6), legM, false); t.rotation.x = PI / 2; t.position.z = 0.016 * s; const q = new THREE.Group(); q.rotation.y = a; q.add(t); toes.add(q); } g.add(toes); return [l, toes]; });
  free(root);
  const keys = (p.keys || [{ t: 0, p: [0, 0, 0], ry: 0 }]);
  const where = (u) => { let i = 0; while (i < keys.length - 1 && u >= keys[i + 1].t) i++; const A = keys[i], B = keys[i + 1]; if (!B || !B.fly) return { p: A.p, ry: A.ry ?? 0, fly: 0, k: 0 };
    // the flight to key B starts at B.t - B.dur
    const d = B.dur ?? 1.0; const k = clamp01((u - (B.t - d)) / d); if (k <= 0) return { p: A.p, ry: A.ry ?? 0, fly: 0, k: 0 }; const e = ease(k); const arc = 0.3 * sin(PI * e);
    return { p: A.p.map((v, j) => v + (B.p[j] - v) * e + (j === 1 ? arc : 0)), ry: (A.ry ?? 0) + ((B.ry ?? A.ry ?? 0) - (A.ry ?? 0)) * ease(k * 1.4), fly: sin(PI * k) > 0.05 ? 1 : 0, k }; };
  return { group: root, fixed: true, height: 0.34 * s, perch: null, pose(u) {
    const w = where(u); const perched = (p.perch || []).some((q) => u >= q.from && u < q.to); root.userData.perched = perched; if (!perched) { root.position.set(...w.p); root.rotation.y = w.ry; }
    const sleep = p.sleep && u >= p.sleep[0] && u < p.sleep[1] ? 1 : 0;
    let sing = 0; for (const [a, b] of p.sing || []) sing = max(sing, ease((u - a) / 0.2) * ease((b - u) / 0.2));
    let chirp = 0; for (const t of p.chirp || []) { const q = (u - t) / 0.28; if (q > 0 && q < 1) chirp = max(chirp, sin(PI * q)); }
    let tap = 0; for (const t of p.taps || []) { const q = (u - t) / 0.22; if (q > 0 && q < 1) tap = max(tap, sin(PI * q)); }
    const note = max(sing * max(0, sin(u * 8.4)) * (0.65 + 0.35 * sin(u * 3.1)), chirp);
    upper.rotation.x = -0.2 * note; lower.rotation.x = 0.55 * note;
    let hop = 0; for (const t of p.hop || []) { const q = (u - t) / 0.45; if (q > 0 && q < 1) hop = max(hop, sin(PI * q)); }
    g.position.y = hop * 0.07 * s * 0.6; g.rotation.x = w.fly ? -0.25 : 0;
    let flap = w.fly; for (const [a, b] of p.flap || []) flap = max(flap, ease((u - a) / 0.2) * ease((b - u) / 0.2));
    for (const { w: wg, d } of wings) wg.rotation.z = d * (flap * (0.55 + 0.5 * sin(u * 24)) + 0.1 * hop + 0.05 * sing - 0.1 * sleep);
    let a = 0; const tk = p.tilt || []; for (let i = 0; i < tk.length; i++) if (u >= tk[i].t) { const prev = i ? tk[i - 1].a : 0; a = prev + (tk[i].a - prev) * ease((u - tk[i].t) / 0.35); }
    head.rotation.set(0.5 * tap - 0.16 * sing + 0.35 * sleep + 0.05 * sin(u * 1.7) * (1 - sing), 0.16 * sin(u * 0.9) * (1 - sleep), a + 0.08 * sing * sin(u * 2.4));
    head.position.z = (0.03 + 0.012 * tap) * s; body.scale.y = 1 + 0.025 * sin(u * 3.2); tail.rotation.x = 0.1 * sin(u * 2.2) + 0.18 * hop + (w.fly ? 0.3 : 0);
    const happy = p.cheeks && (chirp > 0.35 || sing > 0.5) ? 1 : 0; cheeks.forEach((c) => { c.visible = !sleep; }); const blink = sleep || happy || (u + 0.9) % 3.1 > 2.94; for (const e of eyes) e.visible = !blink; for (const l of lids) l.visible = !!blink;
    legs.forEach(([l, t]) => { l.visible = t.visible = !w.fly; }); } };
}
export function buildOak6Robin(e) { return e.type === 'oak6robin' ? { seats: {}, ...oak6robin(e) } : null; }
