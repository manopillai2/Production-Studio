// Ep 44 cast specs (DIRECTION-PLAN.md "Cast"), and build them with Blender into storage/media/localai/jingle/.
//   node projects/ep44-jingle-bells/chars/make-specs.mjs [name ...]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../../storage/media/localai/jingle');
const BLENDER = process.env.BLENDER_PATH || 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe';
const specs = {
  jingle: { height: 1.55, headRatio: 0.31, hipRatio: 0.33, hair: 'tidy', sleeves: 'long', eyeSize: 0.92, build: 1.04, accessories: ['bobblehat', 'glasses', 'yoke'],
    colors: { skin: '#f4bd96', noseSkin: '#eda486', hair: '#7a5236', brow: '#5c3a24', eyes: '#4f2f1c', top: '#2f6f73', bottom: '#2e3a55', shoes: '#6b4a35', accent: '#f3ead8', lips: '#b4534f', cheek: '#f08e86', hat: '#c8323c', hatband: '#f3ead8', trim: '#f3ead8', glasses: '#6b4a35', mittens: '#c8323c' } },
  pip: { height: 0.93, headRatio: 0.42, hair: 'pigtails', outfit: 'dress', sleeves: 'long', eyeSize: 1.06, accessories: ['earmuffs', 'coattrim'],
    colors: { skin: '#ffd0ae', noseSkin: '#f9b795', hair: '#5a321e', brow: '#4a2a18', eyes: '#5a3420', top: '#e8718f', bottom: '#e8718f', legs: '#f3ead8', shoes: '#7b4fa8', accent: '#ffd23f', lips: '#c4545c', muffs: '#fff3e0', trim: '#fff3e0', mittens: '#fff3e0' } },
  bo: { height: 1.08, headRatio: 0.38, hipRatio: 0.27, hair: 'curly', sleeves: 'long', legs: 'long', accessories: ['cap', 'scarf'],
    colors: { skin: '#9a6242', noseSkin: '#8e5738', hair: '#1a100a', brow: '#1a100a', eyes: '#2b180c', top: '#ef8a3a', bottom: '#2f8f6b', shoes: '#f5f1e8', accent: '#c8323c', lips: '#8a3d3c', cheek: '#c96e5c', scarf: '#2f5fc0', mittens: '#2f5fc0' } },
  bright: { height: 1.10, headRatio: 0.38, hipRatio: 0.27, hair: 'ponytail', sleeves: 'long', legs: 'long', accessories: ['glasses', 'bow', 'coattrim', 'scarf'],
    colors: { skin: '#d39a70', noseSkin: '#c68b62', hair: '#2a1a10', brow: '#241610', eyes: '#3a2112', top: '#f6c945', bottom: '#3e6fb5', shoes: '#d8403a', accent: '#ff5fa2', lips: '#a84c4a', cheek: '#e8806e', trim: '#fff6e0', scarf: '#b9a4ee', button: '#3e6fb5', mittens: '#b9a4ee' } },
  bobtail: { animal: 'pony', body: 'quad', height: 1.1, headRatio: 0.37, headWide: 0.94, legRatio: 0.29, build: 1.08, tailLength: 0.45, eyeSize: 1.05,
    colors: { skin: '#a8683a', muzzle: '#e8cdb0', ears: '#a8683a', earInner: '#e9b08c', shoes: '#3a2618', hair: '#2b1a12', eyes: '#2e1a0e', brow: '#5a3320', nose: '#5a3524', cheek: '#d98068' } },
};
fs.mkdirSync(path.join(here, 'specs'), { recursive: true });
fs.mkdirSync(out, { recursive: true });
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(specs);
for (const name of names) {
  const file = path.join(here, 'specs', `${name}.json`);
  fs.writeFileSync(file, JSON.stringify({ name, label: name, ...specs[name] }, null, 1));
  const r = spawnSync(BLENDER, ['--background', '--python-exit-code', '1', '--python', path.join(here, 'build_jingle.py'), '--', file, out], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const line = r.stdout.split('\n').find((l) => l.startsWith('BUILT'));
  if (r.status !== 0 || !line) console.log('FAIL', name, (r.stdout + r.stderr).slice(-2000)); else console.log(line.trim());
  for (const ext of ['.blend', '.blend1']) fs.rmSync(path.join(out, name + ext), { force: true });
}
