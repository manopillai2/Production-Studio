const r3 = (x) => Math.round(x * 1000) / 1000; const D = Math.PI / 180;
/** static camera aimed at B, lens at azimuth az (deg, atan2(x,z) from B to the lens), distance d, bird shifted to screen-right by sh (m), look dy */
export function polar(B, az, d, fov, sh = 0, dy = 0, eyeDy = 0.08) { const a = az * D; const dir = [Math.sin(a), Math.cos(a)]; const lk = [-dir[0], -dir[1]]; const R = [lk[1], -lk[0]]; // R = screen-left
  return { from: [r3(B[0] + dir[0] * d + R[0] * sh), r3(B[1] + eyeDy), r3(B[2] + dir[1] * d + R[1] * sh)], look: [r3(B[0] + R[0] * sh), r3(B[1] + dy), r3(B[2] + R[1] * sh)], fov }; }
export const to = (c, c2) => ({ ...c, to: c2.from, look2: c2.look, fov2: c2.fov });
