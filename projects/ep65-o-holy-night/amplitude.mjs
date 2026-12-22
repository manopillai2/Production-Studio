// Ep 65 amplitude tool.
//   node amplitude.mjs --data   writes client/src/engine/holy65-data.json: the timed words and the voice envelope (60 Hz) for the singer's mouth
//   node amplitude.mjs          motion amplitude report (rule: never damp the capture): per person, the arm and leg swing range of the baked
//                               package pose against the played frame, over the first long walk
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(HERE, '../..');

function data() {
  const lines = JSON.parse(fs.readFileSync(path.join(HERE, 'music/timing-lines.json'), 'utf8')).lines;
  const b = fs.readFileSync(path.join(HERE, 'music/mono16k.wav')); let o = 12, start = 0, len = 0, sr = 16000;
  while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') sr = b.readUInt32LE(o + 12); if (id === 'data') { start = o + 8; len = Math.min(n, b.length - start); break; } o += 8 + n + (n % 2); }
  const N = len >> 1; const x = new Float32Array(N); for (let i = 0; i < N; i++) x[i] = b.readInt16LE(start + i * 2) / 32768;
  // voice band 250 Hz - 3 kHz (first-order high and low pass), to keep bass and pads out of the mouth
  const hp = Math.exp(-2 * Math.PI * 250 / sr), lp = 1 - Math.exp(-2 * Math.PI * 3000 / sr); let px = 0, h = 0, l = 0;
  for (let i = 0; i < N; i++) { h = hp * (h + x[i] - px); px = x[i]; l += lp * (h - l); x[i] = l; }
  const hop = sr / 60; const env = []; for (let k = 0; k < Math.floor(N / hop); k++) { let s = 0, c = 0; for (let i = Math.floor((k - 0.5) * hop); i < (k + 1.5) * hop; i++) if (i >= 0 && i < N) { s += x[i] * x[i]; c++; } env.push(Math.sqrt(s / Math.max(1, c))); }
  // normalised by the local sung loudness (95th percentile of +-6 s inside the lines), so soft verses still open the mouth
  const sung = env.map((v, k) => lines.some((q) => k / 60 >= q.start - 0.1 && k / 60 <= q.end + 0.1));
  const all = env.filter((_, k) => sung[k]).sort((a, b2) => a - b2); const global95 = all[Math.floor(all.length * 0.95)];
  const ref = []; for (let k = 0; k < env.length; k += 30) { const w = []; for (let j = Math.max(0, k - 360); j < Math.min(env.length, k + 360); j++) if (sung[j]) w.push(env[j]); w.sort((a, b2) => a - b2); ref.push(Math.max(global95 * 0.5, w.length ? w[Math.floor(w.length * 0.92)] : global95)); }
  const env60 = env.map((v, k) => +Math.min(1, v / ref[Math.min(ref.length - 1, Math.round(k / 30))]).toFixed(3));
  const out = { duration: 310, lines: lines.map((q) => ({ i: q.i, start: q.start, end: q.end, text: q.text, words: q.words.map((w) => ({ w: w.w, start: w.start, end: w.end, p: w.p })) })), env60 };
  fs.writeFileSync(path.join(ROOT, 'client/src/engine/holy65-data.json'), JSON.stringify(out));
  console.log(`holy65-data.json: ${out.lines.length} lines, ${env60.length} envelope samples`);
}

async function report() {
  const { load65 } = await import('./check.mjs'); const { S, M, THREE } = await load65();
  const cam = { position: new THREE.Vector3(2, 1, 3) }; const bones = { arms: ['LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm'], legs: ['LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'] };
  const range = (qs) => { const m = qs[Math.floor(qs.length / 2)]; return Math.max(...qs.map((q) => q.angleTo(m))) * 180 / Math.PI; };
  console.log('who        walk window     arms played/package   legs played/package');
  for (const n of M.NAMES) {
    const w = S.lab.report[n].walks.find((x) => x.to - x.from > 4); if (!w) continue; const A = S.actors[n]; const rec = { played: {}, base: {} };
    for (let t = w.from + 1; t < Math.min(w.to - 0.5, w.from + 7); t += 0.1) {
      S.pose(t, cam); for (const b of [...bones.arms, ...bones.legs]) (rec.played[b] ||= []).push(A.b[b].quaternion.clone());
      S.cast.pose(t); for (const b of [...bones.arms, ...bones.legs]) (rec.base[b] ||= []).push(A.b[b].quaternion.clone());
    }
    const r = (g) => (bones[g].reduce((s, b) => s + range(rec.played[b]), 0) / bones[g].reduce((s, b) => s + range(rec.base[b]), 0)).toFixed(2);
    console.log(`${n.padEnd(10)} ${String(w.from).padStart(7)}-${String(w.to).padEnd(7)} ${r('arms').padStart(6)}                ${r('legs').padStart(6)}`);
  }
  process.exit(0);
}
if (process.argv.includes('--data')) data(); else await report();
