import { engine, loadRose60Lab } from './harness.mjs';
const { cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
console.log(JSON.stringify(S.J.pup.walks.map(w=>({a:w.a,b:w.b,len:w.len}))));
