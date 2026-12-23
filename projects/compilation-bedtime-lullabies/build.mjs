// Bedtime Lullabies compilation (adapted from the Christmas Lullabies builder): reuses existing final 4K films, strips each film's intro (first 5 s) and end card (last 5 s),
// adds one intro and one end card. Audio: one ffmpeg pass; video: decode each body to raw frames, pipe into ONE encoder (no intermediate files).
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const root = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow';
const X = (p) => path.join(root, 'storage/media/exports', p);
const F = { tw: X('episode-64/final/Twinkle-Twinkle-4K.mp4'), sn: X('episode-66/final/Silent-Night-4K.mp4'), oh: X('episode-65/final/O-Holy-Night-4K.mp4'), am: X('episode-61/final/Away-in-a-Manger-Garden-Children-v2-4K.mp4') };
const INTRO = path.join(root, 'assets/brand/v2/07-intro/bunny-meadow-intro-4k.mp4'), END = path.join(root, 'assets/brand/endcard-test/endcard-B-mascot-closeup-4k.mp4');
const dur = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const ORDER = ['tw', 'sn', 'am', 'oh', 'sn', 'oh', 'am'];
const AF = { tw: 'anull', sn: 'acompressor=threshold=0.14:ratio=2:attack=80:release=700:makeup=1.6,volume=-2.0dB', oh: 'volume=-1.4dB', am: 'anull' };
const FPS = 30;
const segs = [{ name: 'intro', f: INTRO, ss: 0, n: Math.round(dur(INTRO) * FPS), vf: 'scale=3840:2160:flags=lanczos:out_range=tv', af: 'anull' }];
for (const k of ORDER) { const d = dur(F[k]); const nn = Math.round((d - 10) * FPS); segs.push({ name: k, f: F[k], ss: 5, n: nn, vf: k === 'sn' ? 'fade=t=in:st=0:d=3' : k === 'tw' ? `fade=t=out:st=${(nn / FPS - 1.5).toFixed(3)}:d=1.5` : 'null', af: k === 'tw' ? `afade=t=out:st=${(nn / FPS - 3).toFixed(3)}:d=3` : AF[k] }); }
const endN = Math.round(dur(END) * FPS);
segs.push({ name: 'end', f: END, ss: 0, n: endN, vf: `scale=3840:2160:flags=lanczos:out_range=tv,fade=t=out:st=${(endN / FPS - 2).toFixed(3)}:d=2`, af: `afade=t=out:st=${(endN / FPS - 2).toFixed(3)}:d=2` });
const total = segs.reduce((a, s) => a + s.n, 0); console.log('segments', segs.map((s) => `${s.name}:${s.n}`).join(' '), 'frames', total, (total / FPS).toFixed(2), 's');
fs.writeFileSync('work/segments.json', JSON.stringify(segs.map((s, i) => ({ i, ...s, start: 0 })), null, 1));
const out = process.argv[2] || 'Bedtime-Lullabies-Compilation-4K.mp4';
const wdir = 'work'; const aud = path.join(wdir, 'audio.m4a');
if (!fs.existsSync(aud)) {
  const inputs = segs.flatMap((s) => ['-ss', String(s.ss), '-t', (s.n / FPS).toFixed(4), '-i', s.f]);
  const fc = segs.map((s, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,${s.af},asetpts=PTS-STARTPTS[a${i}]`).join(';') + ';' + segs.map((_, i) => `[a${i}]`).join('') + `concat=n=${segs.length}:v=0:a=1,alimiter=limit=0.89:level=disabled[a]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs.flatMap((x) => x), '-filter_complex', fc, '-map', '[a]', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', aud].filter((x) => x !== undefined), { stdio: 'inherit' });
  console.log('audio done');
}
if (process.env.AUDIO_ONLY) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'work/video-audio-v1-loud.mp4', '-i', aud, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }); console.log('remuxed', out); process.exit(0); }
const enc = spawn('ffmpeg', ['-v', 'error', '-stats', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', '3840x2160', '-r', '30', '-i', 'pipe:0', '-i', aud,
  '-c:v', 'h264_nvenc', '-preset', 'p7', '-tune', 'hq', '-rc', 'vbr', '-multipass', 'fullres', '-b:v', '28M', '-maxrate', '42M', '-bufsize', '84M', '-spatial-aq', '1', '-bf', '3', '-g', '60', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt470bg',
  '-c:a', 'copy', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
let done = 0;
for (const s of segs) {
  await new Promise((res, rej) => {
    const dec = spawn('ffmpeg', ['-v', 'error', '-ss', String(s.ss), '-i', s.f, '-an', '-vf', `${s.vf},format=yuv420p`, '-frames:v', String(s.n), '-f', 'rawvideo', 'pipe:1'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let got = 0; dec.stdout.on('data', (c) => { got += c.length; if (!enc.stdin.write(c)) { dec.stdout.pause(); enc.stdin.once('drain', () => dec.stdout.resume()); } });
    dec.on('close', (code) => { const fr = got / (3840 * 2160 * 1.5); if (code || Math.round(fr) !== s.n) rej(new Error(`${s.name}: code ${code}, frames ${fr} != ${s.n}`)); else { done += s.n; console.log(`${s.name} ok (${done}/${total})`); res(); } });
  });
}
enc.stdin.end(); await new Promise((r) => enc.on('close', r)); console.log('encoded', out);
