// One-time patch: every browser tool uses the GPU by default (this PC: RTX 5060 Ti). The old default was software GL (swiftshader)
// unless GPU=1, written for the old laptop. GPU=0 still forces software rendering. Flags live in tools/browser-path.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const V1 = "...(process.env.GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])";
const V2 = "...(process.env.GPU ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])";
const V3 = "'--use-angle=swiftshader', '--enable-unsafe-swiftshader',";
let n = 0;
for (const f of ['tools/checks/clearance.mjs', 'tools/checks/motion.mjs', 'tools/checks/quality.mjs', 'tools/preview/evalpreview.mjs', 'tools/preview/flow.mjs', 'tools/preview/pages.mjs', 'tools/preview/peek.mjs', 'tools/preview/shots.mjs', 'tools/render/export.mjs']) {
  const p = path.join(root, f); let s = fs.readFileSync(p, 'utf8'); const before = s;
  s = s.split(V1).join('...GL_ARGS').split(V2).join('...GL_ARGS').split(V3).join('...GL_ARGS,');
  if (s === before) { console.log('UNCHANGED', f); continue; }
  if (!/import \{ CHROME \} from '\.\.\/browser-path\.mjs';/.test(s)) throw new Error('import not found in ' + f);
  s = s.replace("import { CHROME } from '../browser-path.mjs';", "import { CHROME, GL_ARGS } from '../browser-path.mjs';");
  fs.writeFileSync(p, s); n++; console.log('patched', f);
}
console.log(n, 'files');
