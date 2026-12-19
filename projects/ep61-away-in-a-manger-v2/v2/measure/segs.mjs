import { load61 } from '../../check.mjs';
const { S } = await load61({});
const [n, a, b] = [process.argv[2], +process.argv[3], +process.argv[4]]; const T = S.lab.B[n];
for (const s of T.segs) { const e = s.start + s.dur; if (e >= a && s.start <= b) console.log(JSON.stringify({ ...s, start: +s.start.toFixed(2), end: +e.toFixed(2), at: s.at != null ? +(+s.at).toFixed(2) : undefined })); }
process.exit(0);
