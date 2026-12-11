// Ep 52 v4 (Nick10): the children's own beds. Marks copied from projects/ep52-jolly-old-saint-nicholas/v4/beds.json (house helper, Nick10House.js buildBedrooms).
// Also the blanket: a cloth heightfield draped over the lying child (measured from the skinned mesh), swept from a folded roll on the far side over the body and back.
import * as THREE from 'three';

const { min, max, abs, floor, PI } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));

/** x east, z south. head = unit (x,z) toward the pillow; side = +1/-1 sign of x from the bed centre to the climbing side; top = mattress top y */
const RAW = {
  posy:   { top: 0.34, c: [3.0, -6.65], yaw: 0,        pillow: [3.0, 0.39, -7.2],   head: [0, -1], door: [2.4, -4.49],   inside: [2.4, -4.95],   sideMark: [2.15, -6.25],  size: [0.8, 1.55] }, /* v5 marks (v5/beds.json): the wing beds moved 0.8 m north */
  nelly:  { top: 0.50, c: [-1.2, -6.73], yaw: 0,       pillow: [-1.2, 0.55, -7.35],  head: [0, -1], door: [-0.25, -4.49], inside: [-0.25, -4.95], sideMark: [-0.37, -6.5],  size: [0.8, 1.9] },
  johnny: { top: 0.50, c: [-3.98, -6.7], yaw: 0,       pillow: [-3.98, 0.55, -7.35], head: [0, -1], door: [-2.75, -4.49], inside: [-2.9, -4.95],  sideMark: [-3.08, -6.5],  size: [0.9, 1.9] },
  susy:   { top: 0.61, c: [-3.9, -1.4], yaw: Math.PI,  pillow: [-3.9, 0.62, -0.68],  head: [0, 1],  door: [-2.45, -1.6],  inside: [-3.0, -1.6],   sideMark: [-3.05, -1.4],  size: [0.8, 1.9] },
};
export const ENTRY = { door: [-1.93, -3.0], livingSide: [-1.93, -2.4], corridor: [-1.93, -3.88] };
export const BEDS = {};
for (const [n, b] of Object.entries(RAW)) {
  const side = b.sideMark[0] > b.c[0] ? 1 : -1; const halfW = b.size[0] / 2;
  BEDS[n] = { ...b, side, halfW, halfL: b.size[1] / 2, edgeX: b.c[0] + side * halfW, hz: b.head[1], headU: (b.pillow[2] - b.c[1]) * b.head[1] + 0.0 };
}
/** the climbing side's outward heading (facing away from the bed), radians (0 = south, +pi/2 = east) */
export const outHeading = (n) => (BEDS[n].side > 0 ? PI / 2 : -PI / 2);
/** bed-local helpers: u along the bed toward the pillow, world x across */
export const worldZ = (n, u) => BEDS[n].c[1] + u * BEDS[n].hz;
export const uOf = (n, z) => (z - BEDS[n].c[1]) * BEDS[n].hz;

