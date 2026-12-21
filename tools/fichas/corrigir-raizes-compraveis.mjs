import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply=process.argv.includes('--aplicar');
const verify=process.argv.includes('--verificar');
const restorePath=process.argv.find(argument=>argument.startsWith('--restaurar='))?.slice('--restaurar='.length);
const project='shogunjidai-11c32';
const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.config','configstore','firebase-tools.json'),'utf8'));
const refresh=config.tokens?.refresh_token;if(!refresh)throw new Error('Firebase CLI sem login.');
const auth=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token=(await auth.json()).access_token;if(!token)throw new Error('Firebase CLI sem acesso.');
const headers={authorization:`Bearer ${token}`,'content-type':'application/json'};
const js=value=>!value?undefined:'stringValue'in value?value.stringValue:'integerValue'in value?Number(value.integerValue):'doubleValue'in value?value.doubleValue:'booleanValue'in value?value.booleanValue:'arrayValue'in value?(value.arrayValue.values??[]).map(js):'mapValue'in value?Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,js(child)])):undefined;
const fv=value=>value===null?{nullValue:null}:Array.isArray(value)?{arrayValue:{values:value.map(fv)}}:typeof value==='object'?{mapValue:{fields:Object.fromEntries(Object.entries(value).filter(([,v])=>v!==undefined).map(([key,child])=>[key,fv(child)]))}}:typeof value==='boolean'?{booleanValue:value}:typeof value==='number'?(Number.isInteger(value)?{integerValue:String(value)}:{doubleValue:value}):{stringValue:String(value)};
async function get(url){const response=await fetch(url,{headers});if(!response.ok)throw new Error(`Firestore ${response.status}: ${await response.text()}`);return response.json();}
const catalog=await get(`${base}/game_data/skills_v1`);const field=catalog.fields.Skills?'Skills':'skills';const skills=js(catalog.fields[field]);
async function writeBatches(writes){for(let index=0;index<writes.length;index+=400){const result=await fetch(`${base}:batchWrite`,{method:'POST',headers,body:JSON.stringify({writes:writes.slice(index,index+400)})});if(!result.ok)throw new Error(`Gravação ${result.status}: ${await result.text()}`);const data=await result.json();for(const status of data.status??[])if(status.code)throw new Error(`Falha parcial: ${JSON.stringify(status)}`);}}
if(restorePath){
  const backup=JSON.parse(fs.readFileSync(restorePath,'utf8'));
  const backupField=backup.catalog.fields.Skills?'Skills':'skills';
  const originalSkills=js(backup.catalog.fields[backupField]);
  const originalById=new Map(originalSkills.map(skill=>[String(skill.id),skill]));
  const writes=[{update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[backupField]:fv(originalSkills)}},updateMask:{fieldPaths:[backupField]},currentDocument:{updateTime:catalog.updateTime}}];
  for(const id of backup.affected??[]){const skill=originalById.get(String(id));writes.push({update:{name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${id}`,fields:{max:fv(Number(skill?.max??0)),requires:fv(skill?.requires??[])}}});}
  await writeBatches(writes);console.log(`Catálogo restaurado de ${restorePath}`);process.exit(0);
}
const approvedNames=new Set();const approvedIds=new Set();
for(const file of fs.readdirSync('.').filter(name=>/^wiki-skills-.*\.js$/.test(name))){
  const source=fs.readFileSync(file,'utf8');
  for(const match of source.matchAll(/\{\s*id:\s*"([^"]+)"\s*,\s*name:\s*"([^"]+)"[\s\S]*?status:\s*"Aprovada"/g)){approvedIds.add(match[1].replaceAll('-','_'));approvedNames.add(match[2].normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,''));}
}
for(const id of ['manuseio_haste','estocada_perfucao','precisao','tiros_multiplos'])approvedIds.add(id);
const approved=skill=>approvedIds.has(String(skill.id))||approvedNames.has(String(skill.name??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,''));
const needsCorrection=skill=>!Array.isArray(skill.requires)||!skill.requires.length||skill.requires.some(req=>(req?.type??'skill')==='skill'&&!req.id);
const affected=skills.filter(skill=>Number(skill.max)>0&&approved(skill)&&needsCorrection(skill));
const byId=new Map(skills.map(skill=>[String(skill.id),skill]));
const requirementFor=skill=>{
  const parent=byId.get(String(skill.parent??''));
  return parent&&Number(parent.max)>0
    ? [{type:'skill',id:String(parent.id),lvl:Number(parent.max)}]
    : [{type:'playerLevel',level:1}];
};
for(const skill of affected)skill.requires=requirementFor(skill);
console.log(JSON.stringify({affected:affected.length,skills:affected.map(skill=>({id:skill.id,name:skill.name,parent:skill.parent,max:skill.max,requires:skill.requires}))},null,2));
if(verify){const remaining=skills.filter(skill=>Number(skill.max)>0&&approved(skill)&&needsCorrection(skill));if(remaining.length)throw new Error(`Skills aprovadas ainda sem requisito válido: ${remaining.map(skill=>skill.id).join(', ')}`);console.log('Todas as Skills aprovadas e compráveis possuem requisito explícito.');}
if(!apply){console.log('Prévia concluída: nada gravado.');process.exit(0);}
const backupDir=path.join(os.homedir(),'shogun-backups');fs.mkdirSync(backupDir,{recursive:true});const backupPath=path.join(backupDir,`raizes-compraveis-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);fs.writeFileSync(backupPath,JSON.stringify({catalog,affected:affected.map(skill=>skill.id)},null,2));
const writes=[{update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[field]:fv(skills)}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}}];for(const skill of affected)writes.push({update:{name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${skill.id}`,fields:{max:fv(Number(skill.max)),requires:fv(skill.requires)}}});
await writeBatches(writes);
console.log(`Correção concluída. Backup: ${backupPath}`);
