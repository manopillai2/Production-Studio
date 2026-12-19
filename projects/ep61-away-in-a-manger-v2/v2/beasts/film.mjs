// v2b-beasts: per-frame over the film (every --dt s): new cow / lamb hoof soles vs their support (cm), head yaw / pitch (deg), breath morph, bounds
import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const { load61 } = await import(pathToFileURL(path.resolve(HERE, '../../check.mjs')).href);
const dt = +(process.argv[process.argv.indexOf('--dt') + 1] || 0.5); const t0 = Date.now();
const { S, THREE } = await load61({}); console.log('load s', ((Date.now() - t0) / 1000).toFixed(1), 'v61', !!S.cow.v61, !!S.lamb.v61);
const R = { cow: { hoof: [], stance: [], yaw: [], pitch: [], br: [], h: [] }, lamb: { hoof: [], stance: [], yaw: [], pitch: [], br: [], h: [] } };
for (let t = 0; t < 289; t += dt) { S.pose(t);
  for (const k of ['cow', 'lamb']) { const b = S[k]; if (!b.v61) continue; const r = b.hoofReport(); const st = b.petState.stance;
    for (const [leg, v] of Object.entries(r)) { if (st[leg]) R[k].stance.push([v, t, leg]); else R[k].hoof.push([v, t, leg]); }
    R[k].yaw.push(b.stats.yaw * 57.3); R[k].pitch.push(b.stats.pitch * 57.3);
    const m = b.morphs.find((x) => 'breathe' in x.morphTargetDictionary); R[k].br.push(m.morphTargetInfluences[m.morphTargetDictionary.breathe]);
    const bx = new THREE.Box3().setFromObject(b.group); R[k].h.push(bx.max.y - bx.min.y); } }
const ext = (a) => a.length ? [Math.min(...a), Math.max(...a)].map((x) => +x.toFixed(2)) : null;
for (const k of ['cow', 'lamb']) { const r = R[k]; const sv = r.stance.map((x) => x[0]); const worst = r.stance.reduce((a, b) => (Math.abs(b[0]) > Math.abs(a[0]) ? b : a), [0]);
  console.log(k, 'stance hoof cm', ext(sv), 'worst', worst, 'n', sv.length, '| lifted/lying hoof cm', ext(r.hoof.map((x) => x[0])), '| yaw deg', ext(r.yaw), 'pitch deg', ext(r.pitch), '| breathe morph', ext(r.br), '| box h', ext(r.h), '| flank width p-p mm (morph range x per-side amp x2)', ((Math.max(...r.br) - Math.min(...r.br)) * (k === 'cow' ? 0.035 * 0.843 : 0.012 * 0.969) * 2000).toFixed(1)); }