// ------------------------------------------------------------------ the blanket
const _v = new THREE.Vector3();
export function buildBlanket(name, color, hem) {
  const bed = BEDS[name];
  const NU = 26; const NV = 22;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3); const col = new Float32Array((NU + 1) * (NV + 1) * 3);
  const idx = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j; const b = a + 1; const c = a + NV + 1; const d = c + 1; if (bed.hz * bed.side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const group = new THREE.Group(); group.add(mesh);
  const c0 = new THREE.Color(color); const c1 = new THREE.Color(hem || '#ffffff');
  const CELL = 0.05; const GU = Math.ceil(bed.size[1] / CELL) + 2; const GV = Math.ceil(bed.size[0] / CELL) + 2;
  let body = new Float32Array(GU * GV); // body height map (world y), 0 = nothing
  const farX = bed.c[0] - bed.side * (bed.halfW - 0.03); const nearX = bed.c[0] + bed.side * (bed.halfW - 0.03);
  const cellOf = (u, x) => [floor((u + bed.halfL) / CELL), floor((x - (bed.c[0] - bed.halfW)) / CELL)];
  return {
    group, mesh,
    /** sample the skinned mesh of the lying child into the body height map (world y per bed cell) */
    measure(A) {
      body = new Float32Array(GU * GV);
      A.holder.updateMatrixWorld(true);
      A.obj.traverse((o) => {
        if (!o.isSkinnedMesh) return; o.skeleton.update(); const n = o.geometry.attributes.position.count;
        for (let i = 0; i < n; i += 2) {
          _v.fromBufferAttribute(o.geometry.attributes.position, i); o.applyBoneTransform(i, _v); _v.applyMatrix4(o.matrixWorld);
          const [iu, jx] = cellOf((_v.z - bed.c[1]) * bed.hz, _v.x); if (iu < 0 || iu >= GU || jx < 0 || jx >= GV) continue;
          if (_v.y > body[iu * GV + jx]) body[iu * GV + jx] = _v.y;
        }
      });
    },
    clear() { body = new Float32Array(GU * GV); },
    /** cover 0 = a folded roll on the far side, 1 = over the child and tucked on the near side; u1 = the line (along the bed) up to which it covers; roll = extra lift of the free edge while it is pulled */
    update({ cover = 0, u0 = -bed.halfL + 0.06, u1 = 0.2, roll = 0, show = true }) {
      mesh.visible = show; if (!show) return;
      const base = bed.top + 0.012; const eased = cover * cover * (3 - 2 * cover);
      const edgeX = farX + (nearX - farX) * max(0, eased); const x0 = farX; const width = max(0.1, abs(edgeX - x0) + 0.12 * (1 - eased) + 0.0); // a roll about 12 cm across
      const xs = []; for (let j = 0; j <= NV; j++) xs.push(x0 + bed.side * width * (j / NV));
      const rows = [];
      for (let i = 0; i <= NU; i++) {
        const u = u0 + (u1 - u0) * (i / NU); const row = [];
        for (let j = 0; j <= NV; j++) {
          const x = xs[j]; let h = base;
          if (cover > 0.001) { // the cloth rests on the highest body part within ~6 cm and falls off beyond (cheap drape: max filter with a linear skirt)
            const [iu, jx] = cellOf(u, x); let hb = 0;
            for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const a = iu + di; const b = jx + dj; if (a < 0 || a >= GU || b < 0 || b >= GV) continue; const y = body[a * GV + b]; if (y <= 0) continue; const k = y - 0.022 * (abs(di) + abs(dj)); if (k > hb) hb = k; }
            if (hb > 0) h = max(h, hb + 0.02);
          }
          row.push(h);
        }
        rows.push(row);
      }
      // two smoothing passes (the cloth is not stiff)
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { let s = 0; let n = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di; const b = j + dj; if (a < 0 || a > NU || b < 0 || b > NV) continue; s += rows[a][b]; n++; } rows[i][j] = max(base, rows[i][j] * 0.5 + (s / n) * 0.5); }
      const p = geo.attributes.position.array; const cc = geo.attributes.color.array;
      for (let i = 0; i <= NU; i++) {
        const u = u0 + (u1 - u0) * (i / NU);
        for (let j = 0; j <= NV; j++) {
          const o = (i * (NV + 1) + j) * 3; let y = rows[i][j];
          const edge = j / NV; // 1 = the free edge: a rolled fold, more pronounced while it is a bundle
          y += (edge > 0.82 ? (edge - 0.82) / 0.18 : 0) * (0.018 + 0.05 * (1 - eased)) + roll * (edge > 0.7 ? 1 : 0) * 0.02;
          // a soft ridge in the middle of the roll
          if (eased < 0.2) y += 0.045 * Math.sin(PI * edge) * (1 - eased * 5);
          p[o] = xs[j]; p[o + 1] = y; p[o + 2] = bed.c[1] + bed.hz * u;
          const hemK = edge > 0.9 || i > NU - 2 ? 1 : 0; const k = hemK; cc[o] = c0.r + (c1.r - c0.r) * k; cc[o + 1] = c0.g + (c1.g - c0.g) * k; cc[o + 2] = c0.b + (c1.b - c0.b) * k;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    },
  };
}
export const clamp01 = clamp;
