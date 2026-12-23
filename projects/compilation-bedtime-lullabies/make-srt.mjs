import fs from 'node:fs';
const X = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/storage/media/exports/';
const SRC = { tw: [X + 'episode-64/final/Twinkle-Twinkle-4K.srt', 261.7666667], sn: [X + 'episode-66/final/Silent-Night-4K.srt', 159.9333333], oh: [X + 'episode-65/final/O-Holy-Night-4K.srt', 320], am: [X + 'episode-61/final/Away-in-a-Manger-Garden-Children-v2-4K.srt', 298.9333333] };
const NAME = { tw: 'Twinkle Twinkle Little Star', sn: 'Silent Night', oh: 'O Holy Night', am: 'Away in a Manger' };
const ORDER = ['tw', 'sn', 'am', 'oh', 'sn', 'oh', 'am'];
const ms = (h, m, s, x) => ((+h * 60 + +m) * 60 + +s) * 1000 + +x;
const fmt = (t) => { t = Math.round(t); const x = t % 1000; t = (t - x) / 1000; const s = t % 60; t = (t - s) / 60; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(x).padStart(3, '0')}`; };
let start = 5000; const out = []; const chapters = []; let n = 0; const report = [];
for (const k of ORDER) {
  const [f, dur] = SRC[k]; const bodyEnd = (dur - 5) * 1000; chapters.push({ t: start, name: NAME[k], k });
  const txt = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''); let kept = 0, dropped = 0;
  for (const blk of txt.split(/\r?\n\r?\n/)) {
    const m = blk.match(/(\d+):(\d\d):(\d\d),(\d{3}) --> (\d+):(\d\d):(\d\d),(\d{3})\r?\n([\s\S]+)/); if (!m) continue;
    let a = ms(...m.slice(1, 5)) - 5000, b = ms(...m.slice(5, 9)) - 5000;
    if (a < 0 || b > bodyEnd + 1) { dropped++; report.push(`${NAME[k]} cue ${fmt(a + 5000)} outside body (${(bodyEnd / 1000).toFixed(1)} s)`); continue; }
    out.push(`${++n}\n${fmt(a + start)} --> ${fmt(b + start)}\n${m[9].trim()}\n`); kept++;
  }
  report.push(`${NAME[k]} @${(start / 1000).toFixed(2)}s: ${kept} cues kept, ${dropped} dropped`); start += (dur - 10) * 1000;
}
fs.writeFileSync('Bedtime-Lullabies-Compilation-4K.srt', '\uFEFF' + out.join('\n'));
fs.writeFileSync('work/chapters.json', JSON.stringify({ chapters, end: start, total: start + 5000 }, null, 1));
console.log(report.join('\n')); console.log('end of last song', start / 1000, 'total', (start + 5000) / 1000);
