// V1 validation adapter for the ep 61 "Away in a Manger" v2 stage (client/src/engine/Manger61.js: Manger61Stage on the Motion Lab
// cast, LabCast). Builds the SAME stage in node that the browser builds (as projects/ep61-away-in-a-manger-v2/check.mjs load61():
// the real v3 rigs, the real set, the baby, the gifts, the animals, the Motion Lab library), poses it with S.pose(t) and reads every
// frame through lab-sampler.mjs (the page runtime uses the same sampler). No browser, no GPU, no server.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { nodeStage } from '../../motion-qa/shim.mjs';
import { sampleLabStage } from './lab-sampler.mjs';

export const id = 'manger61';
export const runtime = 'node';
/** does this adapter pose this film? */
export const matches = (shots) => shots.some((s) => s.setting?.manger61);

/** files whose content defines what is measured (the report is stale when one changes) */
export function sources(ROOT) {
  const eng = path.join(ROOT, 'client/src/engine');
  const own = fs.readdirSync(eng).filter((f) => /^Manger61[A-Za-z]*\.js$/.test(f) || f === 'manger61-data.json').map((f) => path.join(eng, f));
  const shared = ['Roof45Rig.js', 'Hill45Rig.js', 'Manger58Baby.js', 'Manger58Beast.js', 'Kings2Beast.js', 'Kings1Beast.js', 'Manger58Hands.js', 'Nick10Mouth.js', 'Nick11Mouth.js'].map((f) => path.join(eng, f));
  const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(js|json)$/.test(e.name) && !/\.bak/.test(e.name) ? [path.join(d, e.name)] : [])) : []);
  return [...own, ...shared, ...walk(path.join(eng, 'human')), path.join(ROOT, 'tools/motion/library/library.json')].filter((f) => fs.existsSync(f)).sort();
}

export async function open({ ROOT, shots }) {
  const { THREE, loadGlb, engine } = await nodeStage(ROOT);
  const load = async (rel) => loadGlb(path.join(ROOT, `storage/media/${rel}.glb`));
  const M = await import(engine('Manger61.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const readJSON = async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8'));
  const lib = await MotionLib.load({ readJSON });
  const set = (await import(engine('Manger61Set.js'))).buildManger61();
  const t0 = Date.now(); const S = await M.Manger61Stage.create({ load, lib, set }); const createMs = Date.now() - t0;
  const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engine/manger61-data.json'), 'utf8'));
  const library = JSON.parse(fs.readFileSync(path.join(libDir, 'library.json'), 'utf8')); const clipAge = Object.fromEntries((library.clips || []).map((c) => [c.id, c.age || null]));

  // the animals of this stage (species for the thresholds; the kitten lies on a bed 14.5 cm above the floor: Manger61.poseKitten)
  const animals = [{ id: 'biscuit', key: 'dog', species: 'dog' }, { id: 'pepper', key: 'kitten', species: 'cat', floorOffset: 0.145 }, { id: 'cow', key: 'cow', species: 'cow' }, { id: 'lamb', key: 'lamb', species: 'sheep' }];
  // procedural beasts: the foot bone's height above a flat floor in the rest pose (a fresh beast of the same kind, posed at rest)
  const beastRest = {};
  for (const a of animals) { const X = S[a.key]; if (!X?.beast) continue; const fresh = new X.constructor(X.kind); fresh.group.updateMatrixWorld(true); beastRest[a.id] = {}; for (const k of ['FL', 'FR', 'BL', 'BR']) { const F = fresh.beast.legs?.[k]?.F; if (F) beastRest[a.id][k] = F.getWorldPosition(new THREE.Vector3()).y; } }

  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
  const shotAt = (t) => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].start - 1e-6) k = i; return k; };
  const ctx = { cache: {}, cam: null, LOOK: M.LOOK || null, rim: M.RIM || null, animals, beastRest, lay: M.LAY ? { ...M.LAY, who: 'mary' } : null, eyeDegPerW: 15 };
  const ageFromHeight = { mary: 'adult', joseph: 'adult' };
  const people = Object.fromEntries((M.NAMES || Object.keys(S.actors)).map((n) => {
    const A = S.actors[n]; const R = A.restPos; const thigh = R.LeftUpLeg.distanceTo(R.LeftLeg), shin = R.LeftLeg.distanceTo(R.LeftFoot);
    const spec = S.specs?.[n] || {}; const rep = S.lab?.report?.[n] || {};
    return [n, { kind: ageFromHeight[n] || (A.height < 0.95 ? 'toddler' : 'child'), height: A.height, leg: thigh + shin, hipX: Math.abs(R.LeftUpLeg.x - R.Hips.x), ankleY: R.LeftFoot.y, toeY: R.LeftToeBase.y,
      singer: n === 'mary', playRate: spec.rateK ?? 1, gestureRate: spec.gestureK ?? 1,
      walks: (rep.walks || []).map((w) => ({ clip: w.clip?.id || w.clip, clipAge: clipAge[w.clip?.id || w.clip] || null, from: w.from, to: w.to, k: w.k, mps: w.mps })) }];
  }));
  const voiced = (DATA.lines || []).map((l) => [l.start, l.end]);
  return {
    stage: 'Manger61Stage (Motion Lab cast)', createMs,
    meta: { people, animals: Object.fromEntries([...animals.map((a) => [a.id, { species: a.species }]), ['baby', { species: 'baby' }]]), singers: ['mary'], eyeEstimated: true,
      vocal: { rate: 60, env: DATA.env60, lines: voiced, source: 'client/src/engine/manger61-data.json env60 (the vocal envelope the mouth track reads)' },
      yawns: { teo: [[148.2, 150], [230.5, 232.3]] }, declaredTouchKinds: { baby: 'baby', stroke: 'baby', tuck: 'baby', rim: 'manger' } },
    duration: Math.min(M.END || 289, Math.max(...shots.map((s) => s.end))),
    sample(t) {
      const k = shotAt(t); const sh = shots[k];
      try { S.camera(cam, sh.raw || sh, Math.max(0, t - sh.start), sh.end - sh.start); ctx.cam = cam.position.toArray(); } catch { ctx.cam = null; }
      S.pose(t, cam); S.group.updateMatrixWorld(true);
      const f = sampleLabStage(S, THREE, t, ctx); f.shot = k; return f;
    },
    _S: S, _THREE: THREE, _ctx: ctx, // diagnostics only (probe scripts)
    /** object surfaces (local box + point cloud) measured at the first sample */
    geometry() { return ctx.cache.obj || {}; },
  };
}
