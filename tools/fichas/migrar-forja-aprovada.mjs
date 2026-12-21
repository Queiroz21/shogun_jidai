import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const apply=process.argv.includes('--aplicar');
const verify=process.argv.includes('--verificar');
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
const root=[{type:'playerLevel',level:1}];
const req=(...items)=>items.map(([id,lvl])=>({type:'skill',id,lvl}));
const definitions=[
  ['fundamentos_forja','fundamentos-da-forja','forja',root],
  ['ignicao_falha','controle-de-fornalha','fundamentos_forja',req(['fundamentos_forja',1])],
  ['leitura_materiais','leitura-de-materiais','fundamentos_forja',req(['fundamentos_forja',1])],
  ['fornalha_baixo_carbono','preparacao-de-ligas','ignicao_falha',req(['ignicao_falha',2],['leitura_materiais',2])],
  ['fornalha_bronze','tratamento-termico','ignicao_falha',req(['ignicao_falha',3],['leitura_materiais',2])],
  ['confeccao_peca_reposicao','reparo-e-reaproveitamento','fundamentos_forja',req(['fundamentos_forja',2],['leitura_materiais',1])],
  ['vinculo_ferramenta_basica','ferramentas-e-componentes','fundamentos_forja',req(['fundamentos_forja',2])],
  ['linha_arma_combate_ninja','armeiro-ninja','vinculo_ferramenta_basica',req(['fundamentos_forja',3],['fornalha_bronze',2],['vinculo_ferramenta_basica',2])],
  ['linhagem_arma_pesada','armeiro-pesado','fornalha_baixo_carbono',req(['fundamentos_forja',3],['fornalha_bronze',3],['fornalha_baixo_carbono',2])],
  ['linhagem_mecanismos','forja-de-mecanismos','vinculo_ferramenta_basica',req(['vinculo_ferramenta_basica',3],['leitura_materiais',3])]
].map(([id,wikiId,parent,requires])=>({id,wikiId,parent,requires}));
const context={skillArticleMetadata:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.resolve('wiki-skills-mental.js'),'utf8')+';globalThis.exported=mentalSkillArticles;',context);
const articles=new Map(context.exported.map(article=>[article.id,article]));
function description(article){const stages=article.sections.find(([title])=>title==='Estágios')?.[1]??'';const matches=[...stages.matchAll(/Nível\s+(\d)(?:\s*[:—,.-])?\s+(.+?)(?=\s+Nível\s+\d(?:\s*[:—,.-])?\s+|$)/g)];if(matches.length!==5)throw new Error(`${article.id} sem cinco estágios.`);return [`Descrição: ${article.summary}`,...matches.map(match=>`lvl ${match[1]} → ${match[2].trim()}`),'Regras, exemplos e limites:',...article.sections.filter(([title])=>title!=='Estágios').map(([title,text])=>`• ${title}: ${text}`)].join('\n');}
const catalog=await get(`${base}/game_data/skills_v1`);const field=catalog.fields.Skills?'Skills':'skills';let skills=js(catalog.fields[field]);
const keep=new Set(definitions.map(def=>def.id));
const removableRoots=new Set(['linha_arma_combate_ninja','linhagem_arma_pesada','linhagem_mecanismos']);
let removed=[];let changed=true;
while(changed){changed=false;for(const skill of skills){if(keep.has(skill.id)||Number(skill.max)>0||removed.includes(skill.id))continue;if(removableRoots.has(skill.parent)||removed.includes(skill.parent)){removed.push(skill.id);changed=true;}}}
skills=skills.filter(skill=>!removed.includes(skill.id));
for(const def of definitions){const article=articles.get(def.wikiId);if(!article||article.status!=='Aprovada')throw new Error(`Artigo ausente: ${def.wikiId}`);let skill=skills.find(item=>item.id===def.id);if(!skill){skill={id:def.id,icon:'mental',buy:1};skills.push(skill);}Object.assign(skill,{name:article.name,desc:description(article),parent:def.parent,max:5,requires:def.requires});if(skill.buy==null)skill.buy=1;}
for(const def of definitions){const skill=skills.find(item=>item.id===def.id);if(!skill||skill.max!==5||skill.parent!==def.parent||JSON.stringify(skill.requires)!==JSON.stringify(def.requires))throw new Error(`Validação falhou: ${def.id}`);}
if(verify){const documents=definitions.map(def=>`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`);const response=await fetch(`${base}:batchGet`,{method:'POST',headers,body:JSON.stringify({documents})});if(!response.ok)throw new Error(`Verificação ${response.status}: ${await response.text()}`);const rows=await response.json();const found=new Map(rows.filter(row=>row.found).map(row=>[row.found.name.split('/').pop(),js({mapValue:{fields:row.found.fields}})]));for(const def of definitions){const rule=found.get(def.id);if(!rule||rule.max!==5||JSON.stringify(rule.requires)!==JSON.stringify(def.requires))throw new Error(`Regra divergente: ${def.id}`);}console.log(`Forja verificada: ${found.size}/${definitions.length}.`);}
console.log(JSON.stringify({catalog:skills.length,definitions:definitions.length,materialGuidesRemoved:removed.length,removed,apply},null,2));if(!apply){console.log('Prévia concluída: nada gravado.');process.exit(0);}
const backupDir=path.join(os.homedir(),'shogun-backups');fs.mkdirSync(backupDir,{recursive:true});const backupPath=path.join(backupDir,`forja-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);fs.writeFileSync(backupPath,JSON.stringify({catalog,removed},null,2));
const writes=[{update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[field]:fv(skills)}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}}];for(const def of definitions)writes.push({update:{name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`,fields:{max:fv(5),requires:fv(def.requires)}}});
const result=await fetch(`${base}:batchWrite`,{method:'POST',headers,body:JSON.stringify({writes})});if(!result.ok)throw new Error(`Gravação ${result.status}: ${await result.text()}`);const resultData=await result.json();for(const status of resultData.status??[])if(status.code)throw new Error(`Falha parcial: ${JSON.stringify(status)}`);console.log(`Migração concluída. Backup: ${backupPath}`);
