import { pathToFileURL } from 'node:url';
const R = await import(pathToFileURL('client/src/engine/Hall50Routes11.js').href);
const names = ['auntie','teddy','pia','bo','noor','biscuit','mitten'];
for (const n of names) { const J = R.ST?.[n] ? null : null; }
console.log(Object.keys(R).join(' '));
