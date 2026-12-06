import { DatabaseSync } from 'node:sqlite';
const BASE='http://localhost:5175';
const snap = new DatabaseSync('C:/Users/manop/Desktop/Projects/Bunny Meadow/backup-from-old-laptop/database/studio-snapshot.sqlite',{readOnly:true});
const live = new DatabaseSync('C:/Users/manop/Desktop/Projects/Bunny Meadow/storage/studio.sqlite');
live.exec('PRAGMA busy_timeout=8000');
const ins=(db,t,row)=>{const c=Object.keys(row);db.prepare(`INSERT INTO ${t}(${c.join(',')}) VALUES(${c.map(()=>'?').join(',')})`).run(...c.map(k=>row[k]));};
// 1 import Santa item + locked version
if(!live.prepare('select id from items where id=124').get()){ ins(live,'items',snap.prepare('select * from items where id=124').get()); ins(live,'item_versions',snap.prepare('select * from item_versions where id=131').get()); console.log('imported Santa'); }
const j=async(m,u,b)=>{const r=await fetch(BASE+u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});const t=await r.text();if(!r.ok)throw new Error(m+u+' '+t.slice(0,300));return JSON.parse(t||'null');};
const ep0=snap.prepare('select * from episodes where id=42').get();
const ep=await j('POST','/api/episodes',{title:'Where Is Santa? (Version 5 - Studio Quality)',language:'en',theme:'Where is Santa? A snowy-night search: footprints, red hat and black boots, reindeer ears, a red mitten.',learning_goals:'Look for clues, guess, and discover: footprints, hat, boots, ears, mitten.',target_duration:144,cast:[{item_id:124},{item_id:121},{item_id:123},{item_id:122}]});
const id=ep.id; console.log('episode',id);
// 2 song
const buf=await (await import('node:fs/promises')).readFile('C:/Users/manop/Desktop/Projects/Bunny Meadow/backup-from-old-laptop/songs/ep33/1796087630750-Where_Is_Santa.mp3');
const fd=new FormData(); fd.append('category','song'); fd.append('files',new Blob([buf],{type:'audio/mpeg'}),'1796087630750-Where_Is_Santa.mp3');
const up=await (await fetch(`${BASE}/api/episodes/${id}/audio`,{method:'POST',body:fd})).json(); const aid=up[0].id; console.log('audio',aid,up[0].duration);
await j('POST',`/api/assets/${aid}/approve`,{}); await j('POST',`/api/episodes/${id}/master`,{asset_id:aid});
// 3 lyrics + timing
const sections=JSON.parse(snap.prepare('select sections from lyrics where id=57').get().sections);
const ly=await j('POST',`/api/episodes/${id}/lyrics`,{title:'Where Is Santa? (approved)',sections,source:'import'});
await j('POST',`/api/lyrics/${ly.id}/approve`,{});
const t=JSON.parse(ep0.timing);
await j('PUT',`/api/episodes/${id}/timing`,{lines:t.lines.map(l=>({i:l.i,start:l.start,end:l.end}))});
await j('POST',`/api/episodes/${id}/timing/approve`,{});
// 4 cards copy (Santa, Mommy, Girl, Boy, Reindeer)
const cols=Object.keys(snap.prepare('select * from asset_cards limit 1').get()).filter(c=>c!=='id');
const map={};
for(const cid of [185,186,187,188,189]){const r=snap.prepare('select * from asset_cards where id=?').get(cid); delete r.id; r.episode_id=id; r.job_id=null; r.revision_id=null;
  const c=Object.keys(r); const res=live.prepare(`INSERT INTO asset_cards(${c.join(',')}) VALUES(${c.map(()=>'?').join(',')})`).run(...c.map(k=>r[k])); map[cid]=Number(res.lastInsertRowid);}
console.log('cards',map);
// 5 look
const look={watermark:true,lettering:'brand',sky:'storybook',clouds:'none',hills:'none',trees:'none',dressing:'none',transition:'cut',river:'none',houses:'none',wind:'calm',birds:'none',detail:'focus',title_text:'Where Is Santa?',end_text:'Merry Christmas!',hq:true,end_seconds:3.4,title_seconds:4};
await j('PUT',`/api/episodes/${id}/look`,look);
console.log(JSON.stringify(live.prepare('select id,number,title,master_audio_id,approved_lyrics_id,look from episodes where id=?').get(id)));
