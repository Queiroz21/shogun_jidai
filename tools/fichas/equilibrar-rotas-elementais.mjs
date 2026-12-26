// Prévia: node tools/fichas/equilibrar-rotas-elementais.mjs
// Aplicação: node tools/fichas/equilibrar-rotas-elementais.mjs --aplicar
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const project = 'shogunjidai-11c32';
const root = `projects/${project}/databases/(default)/documents`;
const base = `https://firestore.googleapis.com/v1/${root}`;
const apply = process.argv.includes('--aplicar');
const decode = value => !value ? undefined : 'stringValue' in value ? value.stringValue : 'integerValue' in value ? Number(value.integerValue) : 'doubleValue' in value ? value.doubleValue : 'booleanValue' in value ? value.booleanValue : 'arrayValue' in value ? (value.arrayValue.values??[]).map(decode) : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,decode(child)])) : undefined;
const encode = value => value === null ? {nullValue:null} : Array.isArray(value) ? {arrayValue:{values:value.map(encode)}} : typeof value === 'object' ? {mapValue:{fields:Object.fromEntries(Object.entries(value).map(([key,child])=>[key,encode(child)]))}} : typeof value === 'number' ? {integerValue:String(value)} : typeof value === 'boolean' ? {booleanValue:value} : {stringValue:String(value)};
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,child])=>[key,canonical(child)])) : value;
const same = (a,b) => JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', {method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = {authorization:`Bearer ${token}`,'content-type':'application/json'};
async function get(url) { const response=await fetch(url,{headers}); if(!response.ok) throw new Error(`Firestore ${response.status}: ${url}`); return response.json(); }

