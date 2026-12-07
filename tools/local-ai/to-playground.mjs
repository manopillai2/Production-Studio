// Puts rigged characters into the app's Playground (My World -> Playground): copies rig/walk/run files from rig/out
// into storage/media/localai/playground/ and writes the list the page reads. Nothing is added to My World or approved.
// usage: node tools/local-ai/to-playground.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'rig', 'out');
const store = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(here, '..', '..', 'storage');
const dest = path.join(store, 'media', 'localai', 'playground');

// speed (m/s) matches each clip's stride (leg length and swing in rig/skeletons.py), so the feet don't skate.
// face: where the painted features are, in the mesh's rest coordinates in metres (measure with viewer/faceprobe.html).
// eyes are [x, y, half width, half height]; brows are [outer, middle, inner] points. "only" limits the expressions offered.
const CHARACTERS = [
  { id: 'boy', name: 'Boy', prefix: 'toonboy', speed: { walk: 0.46, run: 1.0 }, shadow: 0.2, start: [-0.35, 0, 0],
    face: { zMin: 0.02, eyeL: [-0.070, 0.857, 0.034, 0.036], eyeR: [0.079, 0.857, 0.035, 0.035], pupil: 0.022,
      browL: [[-0.105, 0.912], [-0.078, 0.931], [-0.049, 0.933]], browR: [[0.117, 0.910], [0.087, 0.931], [0.055, 0.939]],
      mouth: { at: [0.002, 0.766], w: 0.047 }, skin: '#f7bd93', lid: '#eeae86', line: '#4a1418' } },
  { id: 'dog', name: 'Dog', prefix: 'toondog', speed: { walk: 0.33, run: 0.85 }, shadow: 0.22, start: [0.45, 0, 0.15],
    face: { zMin: 0.15, eyeL: [-0.001, 0.457, 0.022, 0.024], eyeR: [0.060, 0.454, 0.017, 0.023], pupil: 0.013,
      lid: '#a9601d', lidR: '#a9601d', line: '#2a160c', only: ['neutral', 'happy', 'laugh', 'sad', 'angry', 'sleepy', 'closed', 'wink', 'lookLeft', 'lookRight', 'lookUp', 'lookDown'] } },
];

fs.mkdirSync(dest, { recursive: true });
const characters = CHARACTERS.map(({ prefix, ...c }) => {
  for (const k of ['rig', 'walk', 'run']) {
    fs.copyFileSync(path.join(out, `${prefix}-${k}.glb`), path.join(dest, `${prefix}-${k}.glb`));
    c[k] = `${prefix}-${k}.glb`;
  }
  return c;
});
fs.writeFileSync(path.join(dest, 'playground.json'), JSON.stringify({ characters }, null, 2));
console.log('Playground characters:', characters.map((c) => c.name).join(', '), '->', dest);
