import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', {method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = {authorization:`Bearer ${token}`};
const response = await fetch(`${base}/game_data/skills_v1`, {headers});
if (!response.ok) throw new Error(`Catálogo ${response.status}`);
const document = await response.json();
const decode = value => !value ? undefined : 'stringValue' in value ? value.stringValue : 'integerValue' in value ? Number(value.integerValue) : 'doubleValue' in value ? value.doubleValue : 'booleanValue' in value ? value.booleanValue : 'arrayValue' in value ? (value.arrayValue.values ?? []).map(decode) : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([key, child]) => [key, decode(child)])) : undefined;
const skills = decode(document.fields.Skills ?? document.fields.skills);
console.log('BYTES', Buffer.byteLength(JSON.stringify(document)));
const ids = ['katon','fuuton','raiton','doton','suiton','dominio_katon','dominio_fuuton','dominio_raiton','dominio_doton','dominio_suiton','mm_3913687909'];
console.log(JSON.stringify({count:skills.length, max1:skills.filter(s=>s.max===1).length, samplesMax1:skills.filter(s=>s.max===1).slice(0,8).map(s=>({id:s.id,name:s.name,parent:s.parent,requires:s.requires,type:s.type})), selected:skills.filter(s=>ids.includes(s.id)).map(s=>({id:s.id,name:s.name,max:s.max,parent:s.parent,requires:s.requires,reviewStatus:s.reviewStatus,icon:s.icon,type:s.type,keys:Object.keys(s)}))},null,2));
for (const skill of skills.filter(s=>s.id.startsWith('dominio_'))) console.log('STAGES',skill.id,JSON.stringify(skill.requiresByStage ?? null));
const byId = new Map(skills.map(skill => [skill.id, skill]));
function requiredPoints(target) {
  const needed = new Map([[target,5]]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [id, level] of [...needed]) {
      const skill = byId.get(id);
      if (!skill) throw new Error(`Requisito ausente: ${id}`);
      const requirements = (skill.requiresByStage
        ? Array.from({length:level},(_,i)=>skill.requiresByStage[String(i+1)] ?? []).flat()
        : skill.requires ?? []).flatMap(requirement => requirement.all ?? [requirement]);
      for (const requirement of requirements) {
        if ((requirement.type ?? 'skill') !== 'skill') continue;
        const next = Number(requirement.lvl ?? requirement.level ?? 1);
        if (!requirement.id || !Number.isInteger(next) || next < 1) throw new Error(`Requisito inválido em ${id}`);
        if ((needed.get(requirement.id) ?? 0) < next) { needed.set(requirement.id,next); changed = true; }
      }
    }
  }
  return {total:[...needed.values()].reduce((a,b)=>a+b,0),skills:Object.fromEntries([...needed].sort())};
}
for (const id of ['dominio_katon','dominio_fuuton','dominio_raiton','dominio_doton','dominio_suiton']) console.log('PATH',id,JSON.stringify(requiredPoints(id)));
