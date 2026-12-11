// Captions: Tamil script and/or Tanglish, a few words at a time, timed to the narration, with the key words highlighted.
// Writes work/captions.ass (burned into the video) and out/<slug>.<lang>.srt (for upload as separate caption tracks).
import fs from 'node:fs';
import path from 'node:path';
import { loadStyle, tokens } from './util.mjs';

const ass = (s) => s.replace(/[{}\\]/g, '').replace(/\n/g, ' ');
function ts(t) { // ASS time h:mm:ss.cc
  const cs = Math.round(t * 100); const h = Math.floor(cs / 360000); const m = Math.floor((cs % 360000) / 6000); const s = Math.floor((cs % 6000) / 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
}
function srtTime(t) {
  const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000); const m = Math.floor((ms % 3600000) / 60000); const s = Math.floor((ms % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}

/** Cut a line into short caption chunks (index ranges into its words), preferring breaks at punctuation. */
function chunkRanges(words, maxWords) {
  const n = words.length; const out = [];
  const parts = Math.ceil(n / maxWords); const size = Math.ceil(n / parts);
  for (let i = 0; i < n; i += size) out.push([i, Math.min(n, i + size)]);
  return out;
}

/** Tanglish words lined up with the Tamil words: same count is ideal; otherwise spread by position. */
function alignWords(tamil, tanglishText) {
  const t = tokens(tanglishText || '');
  if (!t.length) return tamil.map(() => '');
  if (t.length === tamil.length) return t;
  return tamil.map((_, i) => t[Math.min(t.length - 1, Math.floor((i * t.length) / tamil.length))]);
}

export function buildCaptions(story, P, segments, plan) {
  const style = loadStyle().captions;
  const mode = story.captions; // both | tamil | tanglish
  const showTamil = mode !== 'tanglish'; const showLatin = mode !== 'tamil';
  const C = style.colors;
  const events = []; const srt = { ta: [], tg: [] };
  const lineById = new Map((plan.lines || []).map((l) => [l.id, l]));
  for (const seg of segments) {
    const line = lineById.get(seg.id) || { emphasis: [], tone: 'yellow' };
    const tamil = seg.words.map((w) => w.w);
    const latin = alignWords(tamil, line.tanglish);
    const hi = new Set(line.emphasis || []);
    const color = line.tone === 'red' ? C.red : C.yellow;
    const render = (arr, a, b) => arr.slice(a, b).map((w, k) => (hi.has(a + k) ? `{\\c&H${color}&}${ass(w)}{\\c&H${C.base}&}` : ass(w))).join(' ');
    for (const [a, b] of chunkRanges(tamil, style.maxWords)) {
      const start = seg.words[a].start; const end = Math.max(seg.words[b - 1].end + 0.15, start + 0.6);
      // one event per chunk, Tamil line above Tanglish line, so the order can never flip
      const parts = [];
      if (showTamil) parts.push(`{\\fn${style.tamilFont}\\fs${style.tamilSize}\\b1}${render(tamil, a, b)}`);
      if (showLatin) parts.push(`{\\fn${style.latinFont}\\fs${style.latinSize}\\b0}${render(latin, a, b)}`);
      events.push(`Dialogue: 0,${ts(start)},${ts(end)},Caption,,0,0,0,,${parts.join('\\N')}`);
      srt.ta.push([start, end, tamil.slice(a, b).join(' ')]);
      srt.tg.push([start, end, latin.slice(a, b).join(' ')]);
    }
  }
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Caption,${style.latinFont},${style.latinSize},&H00${C.base}&,&H00${C.base}&,&H00${C.outline}&,&H80000000&,0,0,0,0,100,100,0,0,1,5,1,2,80,80,60,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
`;
  fs.writeFileSync(P.ass, header + events.join('\n') + '\n', 'utf8');
  fs.mkdirSync(P.out, { recursive: true });
  const toSrt = (rows) => rows.map(([a, b, t], i) => `${i + 1}\n${srtTime(a)} --> ${srtTime(b)}\n${t}\n`).join('\n');
  if (showTamil) fs.writeFileSync(path.join(P.out, `${P.slug}.ta.srt`), toSrt(srt.ta), 'utf8');
  if (showLatin) fs.writeFileSync(path.join(P.out, `${P.slug}.tanglish.srt`), toSrt(srt.tg), 'utf8');
}
