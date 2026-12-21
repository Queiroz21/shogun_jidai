import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const apply = process.argv.includes('--aplicar');
const verify = process.argv.includes('--verificar');
const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', { method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({ grant_type:'refresh_token', refresh_token:refresh, client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization:`Bearer ${token}`, 'content-type':'application/json' };
const js = value => !value ? undefined
  : 'stringValue' in value ? value.stringValue
  : 'integerValue' in value ? Number(value.integerValue)
  : 'doubleValue' in value ? value.doubleValue
  : 'booleanValue' in value ? value.booleanValue
  : 'arrayValue' in value ? (value.arrayValue.values ?? []).map(js)
  : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([key, child]) => [key, js(child)]))
  : undefined;
const fv = value => {
  if (value === null) return { nullValue:null };
  if (Array.isArray(value)) return { arrayValue:{ values:value.map(fv) } };
  if (typeof value === 'object') return { mapValue:{ fields:Object.fromEntries(Object.entries(value).filter(([,v]) => v !== undefined).map(([key, child]) => [key, fv(child)])) } };
  if (typeof value === 'boolean') return { booleanValue:value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue:String(value) } : { doubleValue:value };
  return { stringValue:String(value) };
};
async function get(url) { const response = await fetch(url, {headers}); if (!response.ok) throw new Error(`Firestore ${response.status}: ${await response.text()}`); return response.json(); }
const skillReq = (...items) => items.map(([id,lvl]) => ({type:'skill',id,lvl}));
const definitions = [
  { id:'pressao_aquatica', parent:'manipulacao_correntes', requires:skillReq(['manipulacao_correntes',5]), name:'Pressão Aquática', summary:'Autoriza níveis de pressão em Jutsus Suiton compatíveis sem somar dano genérico.', stages:[1,2,3,4,5].map(level => `Autoriza até Pressão ${level} quando a ficha do Jutsu possuir essa versão.`), wiki:'pressao-aquatica', file:'wiki-skills-elemental.js' },
  { id:'alteracao_viscosidade', parent:'criacao_de_agua', requires:skillReq(['criacao_de_agua',3]), name:'Alteração de Viscosidade', summary:'Altera a fluidez da água pertencente a uma técnica Suiton compatível.', stages:[1,2,3,4,5].map(level => `Altere até ${level} UA da própria técnica compatível.`), wiki:'alteracao-de-viscosidade', file:'wiki-skills-elemental.js' },
  { id:'modelagem_mineral', parent:'enrijecer_aprimorar', requires:skillReq(['enrijecer_aprimorar',5]), name:'Modelagem Mineral', summary:'Redistribui matéria de uma criação Doton própria sem criar volume adicional.', stages:[1,2,3,4,5].map(level => `Remodele até ${level} ${level === 1 ? 'casa conectada' : 'casas conectadas'} da criação sustentada.`), wiki:'modelagem-mineral', file:'wiki-skills-elemental.js' },
  { id:'fios_arsenal', parent:'shurikenjutsu', requires:[{type:'playerLevel',level:1}], name:'Fios do Arsenal', summary:'Usa fios ninja reais para recuperar projéteis, mudar trajetórias e preparar linhas.', stages:['Recupere projétil desimpedido ou puxe objeto leve com uma ação.','Altere uma vez a trajetória ao redor de apoio visível.','Prepare linha entre dois pontos.','Use uma resposta para tensionar fio preparado.','Controle até três fios e tensione-os juntos com uma ação.'], wiki:'fios-do-arsenal', file:'wiki-skills-fisico-complemento.js' },
  { id:'adaptacao_energia_natural', parent:'mestre_do_senjutsu', requires:skillReq(['vitalidade_continua',5],['mestre_do_senjutsu',5]), name:'Adaptação à Energia Natural', summary:'Prepara o corpo para internalizar energia natural sem curar HP ou conceder Modo Sábio.', stages:['A rejeição inicial sozinha não causa dano, perda de ação ou controle no primeiro turno.','Mova-se normalmente mantendo Senjutsu estabilizado, sem absorver energia nova em movimento.','Uma vez por cena, dano que quebraria concentração não expulsa a energia; dano e inconsciência continuam.','Aja ou use Jutsu sem segunda concentração enquanto mantém Senjutsu; não recebe ação extra.','Dentro do limite seguro, a manutenção normal não causa rejeição e libera Regeneração do Sábio.'], wiki:'adaptacao-a-energia-natural', file:'wiki-skills-fisico-complemento.js' }
];
const downstream = [
  {id:'liquido_pegajoso', parent:'alteracao_viscosidade', requires:skillReq(['alteracao_viscosidade',5])},
  {id:'dominio_suiton', parent:'liquido_pegajoso', requires:[...skillReq(['pressao_aquatica',5],['liquido_pegajoso',5]),{type:'playerLevel',level:30}]},
  {id:'dominio_doton', parent:'modelagem_mineral', requires:[...skillReq(['criador_muralhas',5],['modelagem_mineral',5]),{type:'playerLevel',level:30}]},
  {id:'regeneracao_do_sabio', parent:'adaptacao_energia_natural', requires:[...skillReq(['adaptacao_energia_natural',5]),{type:'playerLevel',level:25}]}
];
function loadArticles(file, exportExpression, setup = '') {
  const context = {skillArticleMetadata:{}};
  vm.createContext(context);
  vm.runInContext(setup + fs.readFileSync(path.resolve(file),'utf8') + `;globalThis.articleExport=${exportExpression};`,context);
  return new Map(context.articleExport.map(article => [article.id,article]));
}
const elemental = loadArticles('wiki-skills-elemental.js','elementalSkillArticles');
const physical = loadArticles('wiki-skills-fisico-complemento.js','physicalSkillArticles',fs.readFileSync(path.resolve('wiki-skills-fisico.js'),'utf8')+'\n');
const articlesByFile = {'wiki-skills-elemental.js':elemental,'wiki-skills-fisico-complemento.js':physical};
function description(def,article) {
  const extras = article.sections.map(([title,text]) => `• ${title}: ${text}`);
  return [`Descrição: ${def.summary}`,...def.stages.map((text,index) => `lvl ${index+1} → ${text}`),'Regras, exemplos e limites:',...extras].join('\n');
}
const catalog = await get(`${base}/game_data/skills_v1`);
const field = catalog.fields.Skills ? 'Skills' : 'skills';
const skills = js(catalog.fields[field]);
for (const def of definitions) {
  const article = articlesByFile[def.file].get(def.wiki);
  if (!article || article.status !== 'Aprovada') throw new Error(`Artigo aprovado ausente: ${def.wiki}`);
  let skill = skills.find(item => item.id === def.id);
  if (!skill) { skill={id:def.id,icon:def.file.includes('elemental')?'elemental':'fisico',buy:1}; skills.push(skill); }
  Object.assign(skill,{name:def.name,desc:description(def,article),parent:def.parent,max:5,requires:def.requires});
  if (skill.buy == null) skill.buy=1;
}
for (const update of downstream) {
  const skill=skills.find(item=>item.id===update.id);
  if (!skill) throw new Error(`Dependente ausente: ${update.id}`);
  Object.assign(skill,{parent:update.parent,requires:update.requires});
}
for (const def of [...definitions,...downstream]) {
  const skill=skills.find(item=>item.id===def.id);
  if (!skill || (definitions.includes(def) && skill.max!==5) || skill.parent!==def.parent || JSON.stringify(skill.requires)!==JSON.stringify(def.requires)) throw new Error(`Validação local falhou: ${def.id}`);
}
if (verify) {
  const docs=definitions.map(def=>`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`);
  const response=await fetch(`${base}:batchGet`,{method:'POST',headers,body:JSON.stringify({documents:docs})});
  if(!response.ok) throw new Error(`Verificação ${response.status}: ${await response.text()}`);
  const rows=await response.json();
  const found=new Map(rows.filter(row=>row.found).map(row=>[row.found.name.split('/').pop(),js({mapValue:{fields:row.found.fields}})]));
  for(const def of definitions){const rule=found.get(def.id);if(!rule||rule.max!==5||JSON.stringify(rule.requires)!==JSON.stringify(def.requires))throw new Error(`Regra divergente: ${def.id}`);}
  console.log(`Skills esquecidas verificadas: ${found.size}/${definitions.length}.`);
}
console.log(JSON.stringify({catalog:skills.length,createdOrUpdated:definitions.length,downstream:downstream.length,apply},null,2));
if(!apply){console.log('Prévia concluída: nada foi gravado.');process.exit(0);}
const backupDir=path.join(os.homedir(),'shogun-backups');fs.mkdirSync(backupDir,{recursive:true});
const backupPath=path.join(backupDir,`skills-esquecidas-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);fs.writeFileSync(backupPath,JSON.stringify({catalog},null,2));
const writes=[{update:{name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`,fields:{[field]:fv(skills)}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}}];
for(const def of definitions)writes.push({update:{name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`,fields:{max:fv(5),requires:fv(def.requires)}}});
for(const def of downstream)writes.push({update:{name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`,fields:{max:fv(skills.find(item=>item.id===def.id).max),requires:fv(def.requires)}}});
const result=await fetch(`${base}:batchWrite`,{method:'POST',headers,body:JSON.stringify({writes})});if(!result.ok)throw new Error(`Gravação ${result.status}: ${await result.text()}`);
const resultData=await result.json();for(const status of resultData.status??[])if(status.code)throw new Error(`Falha parcial: ${JSON.stringify(status)}`);
console.log(`Sincronização concluída. Backup: ${backupPath}`);
