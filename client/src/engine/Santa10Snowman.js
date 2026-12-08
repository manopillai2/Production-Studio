// A storybook snowman for the plaza (ep 42 V10): soft snow body, coal eyes with a glint, rosy cheeks, coal smile, carrot nose,
// knitted striped scarf with a tail, top hat with a red band and holly, twig arms with red mittens.
import * as THREE from 'three';

const { PI, sin, cos } = Math;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });

export function buildSnowman() {
  const g = new THREE.Group(); g.name = 'storybookSnowman';
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const ball = (r, m, x, y, z, sx, sy, sz) => add(new THREE.SphereGeometry(r, 40, 28), m, x, y, z, sx, sy, sz);
  const snow = mat('#F7FAFF', { roughness: 0.92, emissive: '#26304A', emissiveIntensity: 0.35 });
  const coal = mat('#17151C', { roughness: 0.25 }), white = mat('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.6 });
  const red = mat('#D8283F'), green = mat('#1F8A55'), cream = mat('#FFF1DA'), orange = mat('#F58A1F', { roughness: 0.45 }), twig = mat('#6A432B'), pink = mat('#FF9AA8', { transparent: true, opacity: 0.75 }), black = mat('#24222E', { roughness: 0.55 });
  ball(0.4, snow, 0, 0.34, 0, 1.06, 0.9, 1.06); ball(0.29, snow, 0, 0.86, 0, 1.03, 0.95, 1.03); ball(0.225, snow, 0, 1.28, 0);
  const front = (r, cy, x, y, lift = 0.004) => Math.sqrt(Math.max(0, r * r - x * x - (y - cy) ** 2)) + lift;
  for (const s of [-1, 1]) {
    const z = front(0.225, 1.28, s * 0.075, 1.325); ball(0.034, coal, s * 0.075, 1.325, z - 0.008, 1, 1.2, 0.6); ball(0.009, white, s * 0.066, 1.338, z + 0.016);
    ball(0.036, pink, s * 0.128, 1.245, front(0.225, 1.28, s * 0.128, 1.245) - 0.012, 1.2, 0.8, 0.35);
  }
  for (let i = -3; i <= 3; i++) { const x = i * 0.027, y = 1.19 + 0.0042 * i * i; ball(0.0125, coal, x, y, front(0.225, 1.28, x, y)); }
  const nose = add(new THREE.ConeGeometry(0.036, 0.2, 20), orange, 0, 1.262, 0.31); nose.rotation.x = PI / 2;
  for (const y of [0.96, 0.84, 0.72]) ball(0.03, coal, 0, y, front(0.29, 0.86, 0, y, 0.008), 1, 1, 0.65);
  // scarf: two stripes round the neck and a tail with fringe
  for (const [y, r, m] of [[1.085, 0.178, red], [1.047, 0.19, cream]]) { const t = add(new THREE.TorusGeometry(r, 0.032, 14, 48), m, 0, y, 0); t.rotation.x = PI / 2; }
  for (let i = 0; i < 5; i++) { const o = add(new THREE.BoxGeometry(0.105, 0.065, 0.03), i % 2 ? cream : red, 0.115 + i * 0.012, 1.0 - i * 0.062, 0.2 + i * 0.022); o.rotation.set(-0.3, 0.25, 0.18); }
  for (let i = -2; i <= 2; i++) { const o = add(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), red, 0.163 + i * 0.02, 0.69, 0.3); o.rotation.z = 0.18; }
  // hat
  const hat = new THREE.Group(); hat.position.set(-0.015, 1.47, 0); hat.rotation.z = 0.12; g.add(hat);
  const part = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; hat.add(o); return o; };
  part(new THREE.CylinderGeometry(0.205, 0.205, 0.026, 40), black, 0); part(new THREE.CylinderGeometry(0.14, 0.13, 0.2, 40), black, 0.11); part(new THREE.CylinderGeometry(0.136, 0.134, 0.052, 40), red, 0.045);
  for (const s of [-1, 1]) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 10), green); leaf.position.set(0.04 + s * 0.035, 0.055, 0.14); leaf.scale.set(1.3, 0.6, 0.25); leaf.rotation.z = s * 0.35; hat.add(leaf); }
  for (const [x, y] of [[0.04, 0.052], [0.058, 0.035], [0.024, 0.033]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), red); b.position.set(x, y, 0.152); hat.add(b); }
  // twig arms with mittens
  const limb = (a, b, r, m) => { const d = b.clone().sub(a); const o = add(new THREE.CylinderGeometry(r * 0.8, r, d.length(), 10), m, 0, 0, 0); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  for (const s of [-1, 1]) {
    const a = new THREE.Vector3(s * 0.26, 0.9, 0), b = new THREE.Vector3(s * 0.55, s < 0 ? 1.16 : 1.0, 0.05);
    limb(a, b, 0.02, twig); limb(a.clone().lerp(b, 0.6), a.clone().lerp(b, 0.6).add(new THREE.Vector3(s * 0.04, 0.13, 0)), 0.012, twig);
    ball(0.062, red, b.x, b.y, b.z, 1, 1.15, 0.7); ball(0.028, red, b.x - s * 0.05, b.y + 0.02, b.z); const cuff = add(new THREE.TorusGeometry(0.036, 0.016, 8, 24), cream, b.x - s * 0.035, b.y - 0.035 * (s < 0 ? 1 : 0.3), b.z); cuff.rotation.set(PI / 2, s * 0.7, 0);
  }
  return g;
}
