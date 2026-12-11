// variants around a target point B: node mine/gen1.mjs Bx By Bz out.json  (az list deg of camera direction as atan2(x,z), dist list, fov list, shift list)
import fs from 'node:fs'; const [bx, by, bz, out, azs = '88,95,105,70', ds = '3.2,4,5', fovs = '30,34', shs = '0.5,0.9,0', dys = '-0.05'] = process.argv.slice(2);
const V = []; const B = [+bx, +by, +bz]; const gy = (x, z) => 0;
for (const az of azs.split(',').map(Number)) for (const d of ds.split(',').map(Number)) for (const fov of fovs.split(',').map(Number)) for (const sh of shs.split(',').map(Number)) for (const dy of dys.split(',').map(Number)) {
  const a = az * Math.PI / 180; const dir = [Math.sin(a), Math.cos(a)]; const eye = by - 0.0; const right = [dir[1] * -1, dir[0]]; // right of the view when looking toward -dir: look dir = (-dx,-dz); right=(−dz', dx')... computed below
  const lk = [-dir[0], -dir[1]]; const rt = [-lk[1] * -1, 0]; // placeholder
  // right vector for look (lx,lz): right = (-lz, lx)?  look=(-1,0): right should be (0,-1) => right=(lz,-lx)
  const R = [lk[1], -lk[0]];
  const look = [B[0] + R[0] * sh, B[1] + dy, B[2] + R[1] * sh]; const from = [B[0] + dir[0] * d + R[0] * sh, B[1] + 0.08, B[2] + dir[1] * d + R[1] * sh];
  V.push({ name: `az${az} d${d} f${fov} s${sh} y${dy}`, toy: { from: from.map((x) => Math.round(x * 1000) / 1000), look: look.map((x) => Math.round(x * 1000) / 1000), fov } });
}
fs.writeFileSync(out, JSON.stringify(V)); console.log(V.length, 'variants');
