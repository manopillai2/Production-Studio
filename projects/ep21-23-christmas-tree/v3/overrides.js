// ======================= VERSION 3 · performances and framing =======================
// Different feelings for the two characters, timed per shot: [mood, from, seconds] (seconds in the shot).
const FEEL = {
  'Leo gazes up at the glowing tree': { leo: [['wonder', 0, 1.6], ['playful', 1.7, 0.7], ['excitement', 2.4]] },
  'What’s beneath the Christmas tree?': { leo: [['curious', 0.2, 2.2], ['wonder', 2.4]], mom: [['happy', 0, 1.8], ['curious', 1.8]] },
  'Shake the box': { leo: [['curious', 0, 1.4], ['playful', 1.4, 1.2], ['excitement', 2.6]], mom: [['affection', 0, 1.8], ['happy', 1.8]] },
  'Hear that jingle?': { leo: [['curious', 0, 0.8], ['surprise', 0.8, 0.9], ['wonder', 1.7]], mom: [['anticipation', 0.3]] },
  'Can you tell? (his wondering face)': { leo: [['confusion', 0, 1.2], ['curious', 1.2]] },
  'Lift the lid… (anticipation)': { leo: [['anticipation', 0, 1.4], ['wonder', 1.4]] },
  'A silver bell!': { leo: [['surprise', 0, 0.9], ['excitement', 0.9, 1.2], ['laugh', 2.1]], mom: [['wonder', 0, 1.1], ['happy', 1.1]] },
  'Sway left, sway right (front, to copy)': { leo: [['happy', 0, 1.8], ['playful', 1.8, 0.9], ['happy', 2.7]], mom: [['calm', 0, 1.2], ['happy', 1.2]] },
  'Ring your bell (Leo and the bell)': { leo: [['curious', 0, 1.1], ['excitement', 1.1, 1.2], ['laugh', 2.3]] },
  'Sway again (from the side of the tree)': { leo: [['laugh', 0.6, 1.2], ['happy', 1.8]], mom: [['affection', 0.4]] },
  'Ring your bell on Christmas night (low, up to the star)': { leo: [['happy', 0, 1.2], ['wonder', 1.2, 1.0], ['excitement', 2.2]], mom: [['affection', 0, 1.6], ['happy', 1.6]] },
  'Look, another present! (the camera follows him)': { leo: [['surprise', 0.3, 0.9], ['wonder', 1.2]] },
  'What’s beneath the tree? (over the blue box)': { leo: [['happy', 0, 1.6], ['curious', 1.6]], mom: [['curious', 0.4, 2], ['happy', 2.4]] },
  'Shake the blue box': { leo: [['anticipation', 0, 1.2], ['excitement', 1.2]], mom: [['happy', 0, 1.4], ['playful', 1.4]] },
  'Hear that rattle? (ear to the box)': { leo: [['curious', 0, 0.8], ['surprise', 0.8, 0.8], ['wonder', 1.6]] },
  'What’s inside? (Mommy wonders too)': { leo: [['confusion', 0, 1.2], ['curious', 1.2]], mom: [['wonder', 0.2, 1.4], ['anticipation', 1.6]] },
  'One toy… (the lid opens)': { leo: [['anticipation', 0, 0.9], ['wonder', 0.9]] },
  '…train! Let’s take a ride': { leo: [['surprise', 0, 0.8], ['excitement', 0.8, 1.2], ['laugh', 2.0]], mom: [['happy', 0, 1.4], ['affection', 1.4]] },
  'Lean to the left, lean to the right': { leo: [['happy', 0, 1.6], ['excitement', 1.6]], mom: [['happy', 0.3]] },
  'Lean again (Leo, close)': { leo: [['playful', 0, 1.2], ['laugh', 1.2]] },
  'Shh… what is that sound?': { leo: [['surprise', 0.2, 0.8], ['curious', 1.0]] },
  'What’s beneath the tree? (3)': { leo: [['curious', 0, 2.2], ['wonder', 2.2]], mom: [['anticipation', 0.3, 1.8], ['happy', 2.1]] },
  'Peek around… (tip-toe with him)': { leo: [['anticipation', 0]] },
  'Stroke the kitten’s silky fur': { leo: [['wonder', 0, 1.0], ['affection', 1.0, 1.4], ['happy', 2.4]] },
  'Rock to the left, rock to the right': { leo: [['happy', 0, 1.8], ['affection', 1.8]], mom: [['affection', 0.2]] },
  'Sleepy kitten, sweet goodnight (nodding off)': { leo: [['affection', 0, 1.6], ['calm', 1.6]] },
  'Rock gently (closer, from the side)': { leo: [['calm', 0, 1.8], ['sleepy', 1.8]], mom: [['affection', 0.3, 2], ['calm', 2.3]] },
  'Sweet goodnight': { leo: [['sleepy', 0]], mom: [['affection', 0, 2.2], ['happy', 2.2]] },
  'Goodnight, Christmas': { leo: [['asleep', 0]], mom: [['affection', 0, 3], ['calm', 3]] },
};
const isPerson = (a) => !!a.toon;
const missing = Object.keys(FEEL).filter((t) => !shots.some((s) => s.title === t));
if (missing.length) throw new Error('unknown shot titles: ' + missing.join(' | '));
for (const s of shots) {
  const names = s.actors.map((a) => (a.toon === 'mira' ? 'mom' : a.toon === 'leo' ? 'leo' : null));
  s.actors.forEach((a, i) => { const f = FEEL[s.title]?.[names[i]]; if (f) a.mood = mood(...f); });
  // both heads (hats are taller now) stay inside every camera key of a two-person shot
  const people = s.actors.map((a, i) => (isPerson(a) ? i : -1)).filter((i) => i >= 0);
  if (people.length > 1) for (const k of s.camera.keys) for (const i of people) k.fit = [...k.fit, { a: i, h: 1.1 }, { a: i, h: 0.8, d: [-0.3, 0, 0] }, { a: i, h: 0.8, d: [0.3, 0, 0] }];
}
// version 3 set and kitten: richer room, tree ornaments, closed train sides, a kitten that breathes, blinks and flicks its ears
for (const s of shots) {
  for (const e of s.setting.equipment) {
    if (e.type === 'xroom') e.detail = 2;
    if (e.type === 'treelights') e.baubles = 22;
    if (e.type === 'train') { e.skirt = true; if (e.path && !e.path[0].ry) e.puffs = false; }
    if (e.type === 'xroom') e.fire = 2.0;
  }
  for (const a of s.actors) if (a.card_id === 99) a.alive = /purr|Stroke/i.test(s.title) ? 'purr' : true;
}
// natural skin: less orange warmth than version 2
for (const s of shots) { const gr = s.lighting?.grade; if (gr) { gr.temp = Math.min(0, (gr.temp ?? 0) - 0.045); gr.exposure = Math.min(gr.exposure ?? 1.1, 1.08); } }
// faces toward the viewer (from the version 3 contact sheet) and gift boxes held below the chin
for (const s of shots) {
  const girl = s.actors.find((a) => a.toon === 'mira'), boy = s.actors.find((a) => a.toon === 'leo');
  const L = s.actors.indexOf(boy), K9 = s.actors.findIndex((a) => a.card_id === 99); // gaze targets are actor numbers here
  if (/^What’s beneath/.test(s.title) && girl) { girl.rot = [0, 0.15, 0]; girl.gaze = look([L, 0], ['front', 1.6]); }
  if (/jingle|Can you tell|rattle|inside/.test(s.title)) for (const e of s.setting.equipment) for (const c of e.carry || []) c.y = r2(c.y - 0.1);
  if (/^Ride the train/.test(s.title)) boy.gaze = look(['front', 0]);
  if (s.title === 'Stroke the kitten’s silky fur') { boy.rot = [0, -0.5, 0]; boy.gaze = look([K9, 0], ['front', 1.5]); }
}
// guard: a name left in a gaze list breaks the character's pose
for (const s of shots) for (const a of s.actors) for (const k of a.gaze || []) if (typeof k.to === 'string' && k.to !== 'front') throw new Error(`gaze target "${k.to}" in ${s.title}`);
{ const s = shots.find((x) => x.title === 'Hear that jingle?'); const girl = s.actors.find((a) => a.toon === 'mira'); girl.rot = [0, -0.3, 0]; girl.gaze = look(['front', 0]); } // her face stays visible
