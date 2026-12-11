import { polar, to } from './lib.mjs';
const PB = [-2.4, 1.8, 10.4]; const F = {};
for (const n of [3, 7, 11, 16, 23, 31, 40, 49]) F[n] = { toy: polar(PB, -2, 3.0, 28, -1.0, -0.1), note: 'P: partridge from the open south-east, bird on the right third, pear trunk off axis' };
const DV = [0.2, 1.6, 8.45];
for (const n of [6, 10, 22, 39, 48]) F[n] = { toy: polar(DV, -5, 3.4, 28, 0, 0), note: 'G2 doves: lens on the apron side of the dovecote, ledge doves in front of the house at 4.2 m (house 6% of the frame)' };
import fs from 'node:fs';
const REVERT = [1, 4, 8, 9, 14, 15, 18, 20, 26, 30, 33, 34, 42]; // auto search was not better than the cache-solved base: keep the base camera (written out so the file is self-contained)
const KEEP = [2, 5, 12, 13, 17, 19, 21, 24, 25, 27, 28, 29, 32, 35, 36, 37, 38, 41, 43, 44, 45, 46, 47, 50];
for (const n of KEEP) { const f = `mine/auto/${n}.json`; if (fs.existsSync(f)) F[n] = { toy: JSON.parse(fs.readFileSync(f, 'utf8')).toy, note: 'searched against the live gates (mine/auto.mjs)' }; }
const base = JSON.parse(fs.readFileSync('mine/shotsC.json', 'utf8'));
for (const n of REVERT) F[n] = { toy: base[n - 1].camera.toy, note: 'cache-solved base camera (live kids facing)' };
export default F;
