// writes chars/specs/<id>.json from the liked earlier specs (identity kept), node make66.mjs
import fs from 'node:fs';
const P = '../../';
const rd = (f) => JSON.parse(fs.readFileSync(P + f, 'utf8'));
const out = (id, s) => { s.name = id; s.label = id; fs.writeFileSync(`specs/${id}.json`, JSON.stringify(s, null, 1)); };
const merge = (base, over) => ({ ...base, ...over, colors: { ...base.colors, ...(over.colors || {}) }, v2: { ...base.v2, ...(over.v2 || {}) } });
const ama = rd('ep61-away-in-a-manger-v2/chars/specs/ama61.json');
// one face style: round open eyes, no tilt, no teeth, short lashes
const soft = { eyeW: 1, eyeH: 1, eyeTop: 1, eyeBot: 1, eyeTilt: 0, lashWing: 0, teeth: 'none', mole: null, dimples: [], crinkle: 0, freckleDots: [] };

const glory = merge(ama, { ...soft, outfit66: 'angel', height: 1.25, headRatio: 0.33, build: 0.88, limbK: 1.06, neckK: 1.0, shoulderK: 0.95,
  head: { W: [0.93, 1.03, 1.03, 0.98, 0.92], D: [0.98, 1.0, 1.0, 1.0, 0.98], top: 1.02, bot: 0.98 }, headWide: 0.97,
  eyeSize: 1.12, eyeGap: 0.40, eyeLow: 0.11, irisK: 1.12, glintK: 1.6, lashK: 0.8, browThick: 0.022, browArch: 0.07, browLift: 1.5, browLen: 0.85, browTilt: 0,
  noseK: 0.75, noseW: 0.85, noseH: 0.9, noseD: 0.9, mouthK: 0.95, restSmileL: 0.14, restSmileR: 0.14, smileK: 1.1, smileOpen: 0.05, cheekK: 1.1, blush: 1.1, earK: 0.9, legs: 'shorts',
  colors: { skin: '#F4D6BF', noseSkin: '#ECC6AA', hair: '#E8B84A', hairL: '#F6D98A', hairD: '#B9852F', brow: '#C9944A', eyes: '#4F86C6', irisLight: '#8DB8E8', pupil: '#1B2440', lips: '#C8746E', cheek: '#F09A90', lash: '#5a3a22', top: '#FBF7EE', bottom: '#F4D6BF', shoes: '#F4D6BF' },
  angel: { robe: '#FBF7EE', hair: 'ringlets', curls: 60, circlet: true }, v2: { kind: 'angel', handChub: 1.35 } });
out('glory', glory);

const hosts = [
  ['hostA', 1.18, 0.34, { skin: '#E3AB84', noseSkin: '#d89b74', hair: '#4A2A14', hairL: '#63391c', hairD: '#301a0b', brow: '#4A2A14', eyes: '#6A3F1E', irisLight: '#b5793f' }, '#E3EEF9', 'ringlets', { eyeSize: 1.09, headWide: 0.95, noseW: 0.9, mouthK: 0.9 }],
  ['hostB', 1.10, 0.35, { skin: '#9A6240', noseSkin: '#8c5636', hair: '#1E0F08', hairL: '#35200f', hairD: '#120905', brow: '#1E0F08', eyes: '#3A2010', irisLight: '#7c4a22', lips: '#a85a50', cheek: '#d46e62' }, '#F8E6EA', 'curls', { eyeSize: 1.12, headWide: 1.04, noseW: 1.15, mouthK: 1.0, earK: 1.0 }],
  ['hostC', 1.14, 0.34, { skin: '#F6CFAE', noseSkin: '#eabb98', hair: '#8A3E1E', hairL: '#a9542b', hairD: '#632a12', brow: '#8A3E1E', eyes: '#4F6A92', irisLight: '#8ea6cc' }, '#E5F4EC', 'bob', { eyeSize: 1.08, headWide: 1.0, noseW: 0.8, mouthK: 0.85, browArch: 0.05 }],
  ['hostD', 1.05, 0.36, { skin: '#C98F62', noseSkin: '#bd8156', hair: '#D99A5E', hairL: '#ebb97f', hairD: '#a96f3a', brow: '#a96f3a', eyes: '#5A3420', irisLight: '#a06a3c' }, '#FBF7EE', 'ringlets', { eyeSize: 1.14, headWide: 1.06, noseW: 1.0, mouthK: 0.8, cheekK: 1.25 }],
];
for (const [id, h, hr, col, robe, hair, face] of hosts) out(id, merge(glory, { ...face, height: h, headRatio: hr, colors: { pupil: '#120a06', lash: '#2b1a10', top: robe, bottom: col.skin, shoes: col.skin, ...col },
  angel: { robe, hair, curls: hair === 'ringlets' ? (id === 'hostD' ? 44 : 52) : 0, circlet: false } }));

const mary = rd('ep58-away-in-a-manger/chars/specs/mary.json');
out('mary', merge(mary, { outfit66: 'mary', lashK: 0.9, colors: { top: '#6F8FB2', bottom: '#F1E6CF', shoes: '#F1E6CF', irisLight: '#a86c3c' } }));
const jo = rd('ep58-away-in-a-manger/chars/specs/joseph.json');
out('joseph', merge(jo, { outfit66: 'joseph', colors: { top: '#D8C196', irisLight: '#85603f' } }));
out('ama', merge(ama, { outfit66: 'ama', lashK: 0.9, blush: 0.9, colors: { top: '#E9846B', bottom: '#F3EBDC', irisLight: '#9c6238' } }));
const teo = rd('ep64-twinkle-twinkle/chars/specs/teo64.json');
out('teo', merge(teo, { outfit66: 'teo', colors: { top: '#F2C14E', bottom: '#F2C14E', shoes: '#C69A66', irisLight: '#7c4a22' } }));
const gp = rd('ep64-twinkle-twinkle/chars/specs/grandpa64.json');
out('grandpa', merge(gp, { outfit66: 'grandpa', sleeves: 'long', legs: 'shorts', hipK: 0.94, belly: [1.02, 1.0], colors: { top: '#DCCFB4', bottom: '#DCCFB4', irisLight: '#9a7c5a' } }));
console.log('specs written');
