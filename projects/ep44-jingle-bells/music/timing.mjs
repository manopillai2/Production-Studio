// Lyric lines timed from the recording (faster-whisper word times, line edges checked against the words).
import fs from 'node:fs';
const W = JSON.parse(fs.readFileSync(new URL('words-mix.json', import.meta.url))).words;
const CH = [['Jingle bells, jingle bells,', 'Jingle all the way!', 'Oh, what fun it is to ride', 'In a one-horse open sleigh!']];
const S = [
  ['Verse 1', 'Dashing through the snow,', 12.62, 15.0], ['Verse 1', 'In a one-horse open sleigh,', 15.05, 18.46], ['Verse 1', "O'er the fields we go,", 19.3, 22.0], ['Verse 1', 'Laughing all the way;', 22.05, 25.9],
  ['Verse 1', 'Bells on bobtail ring,', 26.04, 28.2], ['Verse 1', 'Making spirits bright;', 28.4, 31.32], ['Verse 1', 'What fun it is to ride and sing', 31.82, 35.26], ['Verse 1', 'A sleighing song tonight!', 35.3, 38.02],
  ['Chorus 1', CH[0][0], 39.04, 41.96], ['Chorus 1', CH[0][1], 42.5, 44.9], ['Chorus 1', CH[0][2], 45.5, 48.4], ['Chorus 1', CH[0][3], 48.4, 50.8],
  ['Chorus 2', CH[0][0], 52.0, 54.94], ['Chorus 2', CH[0][1], 55.52, 57.8], ['Chorus 2', CH[0][2], 58.5, 61.34], ['Chorus 2', CH[0][3], 61.34, 64.04],
  ['Verse 2', 'A day or two ago,', 67.32, 70.16], ['Verse 2', "I thought I'd take a ride;", 70.9, 73.5], ['Verse 2', 'And soon Miss Fanny Bright', 73.9, 76.52], ['Verse 2', 'Was seated by my side.', 76.8, 80.36],
  ['Verse 2', 'The horse was lean and lank;', 80.6, 83.22], ['Verse 2', 'Misfortune seemed his lot;', 83.5, 86.32], ['Verse 2', 'He got into a drifted bank,', 86.9, 90.34], ['Verse 2', 'And we, we got upsot.', 90.4, 92.8],
  ['Chorus 3', CH[0][0], 94.2, 97.02], ['Chorus 3', CH[0][1], 97.7, 99.9], ['Chorus 3', CH[0][2], 100.5, 103.56], ['Chorus 3', CH[0][3], 103.56, 105.94],
  ['Verse 3', 'Now the ground is white,', 106.98, 109.2], ['Verse 3', "Go it while you're young;", 110.16, 112.4], ['Verse 3', 'Take the girls tonight,', 113.56, 115.5], ['Verse 3', 'And sing this sleighing song.', 115.55, 118.98],
  ['Verse 3', 'Just get a bobtailed bay,', 119.62, 122.3], ['Verse 3', 'Two forty for his speed;', 122.35, 125.36], ['Verse 3', 'Then hitch him to an open sleigh,', 125.4, 129.4], ['Verse 3', "And crack! You'll take the lead.", 129.45, 131.98],
  ['Final chorus', CH[0][0], 132.3, 136.02], ['Final chorus', CH[0][1], 136.6, 138.64],
];
const lines = S.map(([section, text, start, end], i) => ({ i, section, text, start, end, words: W.filter((w) => { const m = (w.start + w.end) / 2; return m >= start - 0.15 && m <= end + 0.15; }).map((w) => ({ w: w.w.toLowerCase().replace(/[^a-z']/g, ''), start: w.start, end: w.end })) }));
const beats = JSON.parse(fs.readFileSync(new URL('beats.json', import.meta.url)));
fs.writeFileSync(new URL('timing.json', import.meta.url), JSON.stringify({ duration: 147.6, tempo: beats.tempo, period: beats.period, phase: beats.phase, lines }, null, 0));
for (const l of lines) console.log(String(l.i).padStart(2), l.start.toFixed(2), l.end.toFixed(2), l.section.padEnd(12), l.text, l.words.length ? '' : '(NO WORDS)');
