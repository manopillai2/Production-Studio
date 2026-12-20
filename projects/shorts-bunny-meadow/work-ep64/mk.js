const fs=require('fs');const s=fs.readFileSync('work-ep64/frame.out','utf8');const j=JSON.parse(s.slice(s.indexOf('\n{',s.indexOf('engine ready'))+1,s.lastIndexOf('}')+1));
const cl=(v,a,b)=>+Math.min(b,Math.max(a,v)).toFixed(3);const F={};
for(const[k,rows]of Object.entries(j)){const box=r=>Object.entries(r).filter(([n,p])=>p[0]>-0.02&&p[0]<1.02&&p[1]<0.98).map(([,p])=>p);
const xs=rows.map(box).filter(b=>b.length);if(!xs.length){F[k]=[0.5,0.5,0.55];continue;}
const c=b=>(Math.min(...b.map(p=>p[0]))+Math.max(...b.map(p=>p[0])))/2;const span=Math.max(...xs.map(b=>Math.max(...b.map(p=>p[0]))-Math.min(...b.map(p=>p[0]))))+0.17;
const ys=xs.flat().map(p=>p[1]);const y=ys.reduce((a,b)=>a+b,0)/ys.length;const z=cl(0.316/span,0.48,1.05);const cy=cl(y,0.46,0.6);
F[k]=[cl(c(xs[0]),0.15,0.85),cl(c(xs.at(-1)),0.15,0.85),z,cy];}
Object.assign(F,{5:[0.3,0.4,0.55,0.55],31:[0.55,0.55,0.75,0.52],34:[0.55,0.55,0.55,0.48],43:[0.62,0.62,0.55,0.45],45:[0.45,0.5,0.5,0.52],46:[0.48,0.48,0.8,0.55]});
const S=(id,slug,title,a,b)=>({id,slug,title,badge:'',segments:[[a,b]],film_start:+(a+5).toFixed(2),film_end:+(b+5).toFixed(2)});
const cfg={film:'twinkle-twinkle',episode:64,introOffset:0,source_srt:'storage/media/exports/episode-64/final/Twinkle-Twinkle-4K.srt',audio:'storage/media/exports/episode-64/final/Twinkle-Twinkle-4K.mp4',
note:'segments are SCENE seconds (film = scene + 5); previews only, 540x960',framing:F,shorts:[
S(1,'close-your-eyes','Close Your Eyes, Little Dear',162.36,179.88),S(2,'baby-bunny-cozy-bed','Baby Bunny Cozy Bed',75.5,92.42),S(3,'goodnight-happy-day','A Happy Day Goodnight',218.08,237.04),S(4,'twinkle-little-star','Twinkle Twinkle Little Star',11.44,29.44),S(5,'one-by-one-count','One by One, Count the Lights',126.64,144.42)]};
fs.writeFileSync('shorts-ep64.json',JSON.stringify(cfg,null,1));
let b=fs.readFileSync('build-ep60.mjs','utf8');const rep=(a,c)=>{if(!b.includes(a))throw new Error('missing '+a);b=b.replace(a,c)};
rep("if (EP !== 60) throw new Error('first argument: 60');","if (EP !== 64) throw new Error('first argument: 64');");
b=b.replace(/^\/\/ Ep 60[^\n]*\n/,'// Ep 64 Twinkle Twinkle Shorts (copy of build-ep60.mjs).\n');
fs.writeFileSync('build-ep64.mjs',b);console.log(Object.entries(F).map(([k,v])=>k+':'+v.join(',')).join(' | '));
