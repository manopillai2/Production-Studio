// builds frame.gen.js: the framing probe with the shot table inlined (from ../../shots.json), optional shot numbers to check
import fs from 'node:fs';
const shots = JSON.parse(fs.readFileSync(new URL('../../shots.json', import.meta.url))).map((s) => ({ t0: s.start_override, t1: s.end_override, toy: s.camera.toy }));
const only = process.argv.slice(2).map(Number);
const body = fs.readFileSync(new URL('./frame.js', import.meta.url), 'utf8');
fs.writeFileSync(new URL('./frame.gen.js', import.meta.url), `const SHOTS = ${JSON.stringify(shots)}; const ONLY = ${JSON.stringify(only)};\n${body}`);
