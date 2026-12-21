import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply=process.argv.includes('--aplicar');
const verify=process.argv.includes('--verificar');
const project='shogunjidai-11c32';
const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config=JSON.parse(fs.readFileSync(path.join(os.homedir(),'.config','configstore','firebase-tools.json'),'utf8'));
const refresh=config.tokens?.refresh_token;if(!refresh)throw new Error('Firebase CLI sem login.');
const auth=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token=(await auth.json()).access_token;if(!token)throw new Error('Firebase CLI sem acesso.');
const headers={authorization:`Bearer ${token}`,'content-type':'application/json'};
const js=value=>!value?undefined:'stringValue'in value?value.stringValue:'integerValue'in value?Number(value.integerValue):'doubleValue'in value?value.doubleValue:'booleanValue'in value?value.booleanValue:value.arrayValue?(value.arrayValue.values??[]).map(js):value.mapValue?Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,js(child)])):undefined;
const fv=value=>value===null?{nullValue:null}:Array.isArray(value)?{arrayValue:{values:value.map(fv)}}:typeof value==='object'?{mapValue:{fields:Object.fromEntries(Object.entries(value).filter(([,item])=>item!==undefined).map(([key,item])=>[key,fv(item)]))}}:typeof value==='boolean'?{booleanValue:value}:typeof value==='number'?(Number.isInteger(value)?{integerValue:String(value)}:{doubleValue:value}):{stringValue:String(value)};
const normalize=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const aliases={
  'visao_por_debaixo_da_roupa':'visao_por_de_baixo_da_roupa','visao_chakra_avancada_byakugan':'visao_de_chakra_avancado','deteccao_microlesoes':'deteccao_de_micro_lesoes','sequencia_impulsos_palmadas':'sequencia_de_impulso_palmadas','liberacao_tenketsu_extrema':'liberacao_de_chakra_por_tenketsu_extremo','afinidade_katon':'katon','afinidade_fuuton':'fuuton','afinidade_doton':'doton','atribuicao_de_caracteristica':'atibuicao_caracteristica','ambidestria':'ambidestresia','treinamento_de_mensageiro':'treinamento_de_menssageiro','manuseio_de_haste':'manuseio_haste','movimentos_de_corte':'movimento_corte'
};
const response=await fetch(`${base}/game_data/skills_v1`,{headers});if(!response.ok)throw new Error(await response.text());
const catalog=await response.json();const field=catalog.fields.Skills?'Skills':'skills';const skills=js(catalog.fields[field]);
const byId=new Map(skills.map(skill=>[String(skill.id),skill]));const byName=new Map();
for(const skill of skills){const key=normalize(skill.name);if(!byName.has(key))byName.set(key,[]);byName.get(key).push(skill);}
const articles=[];const pattern=/\{\s*id:\s*"([^"]+)"\s*,\s*name:\s*"([^"]+)"[\s\S]*?status:\s*"Aprovada"/g;
for(const file of fs.readdirSync('.').filter(name=>/^wiki-skills-.*\.js$/.test(name))){const source=fs.readFileSync(file,'utf8');for(const match of source.matchAll(pattern))articles.push({id:match[1],name:match[2]});}
const matched=new Map();
for(const article of articles){const wikiId=normalize(article.id);const candidates=[aliases[wikiId],wikiId].filter(Boolean);const skill=candidates.map(id=>byId.get(id)).find(Boolean)??(byName.get(normalize(article.name))??[]).find(item=>Number(item.max)>0);if(skill&&Number(skill.max)>0)matched.set(skill.id,skill);}
const changed=[];for(const skill of matched.values()){if(skill.reviewStatus!=='approved'){skill.reviewStatus='approved';changed.push(skill.id);}}
const movement=byId.get('movimento_corte');
console.log(JSON.stringify({approvedMatched:matched.size,changed:changed.length,movimentosDeCorte:movement?{id:movement.id,reviewStatus:movement.reviewStatus}:null},null,2));
if(verify){const missing=[...matched.values()].filter(skill=>skill.reviewStatus!=='approved');if(missing.length)throw new Error(`Sem marca aprovada: ${missing.map(skill=>skill.id).join(', ')}`);if(movement?.reviewStatus!=='approved')throw new Error('Movimentos de Corte não está aprovado.');console.log('Status das Skills aprovadas verificado.');}
if(!apply){console.log('Prévia concluída: nada gravado.');process.exit(0);}
const backupDir=path.join(os.homedir(),'shogun-backups');fs.mkdirSync(backupDir,{recursive:true});const backupPath=path.join(backupDir,`status-skills-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);fs.writeFileSync(backupPath,JSON.stringify(catalog,null,2));
const write={update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[field]:fv(skills)}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}};
const result=await fetch(`${base}:batchWrite`,{method:'POST',headers,body:JSON.stringify({writes:[write]})});if(!result.ok)throw new Error(await result.text());
console.log(`Status publicado. Backup: ${backupPath}`);
