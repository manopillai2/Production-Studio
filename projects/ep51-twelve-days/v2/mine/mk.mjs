// builds shotfix2/builder.json from mine/fixes.js (export default {no: toy})
import fs from 'node:fs'; import F from './fixes.mjs';
const o = {}; for (const [no, v] of Object.entries(F)) o[no] = { toy: v.toy ?? v, note: v.note || 'builder' }; fs.writeFileSync('shotfix2/builder.json', JSON.stringify(o, null, 1)); console.log(Object.keys(o).length, 'fixes');
