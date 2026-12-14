// Queue for the approved vertical 4K render of the five ep 39 Shorts: one at a time, only when there is memory and no other Shorts
// render is running, with its own studio server on :5199 (storage-ep39). usage: SHORTS_APPROVED_WORDS="..." FRAMES_DIR=<temp> node run-ep39-4k.mjs [ids]
import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
import { execFileSync, spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
if (!process.env.SHORTS_APPROVED_WORDS || !process.env.FRAMES_DIR) throw new Error('need SHORTS_APPROVED_WORDS and FRAMES_DIR');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const log = (...a) => console.log(new Date().toTimeString().slice(0, 8), ...a);
const others = () => Number(execFileSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match 'shorts-vertical|export-segments' }).Count"]).toString().trim());
const THUMB = { 1: 150, 2: 30, 3: 380, 4: 300, 5: 180 }; const TDIR = path.join(ROOT, 'projects/shorts-bunny-meadow/work-ep39/thumb-raw'); fs.mkdirSync(TDIR, { recursive: true });
const server = spawn(process.execPath, ['src/index.js'], { cwd: path.join(ROOT, 'server'), env: { ...process.env, STORAGE_DIR: path.join(ROOT, 'storage-ep39'), PORT: '5199' }, stdio: 'ignore' });
try {
  await sleep(6000);
  for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['1', '2', '3', '4', '5']) {
    for (let n = 0; ; n++) { const free = os.freemem() / 2 ** 30; const busy = others(); if (free >= 5.5 && !busy) break; if (n % 10 === 0) log(`waiting: ${free.toFixed(1)} GB free, ${busy} other render(s)`); if (n > 360) throw new Error('gave up waiting after 3 hours'); await sleep(30000); }
    log('render Short', id);
    execFileSync(process.execPath, [path.join(ROOT, 'projects/shorts-bunny-meadow/build-ep39.mjs'), id], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, FINAL: '1', UHD: '1', STUDIO_URL: 'http://localhost:5199' } });
    fs.copyFileSync(path.join(process.env.FRAMES_DIR, `short-${id}`, `f${String(THUMB[id]).padStart(6, '0')}.jpg`), path.join(TDIR, `short-${id}.jpg`));
    fs.rmSync(path.join(process.env.FRAMES_DIR, `short-${id}`), { recursive: true, force: true });
    log('done Short', id);
  }
} finally { server.kill(); }