// A mesma porta adicional vale para todos os estágios de Domínio; as duas especializações
// continuam escalando de 2 a 5 conforme a regra já publicada.
const additional = new Map([
  ['dominio_fuuton', [['lamina_vento',4]]],
  ['dominio_doton', [['conexao_solo',3]]]
]);
const baseChanges = new Map([
  ['conducao_nervosa', {id:'pulso_eletrico',lvl:3}],
  ['descarga_aprimorada', {id:'conducao_nervosa',lvl:4}]
]);
const document=await get(`${base}/game_data/skills_v1`);
const fieldName=document.fields.Skills ? 'Skills' : 'skills';
assert.ok(document.fields[fieldName]?.arrayValue);
const catalog=decode(document.fields[fieldName]);
const byId=new Map(catalog.map(item=>[item.id,item]));
function routeCost(id,stage) {
  const needed=new Map([[id,stage]]);
  let changed=true;
  while(changed) {
    changed=false;
    for(const [skillId,level] of [...needed]) {
      const skill=byId.get(skillId);
      assert.ok(skill,`Skill ausente: ${skillId}`);
      const requirements=(skill.requiresByStage ? Array.from({length:level},(_,i)=>skill.requiresByStage[String(i+1)]??[]).flat() : skill.requires??[]).flatMap(req=>req.all??[req]);
      for(const req of requirements) {
        if((req.type??'skill')!=='skill') continue;
        const next=Number(req.lvl??req.level??1);
        if((needed.get(req.id)??0)<next) {needed.set(req.id,next);changed=true;}
      }
    }
  }
  return {points:[...needed.values()].reduce((a,b)=>a+b,0),skills:Object.fromEntries([...needed].sort())};
}
const before={};
for(const id of ['dominio_katon','dominio_suiton','dominio_raiton',...additional.keys()]) before[id]=[routeCost(id,1).points,routeCost(id,5).points];
assert.deepEqual(before.dominio_katon,[20,30]);
assert.deepEqual(before.dominio_suiton,[20,30]);
const rules=new Map();
for(const [id,requirement] of baseChanges) {
  const skill=byId.get(id);
  assert.ok(skill,`Skill ausente: ${id}`);
  assert.equal(skill.requires.length,1,`Requisitos inesperados: ${id}`);
  assert.equal(skill.requires[0].id,requirement.id,`Pai inesperado: ${id}`);
  const rule=await get(`${base}/skill_purchase_rules/${id}`);
  assert.ok(same(decode(rule.fields.requires),skill.requires),`Regra e catálogo divergentes: ${id}`);
  skill.requires[0].lvl=requirement.lvl;
  rules.set(id,rule);
}
for(const [id,requirements] of additional) {
  const skill=byId.get(id);
  assert.ok(skill?.requiresByStage,`Domínio sem requisitos por estágio: ${id}`);
  const rule=await get(`${base}/skill_purchase_rules/${id}`);
  assert.ok(same(decode(rule.fields.requiresByStage),skill.requiresByStage),`Regra e catálogo divergentes: ${id}`);
  for(const [prerequisite,level] of requirements) assert.ok(byId.has(prerequisite)&&level<=byId.get(prerequisite).max);
  const extra=requirements.map(([prerequisite,level])=>({type:'skill',id:prerequisite,lvl:level}));
  for(let stage=1;stage<=5;stage++) {
    const existing=skill.requiresByStage[String(stage)];
    for(const req of extra) {
      const found=existing.find(item=>(item.type??'skill')==='skill'&&item.id===req.id);
      if(found) assert.ok(Number(found.lvl)>=req.lvl,`Requisito existente conflitante: ${id} / ${req.id}`);
      else existing.push(req);
    }
  }
  skill.requires=skill.requiresByStage['1'];
  assert.ok(skill.requires.length<=5,`Firestore aceita até 5 requisitos: ${id}`);
  rules.set(id,rule);
}
for(const id of ['dominio_katon','dominio_suiton','dominio_raiton',...additional.keys()]) {
  const costs=[routeCost(id,1).points,routeCost(id,5).points];
  assert.deepEqual(costs,[20,30],`${id}: custos divergentes`);
  console.log(`${id}: ${before[id].join('/')} → ${costs.join('/')} pontos (Domínio 1/5)`);
}
if(!apply) {console.log('Prévia concluída. Nada gravado.');process.exit(0);}
const backupDir=path.join('backups','skill-publications');
fs.mkdirSync(backupDir,{recursive:true});
const backup=path.join(backupDir,`equilibrio-elemental-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(backup,JSON.stringify({document,rules:Object.fromEntries(rules)},null,2));
const writes=[{update:{name:`${root}/game_data/skills_v1`,fields:{[fieldName]:encode(catalog)}},updateMask:{fieldPaths:[fieldName]},currentDocument:{updateTime:document.updateTime}}];
for(const [id,rule] of rules) {
  const skill=byId.get(id);
  const fields={requires:encode(skill.requires)};
  if(skill.requiresByStage) fields.requiresByStage=encode(skill.requiresByStage);
  writes.push({update:{name:`${root}/skill_purchase_rules/${id}`,fields},updateMask:{fieldPaths:Object.keys(fields)},currentDocument:{updateTime:rule.updateTime}});
}
const committed=await fetch(`${base}:commit`,{method:'POST',headers,body:JSON.stringify({writes})});
if(!committed.ok) throw new Error(`Commit ${committed.status}: ${(await committed.text()).slice(0,800)}`);
const after=await get(`${base}/game_data/skills_v1`);
const stored=new Map(decode(after.fields[fieldName]).map(item=>[item.id,item]));
for(const [id] of rules) {
  const rule=await get(`${base}/skill_purchase_rules/${id}`);
  assert.ok(same(stored.get(id).requires,byId.get(id).requires));
  assert.ok(same(decode(rule.fields.requires),byId.get(id).requires));
  if(byId.get(id).requiresByStage) {
    assert.ok(same(stored.get(id).requiresByStage,byId.get(id).requiresByStage));
    assert.ok(same(decode(rule.fields.requiresByStage),byId.get(id).requiresByStage));
  }
}
console.log(`Publicado e relido. Backup: ${backup}`);
