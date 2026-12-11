import { openPage, sleep } from '../../checks/cdp.mjs';
const t0=Date.now(); const pg = await openPage({ mods: 'stage2', w: 640, h: 360 }); console.log('open', (Date.now()-t0)/1000);
console.log(await pg.ev('JSON.stringify({ready:!!window.__ready, g2:!!window.__g2, errs:window.__errors})'));
pg.close(); process.exit(0);
