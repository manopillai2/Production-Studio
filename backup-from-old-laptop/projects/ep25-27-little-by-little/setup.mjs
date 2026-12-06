// "Little by Little, Watch It Glow!": project, lyrics, the Meshy character cards and the paid steps.
// Approved by the user 29 Nov 2026: option B, about 160 credits, at most 12 Meshy calls (previews, 3D, rigs, retries).
// Then approved: Meshy toddlers too; new cap 18 calls, about 230 credits including one retry.
// Steps: node setup.mjs episode | card <name> | plan <id> | preview <id> | generate <id> | status | calls
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), STATE = path.join(DIR, 'state.json'), B = 'http://localhost:5175';
const call = async (m, u, b, h = {}) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const [step, arg] = process.argv.slice(2);

// About 450 characters each so the stance and background sentences fit (LEARNINGS, Project 07). Smooth materials.
export const CHARS = {
  Daddy: {
    height: 1.72,
    prompt: 'Warm cheerful young father, premium 3D animated film character. Tall with soft broad shoulders, oval face, thick wavy auburn hair swept to one side, friendly thick eyebrows, big hazel eyes, light freckles, clean shaven, small closed smile. Forest-green chunky knit cardigan with wooden buttons over a cream turtleneck, caramel corduroy trousers, brown shoes. Five separated spread fingers. Smooth skin.',
    texture: 'Smooth warm peach skin, no grain. Auburn hair, hazel eyes, thin closed smile. Forest-green knit cardigan, wooden buttons, cream turtleneck, caramel trousers, brown shoes. Clean bright colours.',
  },
  Baby: {
    height: 0.7,
    prompt: 'Adorable one year old baby, premium 3D animated film character. Very large round head, plump soft cheeks, huge sparkling blue-grey eyes, tiny button nose, small closed smile, one soft strawberry-blond curl on top. Round tummy, very short chubby arms and legs. One-piece cream footed romper with small red stars, red collar and cuffs. Small hands, five separated spread fingers. Smooth skin. Rounded gentle shapes, bright clean colours, toy-soft charm, film quality.',
    texture: 'Very smooth rosy baby skin, no grain. Strawberry-blond hair, blue-grey eyes, pink cheeks, tiny closed smile. Cream romper with small red stars, red collar and cuffs. Soft bright colours.',
  },
  Mommy: {
    height: 1.6,
    prompt: 'Gentle cheerful young mother, premium 3D animated film character. Heart-shaped face, large warm green eyes, soft arched eyebrows, light freckles, rosy cheeks, small closed smile, copper-auburn hair in one thick short side braid. Berry-red knit sweater with a cream collar, teal trousers, cream shoes, both ears with tiny gold dots. Five separated spread fingers. Smooth skin. Soft rounded shapes, bright clean colours, film quality.',
    texture: 'Smooth warm peach skin, no grain. Copper-auburn hair, green eyes, pink cheeks, small closed smile. Berry-red sweater, cream collar, teal trousers, cream shoes. Clean bright colours.',
  },
  Girl: {
    height: 1.02,
    prompt: 'Adorable curious three year old girl, premium 3D animated film character. Big round head, chubby cheeks, large bright amber-brown eyes, light freckles, small closed smile, curly auburn hair in two puffy pigtails with teal ribbons. Mustard-yellow knit sweater with one white snowflake, navy blue leggings, red ankle boots. Small hands, five separated spread fingers. Smooth skin. Soft rounded shapes, bright clean colours, film quality.',
    texture: 'Very smooth rosy child skin, no grain. Auburn curls, teal ribbons, amber-brown eyes, small closed smile. Mustard-yellow sweater with white snowflake, navy leggings, red boots. Clean bright colours.',
  },
  Boy: {
    height: 0.96,
    prompt: 'Adorable gentle two and a half year old boy, premium 3D animated film character. Big round head, very chubby cheeks, large round dark blue eyes, tiny button nose, small closed smile, fluffy straight chestnut-red hair with a fringe and one cowlick. Sky-blue knit jumper with a cream stripe, soft plum-purple jogging trousers, green booties. Small hands, five separated spread fingers. Smooth skin. Soft rounded shapes, bright clean colours, film quality.',
    texture: 'Very smooth rosy child skin, no grain. Chestnut-red hair, dark blue eyes, small closed smile. Sky-blue jumper with cream stripe, plum-purple trousers, green booties. Clean bright colours.',
  },
};

