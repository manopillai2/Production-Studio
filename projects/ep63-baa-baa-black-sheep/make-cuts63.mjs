// Rewrites client/src/engine/sheep63-cuts.json (cut time + first camera position of each shot after the first) from the shots stored in
// episode 63. The gaze layer (Sheep63Face.js) looks at the NEXT lens 0.4 s before every cut. Re-run after any change of the shots.
// usage: node projects/ep63-baa-baa-black-sheep/make-cuts63.mjs [http://localhost:5198]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = process.argv[2] || 'http://localhost:5198';
const scene = await (await fetch(`${base}/api/episodes/63/scene`)).json();
const shots = [...scene.shots].sort((a, b) => a.start_override - b.start_override);
const out = shots.slice(1).map((s) => [s.start_override, s.camera?.toy?.from]).filter(([, f]) => Array.isArray(f));
const file = path.join(ROOT, 'client/src/engine/sheep63-cuts.json'); fs.writeFileSync(file, JSON.stringify(out));
console.log(`${out.length} cuts written to ${file}`);
