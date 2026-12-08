// Local reference images: FLUX.1 schnell on ComfyUI (installed by install-image-ai.sh). No paid or online service.
// usage: node tools/local-ai/imagegen.mjs <jobs.json> <outDir>
//   jobs.json: { "style": "...optional, appended to every prompt...", "jobs": [{ "name", "prompt", "seed", "width", "height" }] }
// Starts ComfyUI only for this batch and stops it afterwards, so the model never stays in GPU memory.
// Each image gets a sidecar .json (prompt, seed, model, licence, time). Nothing is approved automatically.
import { spawn, execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORTABLE = path.join(HERE, 'comfy', 'ComfyUI_windows_portable');
const MODEL = 'flux1-schnell-fp8.safetensors';
const PORT = Number(process.env.COMFY_PORT || 8188);
const URL_ = `http://127.0.0.1:${PORT}`;
const NEED_RAM_GB = 14;
const NEED_VRAM_GB = 11;

const [jobsFile, outDir] = process.argv.slice(2);
if (!jobsFile || !outDir) { console.error('usage: imagegen.mjs <jobs.json> <outDir>'); process.exit(2); }
const { style = '', jobs } = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

const gpu = () => {
  const [used, total] = execFileSync('nvidia-smi', ['--query-gpu=memory.used,memory.total', '--format=csv,noheader,nounits'], { encoding: 'utf8' }).split(',').map(Number);
  return { used: used / 1024, free: (total - used) / 1024 };
};
const ram = () => os.freemem() / 2 ** 30;
const before = { ram: ram(), ...gpu() };
if (before.ram < NEED_RAM_GB || before.free < NEED_VRAM_GB) {
  console.error(`not enough room: free RAM ${before.ram.toFixed(1)} GB (need ${NEED_RAM_GB}), free GPU ${before.free.toFixed(1)} GB (need ${NEED_VRAM_GB}). Close other GPU work and retry.`);
  process.exit(3);
}
if (await fetch(`${URL_}/system_stats`).then(() => true, () => false)) { console.error(`port ${PORT} is already in use`); process.exit(3); }

let log = '';
const server = spawn(path.join(PORTABLE, 'python_embeded', 'python.exe'),
  ['-s', path.join('ComfyUI', 'main.py'), '--windows-standalone-build', '--listen', '127.0.0.1', '--port', String(PORT), '--disable-auto-launch', '--disable-api-nodes'],
  { cwd: PORTABLE, windowsHide: true });
server.stdout.on('data', (d) => { log = (log + d).slice(-6000); });
server.stderr.on('data', (d) => { log = (log + d).slice(-6000); });

let peakVram = 0; let minRam = ram();
const monitor = setInterval(() => { try { peakVram = Math.max(peakVram, gpu().used); } catch { /* keep going */ } minRam = Math.min(minRam, ram()); }, 1000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const graph = ({ prompt, seed, width = 1024, height = 1024 }, prefix) => ({
  1: { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: MODEL } },
  2: { class_type: 'CLIPTextEncode', inputs: { text: prompt, clip: ['1', 1] } },
  3: { class_type: 'CLIPTextEncode', inputs: { text: '', clip: ['1', 1] } },
  4: { class_type: 'EmptySD3LatentImage', inputs: { width, height, batch_size: 1 } },
  5: { class_type: 'KSampler', inputs: { model: ['1', 0], positive: ['2', 0], negative: ['3', 0], latent_image: ['4', 0], seed, steps: 4, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 } },
  6: { class_type: 'VAEDecode', inputs: { samples: ['5', 0], vae: ['1', 2] } },
  7: { class_type: 'SaveImage', inputs: { images: ['6', 0], filename_prefix: prefix } },
});

let failed = 0;
try {
  const t0 = Date.now();
  let up = false;
  while (!up && Date.now() - t0 < 180000 && server.exitCode === null) { await sleep(1000); up = await fetch(`${URL_}/system_stats`).then((r) => r.ok, () => false); }
  if (!up) throw new Error(`ComfyUI did not start:\n${log}`);
  console.log(`ComfyUI up in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const job of jobs) {
    const started = Date.now();
    const full = { ...job, prompt: [job.prompt, style].filter(Boolean).join(', '), seed: job.seed ?? crypto.randomInt(2 ** 31) };
    const res = await fetch(`${URL_}/prompt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: graph(full, `bm-${job.name}`) }) });
    const queued = await res.json();
    if (!res.ok) throw new Error(`rejected: ${JSON.stringify(queued).slice(0, 600)}`);
    let entry;
    while (!entry && Date.now() - started < 600000 && server.exitCode === null) { await sleep(1000); entry = (await (await fetch(`${URL_}/history/${queued.prompt_id}`)).json())[queued.prompt_id]; }
    const image = entry?.outputs?.['7']?.images?.[0];
    if (!image) { failed++; console.log(`FAILED ${job.name}: ${JSON.stringify(entry?.status || log.slice(-600)).slice(0, 600)}`); continue; }
    const png = Buffer.from(await (await fetch(`${URL_}/view?filename=${encodeURIComponent(image.filename)}&subfolder=${encodeURIComponent(image.subfolder)}&type=${image.type}`)).arrayBuffer());
    // never overwrite an earlier version
    let v = 1; while (fs.existsSync(path.join(outDir, `${job.name}-v${v}.png`))) v++;
    const file = path.join(outDir, `${job.name}-v${v}.png`);
    fs.writeFileSync(file, png);
    const seconds = +((Date.now() - started) / 1000).toFixed(1);
    fs.writeFileSync(file.replace(/png$/, 'json'), JSON.stringify({ ...full, steps: 4, model: MODEL, licence: 'FLUX.1 schnell, Apache-2.0', made: new Date().toISOString(), seconds, sha256: crypto.createHash('sha256').update(png).digest('hex'), approval: 'not approved' }, null, 1));
    console.log(`${file}  ${seconds} s  seed ${full.seed}`);
  }
} catch (error) {
  failed++;
  console.error(error.message);
} finally {
  clearInterval(monitor);
  server.kill();
}
const stats = { images: jobs.length - failed, failed, peakGpuUsedGB: +peakVram.toFixed(1), gpuUsedBeforeGB: +before.used.toFixed(1), peakRamUsedByRunGB: +(before.ram - minRam).toFixed(1) };
console.log(JSON.stringify(stats));
fs.appendFileSync(path.join(outDir, 'benchmarks.jsonl'), JSON.stringify({ at: new Date().toISOString(), ...stats }) + '\n');
process.exit(failed ? 1 : 0);
