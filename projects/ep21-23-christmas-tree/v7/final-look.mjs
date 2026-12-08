// Channel look for the 4K final (user, 7 Dec 2026: "update the intro and outro cards and proceed with 4K"). Run after direction.mjs.
const B = process.env.STUDIO_URL || 'http://localhost:5175';
const look = { sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'few', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', karaoke: true, fade_in_out: false,
  watermark: true, lettering: 'brand', title_card: true, title_text: 'What’s Beneath the Christmas Tree?', title_seconds: 4.0, end_card: true, end_text: 'Merry Christmas!', end_seconds: 3.4 };
const r = await fetch(`${B}/api/episodes/39/look`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(look) });
console.log(r.status, JSON.stringify((await (await fetch(`${B}/api/episodes/39/scene`)).json()).look));
