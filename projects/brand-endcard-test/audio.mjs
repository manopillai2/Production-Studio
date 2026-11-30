// "Goodbye" arrangement of the Bunny Meadow signature: celesta, music box and soft bells, synthesised here (no samples).
import fs from 'node:fs';

export function goodbye(file, seconds = 5, rate = 48000) {
  const L = new Float64Array(rate * seconds); const R = new Float64Array(rate * seconds);
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const tone = (at, midi, gain, ring, pan, kind) => {
    const f = hz(midi); const start = Math.round(at * rate); const len = Math.min(L.length - start, Math.round(ring * 1.7 * rate));
    for (let i = 0; i < len; i++) {
      const t = i / rate; const attack = kind === 'pad' ? 0.18 : 0.007; const env = Math.min(1, t / attack) * Math.exp((-t * (kind === 'pad' ? 2.4 : 4.4)) / ring);
      let s = Math.sin(2 * Math.PI * f * t);
      if (kind === 'celesta') s += 0.2 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 6) + 0.12 * Math.sin(2 * Math.PI * f * 4.02 * t) * Math.exp(-t * 18);
      if (kind === 'bell') s += 0.15 * Math.sin(2 * Math.PI * f * 2.756 * t) * Math.exp(-t * 5);
      if (kind === 'pad') s += 0.25 * Math.sin(2 * Math.PI * f * 1.003 * t);
      L[start + i] += s * env * gain * Math.sqrt((1 - pan) / 2); R[start + i] += s * env * gain * Math.sqrt((1 + pan) / 2);
    }
  };
  // soft chords: C, F, G, C
  for (const [at, chord] of [[0.05, [48, 55, 64]], [1.35, [53, 57, 65]], [2.6, [55, 59, 62]], [3.6, [48, 55, 64]]]) chord.forEach((m, i) => tone(at, m, 0.05, 1.8, (i - 1) * 0.35, 'pad'));
  // the signature motif (G C E G E), the same as the intro, then a gentle answer that comes home
  for (const [at, m, g] of [[0.2, 67, 0.2], [0.47, 72, 0.19], [0.74, 76, 0.22], [1.01, 79, 0.19], [1.35, 76, 0.17]]) tone(at, m, g, 0.8, (m - 74) / 20, 'celesta');
  for (const [at, m, g] of [[1.75, 77, 0.15], [2.1, 81, 0.13], [2.6, 79, 0.15], [2.95, 74, 0.13], [3.25, 76, 0.13]]) tone(at, m, g, 0.8, (m - 78) / 18, 'celesta');
  tone(3.6, 72, 0.2, 1.5, -0.1, 'celesta'); tone(3.6, 84, 0.16, 1.5, 0.15, 'bell'); tone(4.35, 91, 0.07, 1.0, 0.35, 'bell'); tone(4.45, 96, 0.04, 0.8, -0.35, 'bell');
  for (const [delay, g] of [[0.101, 0.2], [0.181, 0.13], [0.293, 0.08]]) { const d = Math.round(delay * rate); for (let i = L.length - 1; i >= d; i--) { L[i] += R[i - d] * g; R[i] += L[i - d] * g; } }
  let peak = 0; for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = 0.7 / peak; const data = Buffer.alloc(L.length * 4);
  for (let i = 0; i < L.length; i++) { const fade = Math.min(1, (L.length - i) / (0.45 * rate)); data.writeInt16LE(Math.round(L[i] * k * fade * 32767), i * 4); data.writeInt16LE(Math.round(R[i] * k * fade * 32767), i * 4 + 2); }
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}
