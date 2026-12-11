// ep 52 v7 (stage Nick12): the dark house. Pure functions of the song time t, read by Nick12.js (set.update) and applied in Nick12Set.js / Nick12Bedrooms.js.
// Story: each child, tucked in, switches their own lamp off (a soft click: the lamp dips to half for 0.12 s, then fades out in 0.9 s as the eyes close).
// When the last lamp is off the whole house dims to night blue and Santa works in ONE soft pool of near-white light that follows him; the hearth fire
// and the tree lights stay as small warm accents. The house comes back gently once Santa has gone up the chimney, bright for the morning.
import { TA } from './Nick12Kids.js';
const sstep = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const KIDS = ['susy', 'johnny', 'nelly', 'posy'];
/** the bedtime sequence is 9.8 phase seconds at 1.5 x = 6.5 s real; the eyes close at phase 8.9-9.6 (TA + 5.9 .. 6.4): the lamp clicks off right then */
export const LAMP_OFF = (n) => TA[n] + 5.9;
/** 1 = this child's lamps on, 0 = off */
export const bedLamp = (n, t) => { const a = LAMP_OFF(n); if (t < a) return 1; if (t < a + 0.12) return 1 - 0.5 * sstep(a, a + 0.12, t); return 0.5 * (1 - sstep(a + 0.12, a + 1.05, t)); };
export const bedLamps = (t) => Object.fromEntries(KIDS.map((n) => [n, bedLamp(n, t)]));
/** the living room dims while the last two children click their lamps off (about 100.5 s) and is dark 3.2 s later */
export const DARK_A = () => 103.0; /* v7: the living room goes dark as Santa rises from the armchair */
export const DARK_B = () => DARK_A() + 3.2;
export const LIGHT_BACK = [143.4, 151.0]; /* Santa is in the hearth 142.3-143.6, the sleigh is outside from 146: the interior lights return slowly, bright at the first morning shot (152.2) */
/** 0 = house lit, 1 = house dark */
export const houseDark = (t) => sstep(DARK_A(), DARK_B(), t) * (1 - sstep(LIGHT_BACK[0], LIGHT_BACK[1], t));
