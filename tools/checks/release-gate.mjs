// Release gate: a finished video may only be called complete when every item here passes (user rule, 1 Dec 2026).
// usage: node tools/checks/release-gate.mjs <episodeId> <final.mp4> <projectDir>
// Checks: 4K/30 fps; the approved intro and end card are really in the file (picture match); channel look; a singer map,
// a direction plan and a creative self-review exist for the project; the channel name is written correctly; the clipping gate
// passes for the current build and direction (docs/standards/CLIPPING-GATE.md).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gate as learningsGate } from '../learnings/lib.mjs';
import { clippingGate } from './clipping/gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const [ep, final, dir] = process.argv.slice(2);
if (!ep || !final || !dir) { console.error('usage: release-gate.mjs <episodeId> <final.mp4> <projectDir>'); process.exit(2); }
const INTRO = path.join(root, 'assets/brand/v2/07-intro/bunny-meadow-intro-4k.mp4');
const END = path.join(root, 'assets/brand/endcard-test/endcard-B-mascot-closeup-4k.mp4');
const res = []; const ok = (name, pass, note = '') => res.push([pass ? 'PASS' : 'FAIL', name, note]);
const probe = (f) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', f]));
/** PSNR between frame a@ta and frame b@tb, both scaled small (decides "is this the same picture"). */
const same = (a, ta, b, tb) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-ss', String(ta), '-i', a, '-ss', String(tb), '-i', b, '-filter_complex', '[0:v]scale=320:180,format=yuv420p[x];[1:v]scale=320:180,format=yuv420p[y];[x][y]psnr', '-frames:v', '1', '-f', 'null', '-'], { encoding: 'utf8' }); const m = r.stderr.match(/average:([0-9.]+|inf)/); return m ? (m[1] === 'inf' ? 99 : Number(m[1])) : 0; };

const p = probe(final); const v = p.streams.find((s) => s.codec_type === 'video'); const dur = Number(p.format.duration);
ok('4K UHD 3840x2160, 30 fps', v.width === 3840 && v.height === 2160 && v.r_frame_rate === '30/1', `${v.width}x${v.height} ${v.r_frame_rate}`);
ok('audio track present', p.streams.some((s) => s.codec_type === 'audio'));
const iDur = Number(probe(INTRO).format.duration), eDur = Number(probe(END).format.duration);
const pi = same(final, Math.min(2.0, iDur - 0.5), INTRO, Math.min(2.0, iDur - 0.5)); ok('intro card present (approved Bunny Meadow intro v2)', pi > 22, `PSNR ${pi.toFixed(1)} dB`);
const pe = same(final, dur - eDur + 2.5, END, 2.5); ok('end card present (approved end card B, subscribe line)', pe > 22, `PSNR ${pe.toFixed(1)} dB`);
try {
  const e = await (await fetch(`${process.env.STUDIO_URL || 'http://localhost:5175'}/api/episodes/${ep}`)).json(); const look = typeof e.look === 'string' ? JSON.parse(e.look) : e.look || {};
  ok('channel look: watermarks and brand lettering', look.watermark === true && look.lettering === 'brand', JSON.stringify({ watermark: look.watermark, lettering: look.lettering }));
} catch (err) { ok('channel look readable (server on 5175)', false, String(err.message)); }
const docs = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]);
const has = (re) => docs.some(([, t]) => re.test(t));
ok('singer map (who sings each line, who listens)', has(/singer map|vocal responsibility/i));
ok('direction plan with story progression', docs.some(([f]) => /DIRECTION-PLAN|PLAN\.md/i.test(f)));
ok('creative self-review incl. muted viewing', has(/creative self-review/i) && has(/muted/i));
const bad = docs.filter(([, t]) => /Bunny Meadow Rhymes/i.test(t)).map(([f]) => f); ok('channel name is exactly "Bunny Meadow"', !bad.length, bad.join(', '));
{ const g = learningsGate({ ep, round: 'final' }); ok('learnings applied to the final (node tools/learnings/brief.mjs final --ep <ep>)', g.ok, g.ok ? `${g.need} rules` : g.problems.join('; ')); }
{ // CLIPPING GATE (user, 14 Dec 2026): no final while confirmed clipping remains; the report must match this build and direction
  const c = await clippingGate(ep, process.env.STUDIO_URL || 'http://localhost:5175');
  ok('clipping gate: zero confirmed clipping, report current (node tools/checks/check-clipping.mjs <ep>)', c.ok, c.ok ? `${c.waivers.length} waiver(s)${c.waivers.length ? ': ' + c.waivers.map((w) => `${w.id} (${w.reason})`).join('; ') : ''}` : c.problems.join('; '));
}
{ // v2-validation (ep 61 v2, 17 Dec 2026): V1 validation (movement, feet, clipping, attachment, gaze, animals, faces, contact). Mandatory
  // films must PASS/WARN with a current report; advisory films with an adapter need a current report; legacy films: n/a.
  const { v1ValidationGate } = await import('./v1-validation/gate.mjs'); const g = await v1ValidationGate(ep, process.env.STUDIO_URL || 'http://localhost:5175');
  ok(`V1 validation${g.required ? ' (mandatory)' : g.applies ? ' (advisory, current report)' : ' (n/a: no adapter)'} (node tools/checks/v1-validation.mjs <ep>)`, g.ok, g.ok ? (g.advisory || g.note || `${g.report?.status ?? ''}`) : g.problems.join('; '));
}
for (const [s, n, note] of res) console.log(`${s}  ${n}${note ? `  (${note})` : ''}`);
process.exitCode = res.some(([s]) => s === 'FAIL') ? 1 : 0;
