import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const ME = process.env.LOCALAPPDATA + '/BunnyMeadow/compilation-batch-2026-12-20-v1/priority-03.json';
const st = () => { try { return JSON.parse(fs.readFileSync(ME, 'utf8')).status; } catch { return '?'; } };
while (st() !== 'RUNNING') await new Promise((r) => setTimeout(r, 60000));
fs.appendFileSync('run.log', new Date().toISOString() + ' lock held, starting build\n');
const r = spawnSync(process.execPath, ['build.mjs'], { stdio: ['ignore', fs.openSync('build.out.log', 'a'), fs.openSync('build.err.log', 'a')] });
fs.appendFileSync('run.log', new Date().toISOString() + ' build exit ' + r.status + '\n');
