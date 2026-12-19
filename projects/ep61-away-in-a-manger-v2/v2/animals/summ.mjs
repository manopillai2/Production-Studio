import fs from 'node:fs';
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).report;
for (const [k, a] of Object.entries(j.animals)) { console.log(k, 'on', a.onScreenFrames, JSON.stringify({ sole: [a.sole.p01, a.sole.min, a.sole.median, a.sole.p99, a.sole.max, a.sole.within1cm], lyingGap: [a.belly.min, a.belly.median, a.belly.max], slide: [a.slide.maxCm, a.slide.over1cm, a.slide.stances], head: [a.head.yawMin, a.head.yawMax, a.head.pitchMin, a.head.pitchMax, a.head.yawSpeedP50, a.head.yawSpeedP99, a.head.yawSpeedMax, a.head.atMax, a.head.stillFrac], br: a.breath }));
  console.log('  SOLE', JSON.stringify(a.sole.bad.slice(0, 12))); console.log('  GAP', JSON.stringify(a.belly.bad.slice(0, 12))); console.log('  SLIDE', JSON.stringify(a.slide.worst.slice(0, 6))); if (a.wall) console.log('  WALL', JSON.stringify(a.wall)); if (a.noseMinCm != null) console.log('  NOSEmin', a.noseMinCm); }
console.log(JSON.stringify(j.sync));
