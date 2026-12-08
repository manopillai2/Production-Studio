// Automated asset gate for GLB files: Khronos glTF Validator (format) + studio rules (rig, face, materials, size).
// usage: node tools/studio/validate-assets.mjs <file-or-folder>... [--character] [--json out.json] [--max-tris 80000]
// FAIL = automatically verified defect. FLAG = needs a person to look. It cannot judge whether a model looks good.
// --character also requires a skeleton with skin weights and reports missing face shapes.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const validator = createRequire(import.meta.url)('gltf-validator');

export async function validateGlb(file, { character = false, maxTris = 80000 } = {}) {
  const bytes = fs.readFileSync(file);
  const fail = [];
  const flag = [];
  const report = await validator.validateBytes(new Uint8Array(bytes), { maxIssues: 200 });
  const errors = report.issues.messages.filter((m) => m.severity === 0);
  if (report.issues.numErrors) fail.push(`${report.issues.numErrors} glTF errors (${[...new Set(errors.map((m) => m.code))].slice(0, 4).join(', ')})`);
  if (report.issues.numWarnings) flag.push(`${report.issues.numWarnings} glTF warnings`);
  if (bytes.readUInt32LE(0) !== 0x46546c67) return { file, fail: [...fail, 'not a GLB file'], flag, info: {} };

  const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
  const prims = (gltf.meshes || []).flatMap((m) => m.primitives);
  const count = (i) => gltf.accessors?.[i]?.count || 0;
  const tris = prims.reduce((n, p) => n + ((p.mode ?? 4) === 4 ? count(p.indices ?? p.attributes.POSITION) / 3 : 0), 0);
  const joints = Math.max(0, ...(gltf.skins || []).map((s) => s.joints.length));
  const morphs = [...new Set((gltf.meshes || []).flatMap((m) => m.extras?.targetNames || (m.primitives[0]?.targets || []).map((_, i) => `target${i}`)))];
  const jointNames = (gltf.skins || []).flatMap((s) => s.joints.map((j) => gltf.nodes[j].name || ''));

  if (!prims.length) {
    if (!gltf.animations?.length) fail.push('no geometry and no animation');
  } else {
    if (tris > maxTris) flag.push(`${Math.round(tris)} triangles (budget ${maxTris})`);
    if (prims.some((p) => p.attributes.NORMAL === undefined)) flag.push('mesh without normals');
    if (!gltf.materials?.length) flag.push('no materials');
    // An unset metallicFactor means 1 (full metal): the cause of the "ghostly" local characters on 7 Dec 2026.
    const metal = (gltf.materials || []).filter((m) => {
      const pbr = m.pbrMetallicRoughness || {};
      return (pbr.metallicFactor ?? 1) > 0.5 && !pbr.metallicRoughnessTexture;
    });
    if (metal.length) flag.push(`${metal.length} material(s) fully metallic`);
    const untextured = prims.some((p) => gltf.materials?.[p.material]?.pbrMetallicRoughness?.baseColorTexture && p.attributes.TEXCOORD_0 === undefined);
    if (untextured) fail.push('textured material on a mesh without UVs');
  }

  if (character && prims.length) {
    if (!joints) fail.push('no skeleton');
    else if (prims.every((p) => p.attributes.JOINTS_0 === undefined || p.attributes.WEIGHTS_0 === undefined)) fail.push('no skin weights');
    if (joints && !jointNames.some((n) => /thumb|index|finger/i.test(n))) flag.push('no finger bones');
    if (!morphs.length) flag.push('no face shape keys (no blink, expression or viseme morphs)');
  }

  return {
    file, fail, flag,
    info: { mb: +(bytes.length / 1e6).toFixed(2), tris: Math.round(tris), joints, morphs: morphs.length, textures: gltf.images?.length || 0, animations: gltf.animations?.length || 0 },
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1').replaceAll('%20', ' '));
if (isMain) {
  const args = process.argv.slice(2);
  const take = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const json = take('--json');
  const maxTris = Number(take('--max-tris') || 80000);
  const character = args.includes('--character');
  const walk = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => walk(path.join(p, f))) : p.endsWith('.glb') ? [p] : []);
  const files = args.filter((a) => !a.startsWith('--')).flatMap(walk);
  if (!files.length) { console.error('usage: validate-assets.mjs <file-or-folder>... [--character]'); process.exit(2); }
  const results = [];
  for (const file of files) {
    // walk/run clip files carry the whole mesh too, so the same rules apply to them
    const r = await validateGlb(file, { character, maxTris });
    results.push(r);
    console.log(`${r.fail.length ? 'FAIL' : r.flag.length ? 'FLAG' : 'PASS'}  ${path.relative(process.cwd(), file)}  ${JSON.stringify(r.info)}`);
    for (const m of r.fail) console.log(`        fail: ${m}`);
    for (const m of r.flag) console.log(`        flag: ${m}`);
  }
  const failed = results.filter((r) => r.fail.length).length;
  console.log(`\n${results.length} files: ${failed} fail, ${results.filter((r) => !r.fail.length && r.flag.length).length} flagged, ${results.filter((r) => !r.fail.length && !r.flag.length).length} pass`);
  if (json) fs.writeFileSync(json, JSON.stringify(results, null, 1));
  process.exit(failed ? 1 : 0);
}
