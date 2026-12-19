import fs from 'fs';
// usage: node setlens.mjs '5.78:{...}' ...  (replaces or appends LENS entries)
let s=fs.readFileSync(new URL('../direction.mjs',import.meta.url),'utf8');
for(const a of process.argv.slice(2)){const i=a.indexOf(':');const k=a.slice(0,i),v=a.slice(i+1);
 const re=new RegExp("\\n  "+k.replace('.','\\.')+": \\{[^\\n]*\\},");
 if(re.test(s)) s=s.replace(re,"\n  "+k+": "+v+","); else s=s.replace("\n  198.88: {","\n  "+k+": "+v+",\n  198.88: {");}
fs.writeFileSync(new URL('../direction.mjs',import.meta.url),s);
