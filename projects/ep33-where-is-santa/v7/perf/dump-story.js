(()=>{const G=window.__sceneEngine.glow;const c=G.story.cast;const o={};
const r=(x)=>typeof x==='number'?Math.round(x*100)/100:x;
for(const n of ['girl','boy','mommy','santa']){const s=c[n];o[n]={at:s.at,ry:s.ry,
moves:s.moves.map(m=>[r(m.t0),r(m.t1),m.to.map(r),r(m.ry),m.jump?'J':'',m.tiptoe?'T':'',m.step?'S':''].join(' ')),
look:s.look.map(k=>r(k.t)+':'+(Array.isArray(k.at)?k.at.join(','):k.at)+(k.d?'/'+k.d:'')),
mood:s.mood.map(k=>r(k.t)+':'+k.m),
hl:s.hands.l.map(k=>r(k.t)+':'+k.g+(k.to?'>'+k.to:'')+(k.j!==undefined?'#'+k.j:'')),
hr:s.hands.r.map(k=>r(k.t)+':'+k.g+(k.to?'>'+k.to:'')+(k.j!==undefined?'#'+k.j:'')),
kneel:s.kneel.map(k=>r(k.t)+':'+k.v),bounce:s.bounce,hide:s.hide};}
return o;})()
