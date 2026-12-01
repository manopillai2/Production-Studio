// Writes CUE-SHEET.md from the measured timing (music/timing.json, phrases.json) and the shot list in the studio.
// usage: node cuesheet.mjs [seconds to add, e.g. for an intro]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8'));
const sc = await (await fetch('http://localhost:5175/api/episodes/33/scene')).json();
const shots = sc.shots.map((s) => ({ a: s.start_override, b: s.end_override, title: s.title }));
const f = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
const L = 'Lead voice, off screen';
// [visible, action] per lyric line, in song order
const A = [
  ['Both children, caregiver', 'Girl scans the plaza left then right on "Where, oh where?"; boy turns to her'],
  ['Children from behind, sleigh', 'Boy notices the red hat tip above the rail and points'],
  ['Children (front)', 'They look at the sleigh; reindeer bells glint'],
  ['Red hat close', 'Hat rises a little ("glimpse"); face stays hidden'],
  ['Boot prints, both children', 'Prints shown from the first line; eyes trace them'],
  ['All prints to the sleigh', 'Hold for tracing; girl points at about 24.7 s'],
  ['Children', 'Search left and right'], ['Children from behind, sleigh', 'Boy points to the clue'], ['Children (front)', 'Shared smile'], ['Wide plaza', 'Look back to the clue'],
  ['Red hat, then boots', 'Hat first; camera tilts down; boots swing into the footwell on "black boots"'],
  ['Mitten above the rail, then girl', 'One slow mitten wave; girl waves back from 44.2 s'],
  ['Children from the side', 'Search left and right'], ['Children', 'Girl points to the clue'], ['Wide plaza', 'Shared smile'], ['Wide plaza', 'Look to the clue'],
  ['Two ears above the sleigh', 'Reindeer head rises behind the rail; ears flick; time to guess'],
  ['Reindeer', 'Steps clear, lifts its head with hay and chews slowly'],
  ['Reindeer and sleigh', 'Reindeer gaze turns toward the person beside it'], ['Children', 'Boy points'], ['Wide plaza', 'Shared smile, bells'], ['Wide plaza', 'Look to the sleigh'],
  ['Red mitten against the reindeer', 'Mitten rests by its cheek; girl\'s pointing moment (off this close-up)'],
  ['Mitten and reindeer head', 'Mitten rises, lands once (about 82.0 s), lifts; reindeer closes its eyes and leans'],
  ['Children', 'Search'], ['Children from behind, sleigh', 'Point'], ['Reindeer and bells', 'Bells glint'], ['Wide plaza', 'Look'],
  ['Children\'s view of footprints, sleigh, reindeer, hat', 'View held; search'], ['Same view', 'Boy points at the hat'], ['Same view, then closer', 'Children share a smile; Santa begins to rise (119.2 s)'],
  ['Santa, reindeer', 'Santa sits up and leans into view; fully visible and smiling on the final "Santa\'s here" (121.96 s)'],
];
const rows = [];
rows.push([0, 8.2, 'Instrumental intro', 'No voice', 'Plaza: friends, caregiver, shop, sleigh', 'Establishing view; title for 4 s']);
T.lines.forEach((l, i) => {
  const text = l.text.replace('peek round', 'peek round [recording sings "around" at 0:59.08]');
  const words = i === 31 ? `${l.text} ("Look who's coming" 1:58.24-1:59.56, pause, "Santa's here" held from 2:01.96)` : text;
  rows.push([l.start, l.end, `${l.section}: ${words}`, L, ...A[i]]);
});
rows.push([17.73, 18.83, 'Breath / pause', '-', 'Wide on sleigh', 'Hold']);
rows.push([93.96, 112.12, 'Gentle instrumental. A wordless pitched line is on the vocal stem 1:35.3-1:46.4 (instrument or hum; not confirmed by ear)', 'No words; no mouths move', 'All clues in one view, then the children', 'Look of recognition 1:41.6; quiet time to find Santa']);
rows.push([124.2, T.duration, 'Outro (voice tail ends about 2:07.5)', 'Instrumental', 'Children, caregiver, Santa, reindeer', 'Santa waves; children and caregiver wave back; held to the last note']);
rows.sort((a, b) => a[0] - b[0]);
const shotAt = (a, b) => shots.filter((s) => s.b > a + 0.2 && s.a < b - 0.2).map((s) => s.title).join('; ');
const esc = (s) => String(s).replace(/\|/g, '/');
fs.writeFileSync(path.join(DIR, 'CUE-SHEET.md'), `# Where Is Santa? singer-and-action cue sheet

Recording: \`assets/songs/Where Is Santa_.mp3\`, ${f(T.duration)}, untouched. Times are song times, which are also video times.
Method: word times from speech recognition on the separated vocal, phrase edges from its loudness, voice similarity per line. **The recording was measured, not heard by ear.**

## Who sings
- **One high lead voice sings every line**, including each "Where, oh where?" and every "Ho, ho, ho". No second child voice, echo, overlap or low Santa laugh was measured.
- The lead is treated as an off-screen narrator, so no character lip-syncs and Santa does not laugh. Mouths open only for wonder and joy expressions.
- Voice similarity per line: ${Math.min(...T.lines.map((l) => l.sameVoice))}-${Math.max(...T.lines.map((l) => l.sameVoice))}; pitch mostly 310-350 Hz. Whether it is a woman or a child cannot be told from these numbers.

| Start | End | Words or cue | Singer | Visible | Action | Shots |
|---|---|---|---|---|---|---|
${rows.map((r) => `| ${f(r[0])} | ${f(r[1])} | ${esc(r[2])} | ${r[3]} | ${esc(r[4])} | ${esc(r[5])} | ${esc(shotAt(r[0], r[1]))} |`).join('\n')}

## Chorus passes checked one by one
${[1, 7, 13, 19, 25, 29].map((n, k) => `${k + 1}. ${f(T.lines[n - 1].start)}-${f(T.lines[n + 2].end)}`).join('\n')}

## Lyric differences from the printed text
- 0:59.08: "peek **around** the sleigh" is sung; the printed lyric says "peek **round**". Both transcriptions agree. Captions keep your printed words.
- 1:25.5 (chorus 5): one transcription drops the "oh" in "Where, oh where?"; please check by ear.
- Sections: intro, chorus, four verses each followed by a chorus, instrumental, final chorus, outro. Six chorus passes. Matches your order.
`);
console.log('CUE-SHEET.md written', rows.length);
