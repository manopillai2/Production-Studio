import fs from 'node:fs'; const base = process.argv[2] || 'mine/shotsC.json'; const S = JSON.parse(fs.readFileSync(base, 'utf8')); const F = JSON.parse(fs.readFileSync('shotfix2/builder.json', 'utf8'));
for (const [no, o] of Object.entries(F)) { const p = S[+no - 1]; if (o.toy) p.camera.toy = o.toy; if (o.lighting) p.lighting = { ...p.lighting, ...o.lighting }; }
fs.writeFileSync('mine/cur.json', JSON.stringify(S)); console.log('applied', Object.keys(F).length);
