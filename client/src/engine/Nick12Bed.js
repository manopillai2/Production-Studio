// Ep 52 v4 (Nick12): the children's own beds. Marks copied from projects/ep52-jolly-old-saint-nicholas/v4/beds.json (house helper, Nick12House.js buildBedrooms).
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
    /** v6: the blanket is a folded wad at the foot end of the bed (free edge at u = edge0), and the child pulls its free (short) edge up along the body to the chin: `edge` = the u of the free edge (along the bed toward the pillow),
     * `u0` the foot end, `fold` 1 = a thick folded wad, 0 = spread flat, `hands` = [[u, x, y], ...] world points where the hands hold the edge (the cloth is lifted to just under them, never above: no hand through the cloth).
     * It covers the full width of the bed (3 cm in from both sides); nothing sweeps across, nothing pops: `edge` is continuous in time. */
    update({ edge = -bed.halfL + 0.3, u0 = -bed.halfL + 0.05, fold = 1, roll = 0, show = true, hands = null, drape = 1 }) {
      mesh.visible = show; if (!show) return;
      const base = bed.top + 0.012; const x0 = farX; const x1 = nearX; const xs = []; for (let j = 0; j <= NV; j++) xs.push(x0 + (x1 - x0) * (j / NV));
      const len = max(0.05, edge - u0); const rows = [];
      for (let i = 0; i <= NU; i++) {
        const u = u0 + len * (i / NU); const row = [];
        for (let j = 0; j <= NV; j++) {
          const x = xs[j]; let h = base;
          if (drape > 0.001) { // the cloth rests on the highest body part within ~6 cm and falls off beyond (cheap drape: max filter with a linear skirt)
            const [iu, jx] = cellOf(u, x); let hb = 0;
            for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const a = iu + di; const b = jx + dj; if (a < 0 || a >= GU || b < 0 || b >= GV) continue; const y = body[a * GV + b]; if (y <= 0) continue; const k = y - 0.022 * (abs(di) + abs(dj)); if (k > hb) hb = k; }
            if (hb > 0) h = max(h, base + (hb + 0.02 - base) * drape);
          }
          // the folded wad: thick near the foot end, a rounded roll at the free edge while it is still folded
          const tu = (i / NU); const wad = fold * (0.032 * Math.sin(PI * Math.min(1, tu * 1.0)) + 0.02 * (tu > 0.7 ? (tu - 0.7) / 0.3 : 0));
          row.push(h + wad);
        }
        rows.push(row);
      }
      if (hands) for (const [hu, hx, hy] of hands) { // lift the cloth under each hand (a soft bump 9 cm across)
        for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = u0 + len * (i / NU); const du = u - hu; const dx = xs[j] - hx; const d = Math.hypot(du, dx * 1.2); if (d > 0.1) continue; const w = 0.5 * (1 + Math.cos(PI * d / 0.1)); rows[i][j] = rows[i][j] * (1 - w) + Math.max(rows[i][j], hy - 0.03) * w; }
      }
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { let s2 = 0; let n = 0; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const a = i + di; const b = j + dj; if (a < 0 || a > NU || b < 0 || b > NV) continue; s2 += rows[a][b]; n++; } rows[i][j] = max(base, rows[i][j] * 0.5 + (s2 / n) * 0.5); }
      const p = geo.attributes.position.array; const cc = geo.attributes.color.array;
      for (let i = 0; i <= NU; i++) {
        const u = u0 + len * (i / NU);
        for (let j = 0; j <= NV; j++) {
          const o = (i * (NV + 1) + j) * 3; let y = rows[i][j];
          if (i >= NU - 1) y += 0.006 + roll * 0.012; // the free edge is a little proud (a hem)
          p[o] = xs[j]; p[o + 1] = y; p[o + 2] = bed.c[1] + bed.hz * u;
          const hemK = i >= NU - 1 || j === 0 || j === NV ? 1 : 0; cc[o] = c0.r + (c1.r - c0.r) * hemK; cc[o + 1] = c0.g + (c1.g - c0.g) * hemK; cc[o + 2] = c0.b + (c1.b - c0.b) * hemK;
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    },
    /** world y of the cloth surface at (u, x) over the measured body (no hand bump): where a hand holding the edge may rest */
    surf(u, x) {
      const [iu, jx] = cellOf(u, x); let hb = 0;
      for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) { const a = iu + di; const b = jx + dj; if (a < 0 || a >= GU || b < 0 || b >= GV) continue; const y = body[a * GV + b]; if (y <= 0) continue; const k = y - 0.022 * (abs(di) + abs(dj)); if (k > hb) hb = k; }
      return hb > 0 ? hb + 0.02 : bed.top + 0.012;
    },
  };
}
export const clamp01 = clamp;
