import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const apply=process.argv.includes('--aplicar');const verify=process.argv.includes('--verificar');
const project='shogunjidai-11c32';const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.config','configstore','firebase-tools.json'),'utf8'));const refresh=config.tokens?.refresh_token;if(!refresh)throw new Error('Firebase CLI sem login.');
const auth=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});const token=(await auth.json()).access_token;if(!token)throw new Error('Firebase CLI sem acesso.');
const headers={authorization:`Bearer ${token}`,'content-type':'application/json'};const response=await fetch(`${base}/game_data/skills_v1`,{headers});if(!response.ok)throw new Error(await response.text());const catalog=await response.json();
const js=value=>!value?undefined:'stringValue'in value?value.stringValue:'integerValue'in value?Number(value.integerValue):'doubleValue'in value?value.doubleValue:'booleanValue'in value?value.booleanValue:value.arrayValue?(value.arrayValue.values??[]).map(js):value.mapValue?Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,js(child)])):undefined;
const fv=value=>value===null?{nullValue:null}:Array.isArray(value)?{arrayValue:{values:value.map(fv)}}:typeof value==='object'?{mapValue:{fields:Object.fromEntries(Object.entries(value).filter(([,item])=>item!==undefined).map(([key,item])=>[key,fv(item)]))}}:typeof value==='boolean'?{booleanValue:value}:typeof value==='number'?(Number.isInteger(value)?{integerValue:String(value)}:{doubleValue:value}):{stringValue:String(value)};
const field=catalog.fields.Skills?'Skills':'skills';const skills=js(catalog.fields[field]);const byId=new Map(skills.map(skill=>[String(skill.id),skill]));const normalize=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const aliases={manuseio_de_haste:'manuseio_haste',movimentos_de_corte:'movimento_corte',atribuicao_de_caracteristica:'atibuicao_caracteristica',ambidestria:'ambidestresia',treinamento_de_mensageiro:'treinamento_de_menssageiro'};
const context={};vm.createContext(context);vm.runInContext(`${fs.readFileSync('wiki-skills-fisico.js','utf8')}\n${fs.readFileSync('wiki-skills-fisico-complemento.js','utf8')}\nglobalThis.exportedPhysical=physicalSkillArticles;`,context);
function stages(article){
  const overrides={
    'jogo-de-pes':['Bônus técnico: +1.','Bônus técnico: +1.','Bônus técnico: +2.','Bônus técnico: +2.','Bônus técnico: +3.'],
    'mamilos-doloridos':['Reduza o próximo deslocamento do alvo em 1 casa.','Reduza o próximo deslocamento do alvo em 2 casas.','Reduza o próximo deslocamento do alvo em 3 casas.','O alvo perde a ação de movimento no próximo turno, mas conserva a ação principal e a ação extra.','O alvo perde a ação de movimento e a ação extra no próximo turno, mas conserva a ação principal.']
  };
  if(overrides[article.id])return overrides[article.id];
  const sections=article.sections??[];const explicit=sections.filter(([title])=>/^Nível\s+[1-5]\b/i.test(title)).map(([title,text])=>({level:Number(title.match(/[1-5]/)[0]),text})).sort((a,b)=>a.level-b.level);if(explicit.length===5)return explicit.map(item=>item.text);
  const combined=sections.find(([title])=>/^Estágios$/i.test(title));if(combined){const matches=[...combined[1].matchAll(/Nível\s+([1-5])(?:\s*[:—,.-])?\s+(.+?)(?=\s+Nível\s+[1-5](?:\s*[:—,.-])?\s+|$)/gi)];if(matches.length===5)return matches.map(match=>match[2].trim());}
  const sequences=Object.entries(article.facts??{}).map(([label,value])=>[label,String(value).split(/\s*\/\s*/)]).filter(([,values])=>values.length===5);if(!sequences.length)return null;
  return [0,1,2,3,4].map(index=>sequences.map(([label,values])=>`${label}: ${values[index]}.`).join(' '));
}
function description(article,stageTexts){const extras=(article.sections??[]).filter(([title])=>!/^Nível\s+[1-5]\b/i.test(title)&&!/^Estágios$/i.test(title)).map(([title,text])=>`• ${title}: ${text}`);return [`Descrição: ${article.summary}`,...stageTexts.map((text,index)=>`lvl ${index+1} → ${text}`),'Regras, exemplos e limites:',...extras].join('\n');}
const updates=[];const missing=[];
const synchronizedIds=new Set();
for(const article of context.exportedPhysical.filter(item=>String(item.status).startsWith('Aprovada'))){const normalized=normalize(article.id);const id=aliases[normalized]??normalized;const skill=byId.get(id)??skills.find(item=>normalize(item.name)===normalize(article.name)&&Number(item.max)>0);if(!skill||Number(skill.max)<=0)continue;synchronizedIds.add(skill.id);const stageTexts=stages(article);if(!stageTexts){missing.push(article.name);continue;}const desc=description(article,stageTexts);if(skill.desc!==desc||skill.reviewStatus!=='approved'){skill.desc=desc;skill.reviewStatus='approved';updates.push(skill.id);}}
console.log(JSON.stringify({synchronized:updates.length,withoutFiveStages:missing.length,missing},null,2));
if(verify){const bad=[];for(const id of synchronizedIds){const skill=byId.get(id);const levels=[...String(skill.desc??'').matchAll(/^lvl\s+([1-5])\s*→/gim)].map(match=>Number(match[1]));if(![1,2,3,4,5].every(level=>levels.includes(level)))bad.push(skill.id);}if(bad.length)throw new Error(`Aprovadas ainda sem carrossel: ${bad.join(', ')}`);console.log('Carrosséis físicos aprovados verificados.');}
if(!apply){console.log('Prévia concluída: nada gravado.');process.exit(0);}
const backupDir=path.join(os.homedir(),'shogun-backups');fs.mkdirSync(backupDir,{recursive:true});const backupPath=path.join(backupDir,`carrosseis-fisico-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);fs.writeFileSync(backupPath,JSON.stringify(catalog,null,2));
const write={update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[field]:fv(skills)}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}};const result=await fetch(`${base}:batchWrite`,{method:'POST',headers,body:JSON.stringify({writes:[write]})});if(!result.ok)throw new Error(await result.text());console.log(`Carrosséis publicados. Backup: ${backupPath}`);
