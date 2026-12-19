// V1 validation PAGE RUNTIME: for films whose stage cannot be built in node. The same mechanism as the clipping gate
// (tools/checks/clipping/browser.mjs openEngine: headless Chrome on the studio server's export page, read-only): the stage is posed
// with the engine's own renderAt(t) (drawing switched off, as clipping/page.js does) and each frame is read by lab-sampler.mjs,
// injected as source text. Needs a running studio server (STUDIO_URL); this module never starts one.
// Duck-typed: works for Lab-based stages (window.__sceneEngine.glow with actors / lab / used / faces / lookOf); other stages give
// people without stance or face data, and the checks then report what they could not measure.
import { openEngine } from '../../clipping/browser.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sampleLabStage } from './lab-sampler.mjs';

// A film may declare its singers and its vocal envelope for the page runtime in projects/<ep folder>/v1-validation.json:
//   { "singers": ["teo"], "vocal": { "file": "client/src/engine/<data>.json", "envKey": "env", "rate": 60, "linesKey": "lines" }, "yawns": { "teo": [[198.1, 199.3]] } }
// Without it the page runtime knows no singer, so every open mouth is flagged 'mouthing' (ep 64 lesson).
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
function declared(ep) {
  try { const dir = fs.readdirSync(path.join(ROOT, 'projects')).find((d) => d.startsWith(`ep${ep}-`)); if (!dir) return null;
    const f = path.join(ROOT, 'projects', dir, 'v1-validation.json'); if (!fs.existsSync(f)) return null; const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    let vocal = null; if (j.vocal?.file) { const D = JSON.parse(fs.readFileSync(path.join(ROOT, j.vocal.file), 'utf8')); vocal = { rate: j.vocal.rate || 60, env: D[j.vocal.envKey || 'env'], lines: (D[j.vocal.linesKey || 'lines'] || []).map((l) => [l.start, l.end]), source: j.vocal.file + ' (the vocal envelope the mouth track reads)' }; }
    return { singers: j.singers || [], vocal, yawns: j.yawns || undefined };
  } catch { return null; }
}

export const id = 'page';
export const runtime = 'page';
export const matches = () => false; // never picked automatically before a node adapter; the runner falls back to it (or --runtime page)
export const sources = () => [];

export async function open({ ep, shots }) {
  const P = await openEngine(ep);
  const setup = `(() => { const E = window.__sceneEngine; const S = E.glow; const THREE = window.__THREE;
    const sample = ${sampleLabStage.toString()};
    const discover = () => { const out = []; for (const [key, v] of Object.entries(S || {})) { if (!v || typeof v !== 'object') continue;
      if (v.b && v.holder && (v.b.FrontPawL || v.b.RearPawL)) out.push({ id: v.name || key, key, species: /kit|cat/i.test(key + (v.name || '')) ? 'cat' : 'dog' });
      else if (v.beast && v.group) out.push({ id: key, key, species: v.kind === 'lamb' || v.kind === 'sheep' ? 'sheep' : v.kind === 'cow' ? 'cow' : v.kind }); } return out; };
    const animals = discover(); const beastRest = {};
    for (const a of animals) { const X = S[a.key]; if (!X.beast) continue; try { const f = new X.constructor(X.kind); f.group.updateMatrixWorld(true); beastRest[a.id] = {}; for (const k of ['FL', 'FR', 'BL', 'BR']) { const F = f.beast.legs?.[k]?.F; if (F) beastRest[a.id][k] = F.getWorldPosition(new THREE.Vector3()).y; } } catch {} }
    const ctx = { cache: {}, cam: null, LOOK: null, rim: null, animals, beastRest, lay: S.LAY ? { ...S.LAY, who: 'mary' } : null, eyeDegPerW: 15 };
    const noDraw = (fn) => { const r = E.renderer, keep = r.render; r.render = () => {}; try { return fn(); } finally { r.render = keep; } };
    window.__v1val = { frames(times) { return noDraw(() => JSON.stringify(times.map((t) => { const k = E.renderAt(t); E.scene.updateMatrixWorld(true); ctx.cam = E.camera ? E.camera.position.toArray() : null; const f = sample(S, THREE, t, ctx); f.shot = k; return f; }))); },
      meta() { const people = {}; for (const [n, A] of Object.entries(S.actors || {})) { const R = A.restPos || {}; const leg = R.LeftUpLeg && R.LeftLeg && R.LeftFoot ? R.LeftUpLeg.distanceTo(R.LeftLeg) + R.LeftLeg.distanceTo(R.LeftFoot) : null;
          people[n] = { height: A.height || null, leg, hipX: R.LeftUpLeg ? Math.abs(R.LeftUpLeg.x - (R.Hips ? R.Hips.x : 0)) : null, ankleY: R.LeftFoot ? R.LeftFoot.y : null, toeY: R.LeftToeBase ? R.LeftToeBase.y : null, playRate: S.specs?.[n]?.rateK ?? null, walks: (S.lab?.report?.[n]?.walks || []).map((w) => ({ clip: w.clip, from: w.from, to: w.to, k: w.k })) }; }
        return JSON.stringify({ people, animals: Object.fromEntries([...animals.map((a) => [a.id, { species: a.species }]), ...(S.baby ? [['baby', { species: 'baby' }]] : [])]) }); },
      geometry() { return JSON.stringify(ctx.cache.obj || {}); } };
    return 1; })()`;
  await P.ev(setup);
  const meta = JSON.parse(await P.ev('window.__v1val.meta()'));
  return {
    stage: 'page runtime (window.__sceneEngine.glow)', meta: { ...meta, singers: [], vocal: null, ...(declared(ep) || {}) },
    duration: Math.max(...shots.map((s) => s.end)),
    async sampleMany(times) { return JSON.parse(await P.ev(`window.__v1val.frames(${JSON.stringify(times)})`)); },
    async geometry() { return JSON.parse(await P.ev('window.__v1val.geometry()')); },
    close: () => P.close(),
  };
}
