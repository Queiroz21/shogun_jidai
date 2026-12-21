import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh, client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error('Falha na autenticação Firebase.');
const js = x => !x ? undefined : 'stringValue' in x ? x.stringValue : 'integerValue' in x ? Number(x.integerValue) : 'doubleValue' in x ? x.doubleValue : 'booleanValue' in x ? x.booleanValue : 'arrayValue' in x ? (x.arrayValue.values || []).map(js) : 'mapValue' in x ? Object.fromEntries(Object.entries(x.mapValue.fields || {}).map(([k,v]) => [k,js(v)])) : undefined;
async function get(url) { const r = await fetch(url, { headers: { authorization: `Bearer ${token}` } }); if (!r.ok) throw new Error(`Firestore ${r.status}`); return r.json(); }
const doc = await get(`${base}/game_data/skills_v1`);
const data = js({ mapValue: { fields: doc.fields } });
const skills = Array.isArray(data.Skills ?? data.skills) ? data.Skills ?? data.skills : Object.entries(data.Skills ?? data.skills).map(([id,s]) => ({id,...s}));
for (const s of skills.filter(s => /moldar|chakra_elemental|elemental|afinidade|centelha|criacao_de_agua|essencia_natureza|^(katon|suiton|raiton|fuuton|doton)$/i.test(s.id))) console.log('SAMPLE', JSON.stringify({id:s.id,name:s.name,max:s.max,parent:s.parent,requires:s.requires}));
for (const s of skills.filter(s => /byakugan|ativacao_inicial|primeiro_tomoe|sharingan/i.test(s.id))) console.log('OCULAR', JSON.stringify({id:s.id,name:s.name,max:s.max,parent:s.parent,requires:s.requires,category:s.category}));
console.log('CATALOG', JSON.stringify({total:skills.length, withRequires:skills.filter(s => s.requires?.length).length, kkg:skills.filter(s=>s.parent==='KKG').map(s=>({id:s.id,name:s.name,max:s.max,requires:s.requires})).slice(0,40)}));
console.log('SHAPES', JSON.stringify({grouped:skills.filter(s=>s.requires?.some(r=>r.all)).length, maxFlat:Math.max(...skills.map(s=>s.requires?.length||0)), types:[...new Set(skills.flatMap(s=>(s.requires||[]).map(r=>r.type||'skill')))], rootsMissing:skills.filter(s=>s.max>0 && !(s.requires?.length)).length}));
let next = '';
do {
  const result = await get(`${base}/fichas?pageSize=300${next ? `&pageToken=${encodeURIComponent(next)}` : ''}`);
  for (const d of result.documents || []) { const f=js({mapValue:{fields:d.fields}}); if (/hyu+ga|hyuga|uchiha|byakugan/i.test(f.cla || '')) console.log('FICHA',JSON.stringify({id:d.name.split('/').pop(),nick:f.nick,cla:f.cla,nivel:f.nivel,pontos:f.pontos,inicialBonus2:f.inicialBonus2,skills:f.skills,doujutsu:f.doujutsu,doujutsus:f.doujutsus,progressionStatus:f.progressionStatus,updateTime:d.updateTime})); }
  next = result.nextPageToken || '';
} while (next);
