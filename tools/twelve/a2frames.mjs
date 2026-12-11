// builds a frames.json of close stills around the animals: node tools/twelve/a2frames.mjs <set> > frames.json
const D = Math.PI / 180; const set = process.argv[2] || 'a';
const mk = (name, t, c, d, az, el = 12, fov = 32) => { const x = c[0] + d * Math.sin(az * D) * Math.cos(el * D), y = c[1] + d * Math.sin(el * D), z = c[2] + d * Math.cos(az * D) * Math.cos(el * D); return { name, t, cam: [x, y, z, c[0], c[1], c[2], fov] }; };
const S = {
  a: [[ 'partridge', 20.5, [-2.4, 1.78, 10.4], 0.75], ['dove', 60, [0.2, 1.62, 8.45], 0.95], ['hen', 40, [5.3, 0.22, 11.4], 0.95], ['colly', 60, [5.4, 0.95, 6.7], 0.95], ['biscuitBow', 64.8, [3.3, 0.22, 11.4], 0.8], ['biscuitSleep', 10, [-7.0, 0.15, 13.0], 0.8]],
  b: [['goose', 80.8, [-7.0, 1.25, -3.6], 1.5], ['swan', 125, [7.0, 2.3, -8.8], 2.4], ['cow', 60, [-10.3, 4.1, -15.0], 2.2], ['biscuitCarry', 129.2, [-4.4, 0.3, 17.2], 0.9], ['biscuitRail', 299.8, [3.5, 0.4, 12.3], 1.0], ['biscuitSad', 180, [-9.0, 0.25, 14.6], 0.8]],
};
const out = []; for (const [n, t, c, d] of S[set]) for (const az of [0, 70, 150, 250]) out.push(mk(`${n}_${az}`, t, c, d, az));
console.log(JSON.stringify(out));
