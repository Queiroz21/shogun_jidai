// Prévia: node tools/fichas/publicar-expansao-elemental.mjs
// Aplicação: node tools/fichas/publicar-expansao-elemental.mjs --aplicar
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expansion } from './expansao-elemental-spec.mjs';

const project = 'shogunjidai-11c32';
const root = `projects/${project}/databases/(default)/documents`;
const base = `https://firestore.googleapis.com/v1/${root}`;
const apply = process.argv.includes('--aplicar');
const verifyOnly = process.argv.includes('--verificar');
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', {method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = {authorization:`Bearer ${token}`,'content-type':'application/json'};
const get = async url => {const response=await fetch(url,{headers}); if(!response.ok) throw new Error(`Leitura ${response.status}: ${url}`); return response.json();};
const encode = value => value === null ? {nullValue:null} : Array.isArray(value) ? {arrayValue:{values:value.map(encode)}} : typeof value === 'object' ? {mapValue:{fields:Object.fromEntries(Object.entries(value).map(([key,child])=>[key,encode(child)]))}} : typeof value === 'boolean' ? {booleanValue:value} : typeof value === 'number' ? Number.isInteger(value) ? {integerValue:String(value)} : {doubleValue:value} : {stringValue:String(value)};
const decode = value => !value ? undefined : 'stringValue' in value ? value.stringValue : 'integerValue' in value ? Number(value.integerValue) : 'doubleValue' in value ? value.doubleValue : 'booleanValue' in value ? value.booleanValue : 'arrayValue' in value ? (value.arrayValue.values??[]).map(decode) : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,decode(child)])) : undefined;
const document = await get(`${base}/game_data/skills_v1`);
const fieldName = document.fields.Skills ? 'Skills' : document.fields.skills ? 'skills' : null;
if (!fieldName || !document.fields[fieldName].arrayValue) throw new Error('Formato de catálogo não reconhecido.');
const skills = decode(document.fields[fieldName]);
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,child])=>[key,canonical(child)])) : value;
if(verifyOnly) {
  for(const item of expansion) {
    const stored=skills.find(skill=>skill.id===item.id);
    if(!stored||stored.max!==item.max||stored.reviewStatus!=='approved'||stored.parent!==item.parent) throw new Error(`Nó divergente: ${item.id}`);
    const rule=await get(`${base}/skill_purchase_rules/${item.id}`);
    const actual=decode(rule.fields.requires);
    if(decode(rule.fields.max)!==item.max||JSON.stringify(canonical(actual))!==JSON.stringify(canonical(item.requires))) throw new Error(`Regra divergente ${item.id}: ${JSON.stringify({actual,expected:item.requires})}`);
  }
  console.log(`Verificados ${expansion.length} nós e regras no Firestore.`);
  process.exit(0);
}
const byId = new Map(skills.map(item=>[item.id,item]));
const newIds = new Set();
for (const item of expansion) {
  if (byId.has(item.id) || newIds.has(item.id)) throw new Error(`ID existente ou duplicado: ${item.id}`);
  if (item.stages.length !== item.max || ![1,5].includes(item.max)) throw new Error(`Estágios inválidos: ${item.id}`);
  if (!byId.has(item.parent) && !newIds.has(item.parent)) throw new Error(`Pai ausente: ${item.id} → ${item.parent}`);
  if (item.requires.length < 1 || item.requires.length > 5 || item.requires.some(req=>req.type!=='skill'||!req.id||req.lvl<1)) throw new Error(`Requisito inválido: ${item.id}`);
  newIds.add(item.id);
}
const domainIds = ['dominio_katon','dominio_fuuton','dominio_raiton','dominio_doton','dominio_suiton'];
const expectedCost = new Map([['dominio_katon',30],['dominio_fuuton',28],['dominio_raiton',25],['dominio_doton',29],['dominio_suiton',30]]);
function pathCost(catalog,id) {
  const lookup = new Map(catalog.map(item=>[item.id,item]));
  const needed = new Map([[id,5]]);
  let changed=true;
  while(changed) {
    changed=false;
    for(const [skillId,level] of [...needed]) {
      const skill=lookup.get(skillId);
      if(!skill) throw new Error(`Rota quebrada: ${skillId}`);
      const requirements=(skill.requiresByStage ? Array.from({length:level},(_,index)=>skill.requiresByStage[String(index+1)]??[]).flat() : skill.requires??[]).flatMap(req=>req.all??[req]);
      for(const req of requirements) {
        if((req.type??'skill')!=='skill') continue;
        const next=Number(req.lvl??req.level??1);
        if(!req.id||next<1) throw new Error(`Rota inválida: ${skillId}`);
        if((needed.get(req.id)??0)<next) {needed.set(req.id,next);changed=true;}
      }
    }
  }
  return {points:[...needed.values()].reduce((a,b)=>a+b,0),ids:new Set(needed.keys())};
}
for(const id of domainIds) {
  const path=pathCost(skills,id);
  if(path.points!==expectedCost.get(id)) throw new Error(`Rota de ${id} mudou na produção: ${path.points}`);
  if([...newIds].some(newId=>path.ids.has(newId))) throw new Error(`Expansão entrou na rota obrigatória: ${id}`);
  console.log(`${id}: ${path.points} pontos até estágio 5; expansão opcional.`);
}
const additions = expansion.map(item=>({
  id:item.id,name:item.name,parent:item.parent,max:item.max,type:'leaf',icon:'chakra',reviewStatus:'approved',
  requires:item.requires,desc:item.stages.map((stage,index)=>`lvl ${index+1} → ${stage}`).join('\n')
}));
const nextCatalog=[...skills,...additions];
for(const id of domainIds) if(pathCost(nextCatalog,id).points!==expectedCost.get(id)) throw new Error(`Rota alterada por ${id}`);
const nextField=encode(nextCatalog);
const nextBytes=Buffer.byteLength(JSON.stringify({fields:{[fieldName]:nextField}}));
if(nextBytes>1_025_000) throw new Error(`Catálogo perto do limite de 1 MiB: ${nextBytes} bytes JSON.`);
console.log(`${skills.length} → ${nextCatalog.length} nós; ${expansion.filter(item=>item.max===5).length} Skills de 5 estágios, ${expansion.filter(item=>item.max===1).length} perks de 1 estágio; ${nextBytes} bytes JSON.`);
if(!apply) {console.log('Prévia concluída. Nada gravado.');process.exit(0);}
const backupDir=path.join('backups','skill-publications');
fs.mkdirSync(backupDir,{recursive:true});
const backupPath=path.join(backupDir,`elemental-expansao-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(backupPath,JSON.stringify(document,null,2));
console.log(`Backup: ${backupPath}`);
const writes=[{update:{name:`${root}/game_data/skills_v1`,fields:{[fieldName]:nextField}},updateMask:{fieldPaths:[fieldName]},currentDocument:{updateTime:document.updateTime}}];
for(const item of expansion) writes.push({update:{name:`${root}/skill_purchase_rules/${item.id}`,fields:{max:encode(item.max),requires:encode(item.requires)}},currentDocument:{exists:false}});
const committed=await fetch(`${base}:commit`,{method:'POST',headers,body:JSON.stringify({writes})});
if(!committed.ok) throw new Error(`Commit ${committed.status}: ${(await committed.text()).slice(0,1000)}`);
const after=await get(`${base}/game_data/skills_v1`);
const afterSkills=decode(after.fields[fieldName]);
if(afterSkills.length!==nextCatalog.length) throw new Error('Releitura: quantidade divergente.');
for(const item of expansion) {
  const stored=afterSkills.find(skill=>skill.id===item.id);
  if(!stored||stored.max!==item.max||stored.reviewStatus!=='approved') throw new Error(`Releitura: nó divergente ${item.id}`);
  const rule=await get(`${base}/skill_purchase_rules/${item.id}`);
  if(decode(rule.fields.max)!==item.max||JSON.stringify(canonical(decode(rule.fields.requires)))!==JSON.stringify(canonical(item.requires))) throw new Error(`Releitura: regra divergente ${item.id}`);
}
console.log(`Publicação confirmada: ${expansion.length} nós e regras de compra relidos.`);
