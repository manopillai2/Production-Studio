// The Bunny Meadow musical signature: an original soft marimba and bell phrase, synthesised here (no samples).
import fs from 'node:fs';

export function signature(file, seconds = 5, rate = 48000) {
  const L = new Float64Array(rate * seconds); const R = new Float64Array(rate * seconds);
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  // [time, midi note, loudness, ring seconds, pan, bell?]  C major; times follow the picture
  const notes = [
    [0.15, 55, 0.12, 1.6, -0.3], [0.15, 60, 0.1, 1.6, 0.3],
    [0.45, 67, 0.22, 0.7, -0.2], [0.72, 72, 0.2, 0.7, 0.15],           // ears appear
    [1.2, 76, 0.26, 0.9, -0.1], [1.5, 79, 0.2, 0.8, 0.2], [1.68, 76, 0.16, 0.6, -0.2], // head and paws
    [2.55, 72, 0.24, 0.9, -0.25, true], [2.77, 74, 0.2, 0.7, -0.1], [2.99, 76, 0.22, 0.7, 0.1], [3.21, 79, 0.2, 0.7, 0.25], // the name
    [3.55, 84, 0.24, 1.4, 0, true], [3.55, 60, 0.16, 1.4, -0.3], [3.55, 64, 0.13, 1.4, 0.3], [3.55, 67, 0.12, 1.4, 0],
    [3.92, 91, 0.07, 0.9, 0.4, true],
  ];
  for (const [at, midi, gain, ring, pan, bell] of notes) {
    const f = hz(midi); const start = Math.round(at * rate); const len = Math.min(L.length - start, Math.round(ring * 1.6 * rate));
    for (let i = 0; i < len; i++) {
      const t = i / rate; const env = Math.min(1, t / 0.008) * Math.exp((-t * 4.2) / ring);
      let s = Math.sin(2 * Math.PI * f * t) + 0.22 * Math.sin(2 * Math.PI * f * 3.93 * t) * Math.exp(-t * 22) + 0.1 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 7);
      if (bell) s += 0.16 * Math.sin(2 * Math.PI * f * 2.756 * t) * Math.exp(-t * 5);
      const v = s * env * gain;
      L[start + i] += v * Math.sqrt((1 - pan) / 2); R[start + i] += v * Math.sqrt((1 + pan) / 2);
    }
  }
  // gentle room echo
  for (const [delay, g] of [[0.097, 0.2], [0.173, 0.14], [0.281, 0.09]]) { const d = Math.round(delay * rate); for (let i = L.length - 1; i >= d; i--) { L[i] += R[i - d] * g; R[i] += L[i - d] * g; } }
  let peak = 0; for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const k = 0.7 / peak; const data = Buffer.alloc(L.length * 4);
  for (let i = 0; i < L.length; i++) { const fade = Math.min(1, (L.length - i) / (0.35 * rate)); data.writeInt16LE(Math.round(L[i] * k * fade * 32767), i * 4); data.writeInt16LE(Math.round(R[i] * k * fade * 32767), i * 4 + 2); }
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}