if (step === 'episode' && !state.episode) {
  const T = ['Twinkle, jingle, here we go!', 'Little by little, watch it glow!', 'Clap your hands, one, two, three,', 'Shine, shine, little Christmas tree!'];
  const S = (type, label, lines) => ({ type, label, lines: lines.map((en) => ({ ta: '', en, cue: '' })) });
  const sections = [
    S('verse', 'Setting up the tree', ["I'll stand our tree up straight and tall,", "I'll spread the branches, one and all.", "We'll hang the bows and ribbons red!", 'Baby peeks from the cradle bed.']),
    S('chorus', 'Chorus', T),
    S('verse', 'Christmas bells', ['Golden bells go ding, ding, ding!', 'Silver bells go ring, ring, ring!', 'Hang one high and hang one low,', 'Hear them jingle as we go!']),
    S('verse', 'Colours and shapes', ['A round red ball goes on the tree,', 'A little blue bow for you and me!', 'A candy cane with stripes of white,', 'A snowflake sparkling in the light!']),
    S('chorus', 'Chorus', T),
    S('verse', 'Counting the lights', ["I'll switch the lights on, watch them glow!", 'One, two, three, in a little row!', 'Red and yellow, green and blue!', 'Ooh! Ahh!', 'Baby claps and giggles too!']),
    S('verse', 'Something is missing', ["Our tree looks lovely, don't you see?", "But something's missing from our tree!", 'A golden star! We know, we know!', 'Come, little baby, up we go!']),
    S('bridge', "Baby's magical moment", ["Here's your star, hold it with care,", "I'll lift you up, we're almost there!", 'Baby sets the star on top, so high!', 'Yay!', 'It shines like stars up in the sky!']),
    S('verse', 'A happy family', ['Come sit down, the tree is bright,', "Let's enjoy its lovely light.", "Baby smiles on Daddy's knee,", 'All together by the tree!']),
    S('chorus', 'Final chorus', T),
    S('outro', 'Outro', ['Little by little, watch it glow!']),
  ];
  const ep = await call('POST', '/api/episodes', {
    title: 'Little by Little, Watch It Glow!', language: 'en', target_duration: 203,
    theme: 'A family decorates the Christmas tree together; at the end Daddy lifts the one-year-old baby, who places the golden star on top.',
    learning_goals: 'Colours, shapes, counting to three, bell sounds, high and low, everyone can take part.',
    notes: 'Age 2–5. Cinematic family storytelling. Meshy: option B, about 160 credits, max 12 calls (approved 29 Nov 2026). Plan: projects/ep25-27-little-by-little/PLAN.md.',
  });
  const ly = await call('POST', `/api/episodes/${ep.id}/lyrics`, { title: ep.title, sections, source: 'manual' });
  Object.assign(state, { episode: ep.id, lyrics: ly.id, cards: {} }); console.log(state);
}
if (step === 'card' && !state.cards[arg]) {
  const d = CHARS[arg];
  const c = await call('POST', `/api/episodes/${state.episode}/cards`, { kind: 'character', name: `Glow ${arg}`, description: d.prompt });
  if (c.status === 'match') await call('POST', `/api/cards/${c.id}/new-design`);
  await call('PUT', `/api/cards/${c.id}`, { prompt: d.prompt, texture_prompt: d.texture, rig_type: 'biped' });
  state.cards[arg] = c.id; console.log(arg, c.id);
}
const nameOf = (id) => Object.keys(state.cards || {}).find((k) => state.cards[k] === +id);
if (step === 'plan') { const p = await call('POST', `/api/cards/${+arg}/meshy-plan`, { rig: true, rig_type: 'biped' }); console.log(p.prompt.length, p.pose, '\n' + p.prompt); }
if (step === 'preview') console.log((await call('POST', `/api/cards/${+arg}/meshy-preview`, { confirm: true, rig: true, rig_type: 'biped' }, { 'X-User-Action': 'preview-in-meshy' })).status);
if (step === 'generate') console.log((await call('POST', `/api/cards/${+arg}/generate`, { confirm: true, from_preview: true, rig: true, rig_type: 'biped', height_meters: CHARS[nameOf(arg)].height }, { 'X-User-Action': 'generate-in-meshy' })).status);
if (step === 'status') for (const c of await call('GET', `/api/episodes/${state.episode}/cards`)) console.log(c.id, c.name, c.status, c.preview?.image_path || '', c.model_path || '', c.error || '');
if (step === 'calls') { const r = await call('GET', '/api/meshy/calls'); console.log(r.count); for (const x of r.recent) if (x.method === 'POST' && x.episode_id === state.episode) console.log(x.ts, x.method, x.path, x.purpose, x.ref); }
fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
