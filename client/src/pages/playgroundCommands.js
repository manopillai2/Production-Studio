// Turns a typed request ("run, then jump twice and wave") into steps for the Playground. Plain functions, no 3D, no network.

// Moves that were made to be done on furniture or equipment: they work here, but there is nothing to sit on or hold.
export const NEEDS_PROPS = ['sit', 'sitRelax', 'lie', 'seesawRide', 'swingRide', 'merryRide', 'slideRide', 'climb', 'holdCup', 'sip', 'pat', 'tuck', 'holdKite', 'kickBall'];

// Everyday words a person uses, on top of each move's own words.
const EXTRA = {
  biped: { jump: ['jump', 'jumps', 'jumping'], wave: ['say hi', 'say hello', 'say bye', 'waving'], clap: ['claps', 'clapping'], dance: ['dancing'], sit: ['sit down'], lie: ['lie down'], frontKick: ['kick'], spin: ['spin around'], idle: ['relax'], nod: ['nod your head'], shake: ['shake your head', 'say no'] },
  quad: { jumpCatch: ['jump', 'jumps', 'jumping'], dogSit: ['sit', 'sit down'], pawRaise: ['paw', 'shake hands', 'shake paw', 'wave', 'say hi'], tailWag: ['wag', 'wag your tail'], rollOver: ['roll'], excitedHop: ['hop', 'hops', 'dance'], playBow: ['bow', 'play'], dogIdle: ['idle', 'relax', 'wait'], headTilt: ['tilt', 'listen'], sniff: ['sniff'] },
};

export const kindOk = (m, kind) => (kind === 'quad' ? !!m.quad : !m.quad);

const has = (text, phrase) => new RegExp(`(^|[^a-z])${phrase.replace(/[^a-z ]/g, '')}($|[^a-z])`).test(text);

/** The move a phrase asks for, for a biped or a four-legged character. The longest matching phrase wins. */
export function findMove(MOVES, text, kind) {
  let best = null, score = 0;
  for (const [id, m] of Object.entries(MOVES)) {
    if (!kindOk(m, kind)) continue;
    const extra = EXTRA[kind]?.[id] || [];
    for (const w of [...m.words, ...extra]) {
      const s = w.length + (extra.includes(w) ? 0.5 : 0); // an everyday word beats another move's equally long word
      if (s > score && has(text, w)) { best = id; score = s; }
    }
  }
  return best;
}

