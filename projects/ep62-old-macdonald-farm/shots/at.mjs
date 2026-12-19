import fs from 'fs';
const D=JSON.parse(fs.readFileSync(new URL('./positions62.json',import.meta.url)));
const t=+process.argv[2];const names=process.argv.slice(3);
let best=D.frames.reduce((a,f)=>Math.abs(f[0]-t)<Math.abs(a[0]-t)?f:a);
for(const n of (names.length?names:Object.keys(best[1]))){const v=best[1][n];if(v)console.log(n,v.slice(0,6).map(x=>typeof x=='number'?+x.toFixed(2):x).join(' '));}
