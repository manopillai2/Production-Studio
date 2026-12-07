// Draws a thumbnail-only Christmas tree (transparent 1920x1080 PNG, rendered at 2x) in the Bunny Meadow cartoon style, to be placed over a film frame
// by thumbnail-style.mjs --tree <png>. usage: node tools/render/thumbnail-tree.mjs <out.png> [--cx 1560] [--tip 345] [--base 1010] [--half 345] [--seed 7]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { CHROME } from '../browser-path.mjs';
const a = process.argv.slice(2); const OUT = a[0]; if (!OUT) { console.error('usage: thumbnail-tree.mjs <out.png> [--cx --tip --base --half --seed]'); process.exit(2); }
const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : Number(a[i + 1]); };
const P = { cx: opt('cx', 1555), tip: opt('tip', 380), base: opt('base', 1005), half: opt('half', 350), seed: opt('seed', 7), bulge: opt('bulge', 0.62) };
const html = `<!doctype html><meta charset=utf8><style>html,body{margin:0;background:transparent}canvas{display:block}</style><canvas id=c width=1920 height=1080></canvas><script>
const P=${JSON.stringify(P)}; const c=document.getElementById('c'),x=c.getContext('2d');
let s=P.seed*9301+49297; const R=()=>{s=(s*9301+49297)%233280;return s/233280;}; const L=(a,b,t)=>a+(b-a)*t;
const {cx,tip,base,half}=P; const H=base-tip;
const hw=(y)=>half*Math.pow(Math.max(0,Math.min(1,(y-tip)/H)),P.bulge)*0.98+4; // half width of the cone at y
// ---- trunk + skirt behind
x.fillStyle='#6B3F22'; x.fillRect(cx-30,base-40,60,90);
// ---- boughs: tiers from the top; each tier = rows of drooping boughs, back to front
const tiers=[[0,.24],[.14,.42],[.30,.62],[.48,.80],[.66,1.0]];
function bough(px,py,rx,ry,rot,light){
  x.save(); x.translate(px,py); x.rotate(rot);
  x.fillStyle='rgba(8,45,24,.55)'; x.beginPath(); x.ellipse(0,ry*.55,rx*1.02,ry*1.0,0,0,7); x.fill();
  const g=x.createLinearGradient(0,-ry,0,ry); g.addColorStop(0,light?'#5FD068':'#4DBE5C'); g.addColorStop(.55,'#2C9A48'); g.addColorStop(1,'#16703A');
  x.fillStyle=g; x.beginPath(); x.ellipse(0,0,rx,ry,0,0,7); x.fill();
  x.strokeStyle='rgba(190,255,190,.55)'; x.lineWidth=3; x.lineCap='round'; x.beginPath(); x.ellipse(0,0,rx*.9,ry*.8,0,Math.PI*1.12,Math.PI*1.88); x.stroke();
  x.strokeStyle='rgba(10,70,30,.35)'; x.lineWidth=2; for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(i*rx*.28,-ry*.1);x.lineTo(i*rx*.34,ry*.7);x.stroke();}
  x.restore();
}
for(const [a0,a1] of tiers){
  const yT=tip+H*a0, yB=tip+H*a1; const rows=9;
  for(let r=0;r<rows;r++){ const f=r/(rows-1); const y=L(yT+30,yB,f); const w=hw(y)*(a1>.9?1:1)*(0.55+0.45*(f))+6;
    const n=Math.max(2,Math.round(w/34)); for(let i=0;i<n;i++){ const u=(i+.5)/n*2-1; const px=cx+u*w+(R()-.5)*14; const py=y+Math.abs(u)*22+(R()-.5)*8;
      bough(px,py,44+R()*14,24+R()*8,u*0.55+(R()-.5)*.15,f<.5); } }
}
// final bottom skirt of the lowest boughs so the base is full
for(let i=0;i<14;i++){const u=i/13*2-1; bough(cx+u*(half-10),base-18+Math.abs(u)*10,52,28,u*0.5,false);}
// ---- gold bead garlands (swags) between the edges
function swag(y,halfW,sag){x.fillStyle='#F4B93A'; for(let i=0;i<=46;i++){const t=i/46; const px=cx-halfW+2*halfW*t; const py=y+Math.sin(Math.PI*t)*sag+ (t<.5?t:1-t)*10;
  const g=x.createRadialGradient(px-2,py-2,1,px,py,8); g.addColorStop(0,'#FFF3B0'); g.addColorStop(1,'#E69A1E'); x.fillStyle=g; x.beginPath(); x.arc(px,py,8,0,7); x.fill();}}
swag(tip+H*.30,hw(tip+H*.30)-14,34); swag(tip+H*.52,hw(tip+H*.52)-18,44); swag(tip+H*.74,hw(tip+H*.74)-22,52); swag(tip+H*.92,hw(tip+H*.92)-26,56);
// ---- glowing lights
const cols=['#FFE27A','#FF6A5A','#6AD0FF','#9DFF8A','#FFB347'];
for(let i=0;i<46;i++){ const y=tip+60+R()*(H-90); const w=hw(y)-24; const px=cx+(R()*2-1)*w; const col=cols[i%5];
  const g=x.createRadialGradient(px,y,1,px,y,26); g.addColorStop(0,'rgba(255,255,255,.95)'); g.addColorStop(.25,col); g.addColorStop(1,'rgba(255,220,120,0)'); x.fillStyle=g; x.beginPath(); x.arc(px,y,26,0,7); x.fill(); }
// ---- baubles
function ball(px,py,r,col){ x.fillStyle='rgba(0,0,0,.18)'; x.beginPath(); x.arc(px+3,py+5,r,0,7); x.fill();
  const g=x.createRadialGradient(px-r*.35,py-r*.4,r*.1,px,py,r); g.addColorStop(0,'#fff'); g.addColorStop(.18,col[0]); g.addColorStop(1,col[1]); x.fillStyle=g; x.beginPath(); x.arc(px,py,r,0,7); x.fill();
  x.fillStyle='#E8B64A'; x.fillRect(px-r*.22,py-r-7,r*.44,9); x.strokeStyle='#E8B64A'; x.lineWidth=3; x.beginPath(); x.arc(px,py-r-12,6,0,7); x.stroke(); }
const B=[['#FF5A5A','#C4101F'],['#FFD34D','#D98A00'],['#5AA8FF','#1F4FC4'],['#FFFFFF','#C9CFE0'],['#FF5A5A','#C4101F']];
const spots=[[.22,-.5,22],[.28,.45,20],[.40,-.2,24],[.45,.62,22],[.55,-.7,24],[.60,.15,26],[.68,.7,22],[.72,-.35,26],[.80,.4,24],[.84,-.75,26],[.90,.05,28],[.92,.78,22],[.62,-.05,20]];
spots.forEach(([f,u,r],i)=>{const y=tip+H*f+20; const px=cx+u*(hw(y)-34); ball(px,y+r,r,B[i%5]);});
// ---- candy cane
(function(){ const px=cx-hw(tip+H*.58)+90, py=tip+H*.5; x.lineCap='round';
  x.strokeStyle='#fff'; x.lineWidth=20; x.beginPath(); x.moveTo(px,py+110); x.lineTo(px,py); x.arc(px+28,py,28,Math.PI,0); x.stroke();
  x.strokeStyle='#E3112B'; x.lineWidth=20; x.setLineDash([14,18]); x.beginPath(); x.moveTo(px,py+110); x.lineTo(px,py); x.arc(px+28,py,28,Math.PI,0); x.stroke(); x.setLineDash([]); })();
// ---- bows
function bow(px,py,sz,col,dark){ x.save(); x.translate(px,py);
  const loop=(sgn)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(sgn*sz*.9,-sz*.9,sgn*sz*1.5,sz*.1,sgn*sz*.35,sz*.25); x.closePath(); x.fill(); x.strokeStyle=dark; x.lineWidth=3; x.stroke(); };
  loop(-1); loop(1);
  x.fillStyle=col; x.beginPath(); x.moveTo(-sz*.15,sz*.1); x.lineTo(-sz*.55,sz*1.0); x.lineTo(-sz*.2,sz*.85); x.lineTo(0,sz*1.05); x.lineTo(sz*.2,sz*.85); x.lineTo(sz*.55,sz*1.0); x.lineTo(sz*.15,sz*.1); x.closePath(); x.fill(); x.strokeStyle=dark; x.stroke();
  const g=x.createRadialGradient(-4,-4,2,0,0,sz*.3); g.addColorStop(0,'#fff'); g.addColorStop(.3,col); g.addColorStop(1,dark); x.fillStyle=g; x.beginPath(); x.arc(0,0,sz*.26,0,7); x.fill(); x.restore(); }
bow(cx-hw(tip+H*.84)+120,tip+H*.84,70,'#E3112B','#8E0C1A'); bow(cx+30,tip+H*.90,82,'#2C6BFF','#143A9A'); bow(cx+hw(tip+H*.80)-140,tip+H*.8,58,'#E3112B','#8E0C1A');
// ---- tree skirt + gifts
x.fillStyle='#B80F22'; x.beginPath(); x.ellipse(cx,base+14,half*0.8,40,0,0,7); x.fill(); x.fillStyle='#fff'; x.beginPath(); x.ellipse(cx,base+26,half*0.82,30,0,0,Math.PI); x.fill();
function gift(px,py,w,h,col,rib){ x.fillStyle='rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(px+w/2,py+h,w*.62,12,0,0,7); x.fill(); x.fillStyle=col; x.fillRect(px,py,w,h); x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(px,py,w*.22,h);
  x.fillStyle=rib; x.fillRect(px+w*.43,py,w*.14,h); x.fillRect(px,py+h*.38,w,h*.14); bow(px+w/2,py-4,w*.28,rib,'#7A5A00'); }
gift(cx-half*0.98,base-30,110,92,'#7A4BD8','#FFD34D'); gift(cx+half*0.5,base-6,104,80,'#12A37A','#FF5A5A'); gift(cx-half*0.45,base+8,90,66,'#2C6BFF','#FFFFFF');
// ---- star with glow on top
(function(){ const sx=cx, sy=tip-40, R1=66, R2=30;
  let g=x.createRadialGradient(sx,sy,10,sx,sy,170); g.addColorStop(0,'rgba(255,240,170,.9)'); g.addColorStop(1,'rgba(255,220,100,0)'); x.fillStyle=g; x.beginPath(); x.arc(sx,sy,170,0,7); x.fill();
  x.beginPath(); for(let i=0;i<10;i++){const r=i%2?R2:R1; const an=-Math.PI/2+i*Math.PI/5; x.lineTo(sx+Math.cos(an)*r,sy+Math.sin(an)*r);} x.closePath();
  g=x.createLinearGradient(sx,sy-R1,sx,sy+R1); g.addColorStop(0,'#FFF4A8'); g.addColorStop(.5,'#FFC62E'); g.addColorStop(1,'#E8920E'); x.fillStyle=g; x.lineJoin='round'; x.lineWidth=14; x.strokeStyle='#FFC62E'; x.stroke(); x.fill();
  x.strokeStyle='rgba(255,255,255,.85)'; x.lineWidth=4; x.stroke(); })();
</script>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-')); const f = path.join(dir, 't.html'); fs.writeFileSync(f, html);
const r = spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', '--force-device-scale-factor=2', '--window-size=1920,1080', `--screenshot=${path.resolve(OUT)}`, 'file:///' + f.replace(/\\/g, '/')], { encoding: 'utf8' });
fs.rmSync(dir, { recursive: true, force: true });
if (!fs.existsSync(OUT)) { console.error(r.stderr?.slice(0, 500)); process.exit(1); } console.log('wrote', OUT);