const NUMBERS = { once: 1, one: 1, twice: 2, two: 2, thrice: 3, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
export function findCount(text) {
  const m = text.match(/\b(\d+|once|twice|thrice|one|two|three|four|five|six|seven|eight|nine|ten)\b/);
  return m ? NUMBERS[m[1]] ?? Number(m[1]) : null;
}

// Facial expressions, most specific first.
const FACE_WORDS = [
  ['lookLeft', /\b(eyes|look) (to the )?left\b/], ['lookRight', /\b(eyes|look) (to the )?right\b/], ['lookUp', /\beyes up\b/], ['lookDown', /\beyes down\b|\blook down\b/],
  ['closed', /\b(close|shut)( your| his)? eyes\b|\beyes (closed|shut)\b/], ['cry', /\bcry(ing)?\b|\bcries\b|\btears\b/], ['laugh', /\blaugh\w*|\bgiggl\w*|\bhaha\w*/],
  ['silly', /\bsilly\b|\btongue\b|\bfunny face\b/], ['wink', /\bwink\w*/], ['blink', /\bblink\w*/], ['sleepy', /\bsleepy\b|\btired\b|\bdrowsy\b/],
  ['surprised', /\bsurpris\w*|\bshocked\b|\bwow\b|\bamazed\b/], ['scared', /\bscared\b|\bafraid\b|\bfrightened\b/], ['angry', /\bangry\b|\bmad\b|\bcross\b|\bgrumpy\b/],
  ['sad', /\bsad\b|\bunhappy\b|\bupset\b|\bfrown\w*/], ['shy', /\bshy\b|\bblush\w*/], ['think', /\bthink\w*|\bconfused\b/], ['sing', /\bsing\w*|\bsong\b/],
  ['talk', /\btalk\w*|\bspeak\w*|\bsay something\b|\bchat\w*/], ['happy', /\bsmil\w*|\bhappy\b|\bhappily\b|\bglad\b|\bgrin\w*/], ['neutral', /\bnormal\b|\bneutral\b|\bno expression\b/],
];
const FILLER = /\b(look|looks|looking|be|being|make|show|do|a|an|the|face|faces|please|your|his|you|can|me|for|now|expression|while|with|is|very|so|and|dog|puppy|pup|boy|him|both|feel|feeling|song|stick|out|big|little)\b/g;

/**
 * Split a request into steps. "then" and commas make a new clause; "and"/"while" keep things together, so an expression
 * in a clause is worn during that clause's action. `who` is null when nobody is named (the page's selection is used).
 * `findAct` recognises the pretend-play acts.
 */
export function parseRequest(text, findAct = () => null) {
  const clean = String(text || '').toLowerCase().replace(/[!?.]/g, ' ')
    .replace(/\b(through|threw|trow)\b(?=[^,;]*\bball\b)/g, 'throw') // a common slip of the keyboard
    .replace(/\b(throw|toss)\b([^,;]*?)\s+(?:and|then)\s+catch(?:es)?(?:\s+(?:it|that|the ball))?\b/g, 'throw catch$2');
  let who = null;
  const steps = [];
  for (const clause of clean.split(/\bthen\b|[,;]/)) {
    const actions = [], faces = [];
    for (const part of clause.split(/\band\b|\bwhile\b/).map((x) => x.trim()).filter(Boolean)) {
      if (/\b(both|everyone|together|you two)\b/.test(part)) who = 'both';
      else if (/\b(dog|puppy|pup|doggy)\b/.test(part)) who = /\bboy\b/.test(part) && !/\bfollow\b/.test(part) ? 'both' : 'dog';
      else if (/\b(boy|him)\b/.test(part) && !/\bfollow\b/.test(part)) who = 'boy';
      let p = part, face = null;
      if (!findAct(p)) {
        const hit = FACE_WORDS.find(([, re]) => re.test(p));
        if (hit) { face = hit[0]; faces.push({ who, face }); p = p.replace(new RegExp(hit[1].source, 'g'), ' ').replace(FILLER, ' ').trim(); if (!p) continue; }
      }
      const step = { who, text: p, count: findCount(p), optional: !!face };
      const gait = /\b(run|runs|running|race|sprint)\b/.test(p) ? 'run' : 'walk';
      const act = findAct(p);
      const dir = p.match(/\b(?:go|walk|run|move)\b.*?\b(left|right|back|away|forward|middle|centre|center)\b/);
      if (/\b(stop|halt|freeze|stay|enough)\b/.test(p)) actions.push({ ...step, type: 'stop' });
      else if (act) actions.push({ ...step, type: 'act', act });
      else if (/\bfollow\b/.test(p)) actions.push({ ...step, type: 'follow', who: 'dog' });
      else if (/\bturn (a)?round\b|\bturn back\b/.test(p)) actions.push({ ...step, type: 'turn' });
      else if (/\bcome\b/.test(p)) actions.push({ ...step, type: 'go', gait, to: 'front' });
      else if (dir) actions.push({ ...step, type: 'go', gait, to: { left: 'left', right: 'right', back: 'back', away: 'back', forward: 'front' }[dir[1]] || 'middle' });
      else if (/\b(walk|walks|walking|stroll|run|runs|running|race|sprint)\b/.test(p)) actions.push({ ...step, type: 'laps', gait });
      else actions.push({ ...step, type: 'move' });
    }
    if (faces.length && actions.length) actions[0].face = faces[faces.length - 1].face;
    else for (const f of faces) actions.push({ who: f.who, type: 'face', face: f.face, text: f.face, count: null });
    steps.push(...actions);
  }
  return steps;
}
