// Lyric lines timed from the recording (faster-whisper word times) with the KNOWN lyric words mapped onto the heard word slots
// (whisper mishears sung words: "holy", "Dawn", "Heatless"). Voice 17.4-140 s; 0-17 s intro, 48-61 and 92-110 breaks, 140-174 s outro.
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('words-mix.json', import.meta.url))).words.filter((w) => w.start > 15);
const FA = 'Fa la la la la, la la la la.';
const S = [
  ['Verse 1', 'Deck the hall with boughs of holly,', 17.36, 21.95], ['Verse 1', FA, 22.06, 25.85],
  ['Verse 1', "'Tis the season to be jolly,", 25.94, 30.7], ['Verse 1', FA, 30.82, 35.0],
  ['Verse 1', 'Don we now our gay apparel,', 35.06, 39.3], ['Verse 1', 'Troll the ancient Christmas carol,', 39.6, 43.95], ['Verse 1', FA, 44.12, 48.1],
  ['Verse 2', 'See the blazing yule before us,', 61.22, 66.0], ['Verse 2', FA, 66.2, 70.0],
  ['Verse 2', 'Strike the harp and join the chorus,', 70.08, 74.5], ['Verse 2', FA, 74.68, 78.7],
  ['Verse 2', 'Follow me in merry measure,', 78.84, 83.3], ['Verse 2', 'While I tell of Christmas treasure,', 83.44, 87.7], ['Verse 2', FA, 87.84, 92.0],
  ['Verse 3', 'Fast away the old year passes,', 109.8, 114.05], ['Verse 3', FA, 114.16, 118.0],
  ['Verse 3', 'Hail the new, ye lads and lasses,', 118.46, 122.8], ['Verse 3', FA, 122.9, 126.7],
  ['Verse 3', 'Sing we joyous all together,', 127.08, 131.3], ['Verse 3', 'Heedless of the wind and weather,', 131.56, 135.8], ['Verse 3', FA, 135.86, 140.1],
];
const lines = S.map(([section, text, start, end], i) => {
  const known = text.toLowerCase().replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);
  const heard = W.filter((w) => { const m = (w.start + w.end) / 2; return m >= start - 0.1 && m < end; });
  // slot k of the heard words -> known word k (proportional when the counts differ)
  const words = known.map((w, k) => {
    const a = heard.length ? heard[Math.min(heard.length - 1, Math.floor((k * heard.length) / known.length))] : null;
    const b = heard.length ? heard[Math.min(heard.length - 1, Math.floor(((k + 1) * heard.length) / known.length))] : null;
    const st = a ? a.start : start + ((end - start) * k) / known.length;
    const nx = known[k + 1] !== undefined ? (b && b.start > st ? b.start : st + (end - start) / known.length) : end;
    return { w, start: +st.toFixed(3), end: +Math.min(end, Math.max(st + 0.12, nx - 0.03)).toFixed(3) };
  });
  return { i, section, text, start, end, words };
});
const beats = JSON.parse(fs.readFileSync(new URL('beats.json', import.meta.url)));
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 174.08, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }));
for (const l of lines) console.log(l.i, l.start, l.end, l.text, l.words.length, l.words.slice(0, 3).map((w) => w.w + '@' + w.start).join(' '));
