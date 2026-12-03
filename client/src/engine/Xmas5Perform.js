// "What's Beneath the Christmas Tree?" Version 5 (opt-in: actors with toon mira5 / leo5, kitten5): the mouth follows each
// measured word and closes between words (as in Santa V3), and the kitten's own animation layer runs after the people.
import { mouthShape } from './FaceRig.js';
import { petPose } from './Tree5Pet.js';
import DATA from './xmas5-data.json'; // the measured word times of the song (the server's timing carries lines only)

const SHUT = () => ({ open: 0, wide: 0.9, round: 0, teeth: 0 });
/** Mouth for one word at song time t of a sung line (closed in the gaps); `scale` softens the jaw (sleepy singing). */
export function wordMouth5(env, t, line, scale = 1) {
  const words = DATA.lines[line?.i]?.words; if (!words?.length) return mouthShape(env, t, line);
  const w = words.find((x, i) => t >= x.start - 0.05 && t < Math.min(x.end + 0.06, words[i + 1] ? words[i + 1].start - 0.05 : x.end + 0.06));
  if (!w) return SHUT();
  const s = mouthShape(env, t, { start: w.start - 0.05, end: w.end + 0.06, text: w.w ?? w.text });
  s.open = Math.min(1, s.open * scale); return s;
}
/** After the people are posed: the kitten (clues, lift, purr, curl, sleep, contact). */
export function post5(g, u) { petPose(g, u); }
