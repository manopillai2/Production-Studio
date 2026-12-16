// probe: evaluate an expression file in the live stage (:5197).  node probe.mjs <file.js>
import fs from 'node:fs'; import { openStage } from '../../v2/checks/page.mjs';
const P = await openStage();
const code = fs.readFileSync(process.argv[2], 'utf8');
const r = await P.ev(`(async () => { const E = window.__sceneEngine; const S = E.glow; ${code} })()`);
console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 0));
const L = P.logs.filter((l) => !/routes2|too fast|->/.test(l)); if (L.length) console.log("LOGS", L.slice(0, 12).join("\n"));
P.close(); process.exit(0);
