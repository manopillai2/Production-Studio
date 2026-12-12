// Reference-image editing for ONE identical face per character: Qwen-Image-Edit-2511 (Apache-2.0, fp8 + 4-step Lightning, local ComfyUI).
// usage: node tools/local-ai/refedit.mjs <jobs.json> <outDir>
//   jobs.json: { "jobs": [{ "name", "prompt", "images": ["ref1.png","scene.png",...up to 3], "seed", "megapixels" }] }
// Image 1 is normally the character reference, the LAST image is the picture to edit (its size is kept, about 1 MP). Starts ComfyUI for the batch and stops it afterwards.
import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORTABLE = path.join(HERE, 'comfy', 'ComfyUI_windows_portable');
const PORT = Number(process.env.COMFY_PORT || 8188), URL_ = `http://127.0.0.1:${PORT}`;
const UNET = 'qwen_image_edit_2511_fp8_lightning4.safetensors', TE = 'qwen_2.5_vl_7b_fp8_scaled.safetensors', VAE = 'qwen_image_vae.safetensors';
const [jobsFile, outDir] = process.argv.slice(2);
if (!jobsFile || !outDir) { console.error('usage: refedit.mjs <jobs.json> <outDir>'); process.exit(2); }
const { jobs } = JSON.parse(fs.readFileSync(jobsFile, 'utf8')); fs.mkdirSync(outDir, { recursive: true });
const [used, total] = execFileSync('nvidia-smi', ['--query-gpu=memory.used,memory.total', '--format=csv,noheader,nounits'], { encoding: 'utf8' }).split(',').map(Number);
if ((total - used) / 1024 < 12 || os.freemem() / 2 ** 30 < 12) { console.error(`not enough free GPU/RAM (GPU free ${((total - used) / 1024).toFixed(1)} GB, RAM free ${(os.freemem() / 2 ** 30).toFixed(1)} GB). Close other GPU work.`); process.exit(3); }
if (await fetch(`${URL_}/system_stats`).then(() => true, () => false)) { console.error(`port ${PORT} is already in use`); process.exit(3); }
let log = '';
const server = spawn(path.join(PORTABLE, 'python_embeded', 'python.exe'), ['-s', path.join('ComfyUI', 'main.py'), '--windows-standalone-build', '--listen', '127.0.0.1', '--port', String(PORT), '--disable-auto-launch', '--disable-api-nodes'], { cwd: PORTABLE, windowsHide: true });
server.stdout.on('data', (d) => { log = (log + d).slice(-6000); }); server.stderr.on('data', (d) => { log = (log + d).slice(-6000); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function upload(file) {
  const fd = new FormData(); fd.append('image', new Blob([fs.readFileSync(file)]), `re-${crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10)}${path.extname(file)}`); fd.append('overwrite', 'true');
  const r = await fetch(`${URL_}/upload/image`, { method: 'POST', body: fd }); if (!r.ok) throw new Error('upload failed ' + r.status); return (await r.json()).name;
}
const graph = (job, names) => {
  const g = {
    1: { class_type: 'UNETLoader', inputs: { unet_name: UNET, weight_dtype: 'default' } },
    2: { class_type: 'CLIPLoader', inputs: { clip_name: TE, type: 'qwen_image', device: 'default' } },
    3: { class_type: 'VAELoader', inputs: { vae_name: VAE } },
  };
  const ids = names.map((n, i) => { g[10 + i] = { class_type: 'LoadImage', inputs: { image: n } }; g[20 + i] = { class_type: 'ImageScaleToTotalPixels', inputs: { image: [String(10 + i), 0], upscale_method: 'lanczos', megapixels: job.megapixels || 1.0, resolution_steps: 8 } }; return String(20 + i); });
  const enc = { clip: ['2', 0], prompt: job.prompt, vae: ['3', 0] }; ids.forEach((id, i) => { enc['image' + (i + 1)] = [id, 0]; });
  g[30] = { class_type: 'TextEncodeQwenImageEditPlus', inputs: enc };
  g[31] = { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['30', 0] } };
  g[32] = { class_type: 'ModelSamplingAuraFlow', inputs: { model: ['1', 0], shift: 3.0 } };
  g[33] = { class_type: 'CFGNorm', inputs: { model: ['32', 0], strength: 1.0 } };
  g[34] = { class_type: 'VAEEncode', inputs: { pixels: [ids.at(-1), 0], vae: ['3', 0] } };
  g[35] = { class_type: 'KSampler', inputs: { model: ['33', 0], positive: ['30', 0], negative: ['31', 0], latent_image: ['34', 0], seed: job.seed, steps: job.steps || 4, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 } };
  g[36] = { class_type: 'VAEDecode', inputs: { samples: ['35', 0], vae: ['3', 0] } };
  g[37] = { class_type: 'SaveImage', inputs: { images: ['36', 0], filename_prefix: 'bm-ref-' + job.name } };
  return g;
};
let failed = 0;
try {
  const t0 = Date.now(); let up = false;
  while (!up && Date.now() - t0 < 180000 && server.exitCode === null) { await sleep(1000); up = await fetch(`${URL_}/system_stats`).then((r) => r.ok, () => false); }
  if (!up) throw new Error(`ComfyUI did not start:\n${log}`);
  for (const job of jobs) {
    const started = Date.now(); const seed = job.seed ?? crypto.randomInt(2 ** 31);
    const names = []; for (const f of job.images) names.push(await upload(f));
    const res = await fetch(`${URL_}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: graph({ ...job, seed }, names) }) });
    const q = await res.json(); if (!res.ok) throw new Error(`rejected: ${JSON.stringify(q).slice(0, 900)}`);
    let entry; while (!entry && Date.now() - started < 900000 && server.exitCode === null) { await sleep(1500); entry = (await (await fetch(`${URL_}/history/${q.prompt_id}`)).json())[q.prompt_id]; }
    const image = entry?.outputs?.['37']?.images?.[0];
    if (!image) { failed++; console.log(`FAILED ${job.name}: ${JSON.stringify(entry?.status || log.slice(-800)).slice(0, 800)}`); continue; }
    const png = Buffer.from(await (await fetch(`${URL_}/view?filename=${encodeURIComponent(image.filename)}&subfolder=${encodeURIComponent(image.subfolder)}&type=${image.type}`)).arrayBuffer());
    let v = 1; while (fs.existsSync(path.join(outDir, `${job.name}-v${v}.png`))) v++;
    const file = path.join(outDir, `${job.name}-v${v}.png`); fs.writeFileSync(file, png);
    fs.writeFileSync(file.replace(/png$/, 'json'), JSON.stringify({ ...job, seed, model: 'Qwen-Image-Edit-2511 fp8 + Lightning 4-step (Apache-2.0)', made: new Date().toISOString(), seconds: +((Date.now() - started) / 1000).toFixed(1) }, null, 1));
    console.log(`${file}  ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
} catch (e) { failed++; console.error(e.message); } finally { server.kill(); }
process.exit(failed ? 1 : 0);
