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
  : 'nullValue' in value ? null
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
async function get(url) { const response = await fetch(url, { headers }); if (!response.ok) throw new Error(`Firestore ${response.status}: ${await response.text()}`); return response.json(); }

const root = [{ type:'playerLevel', level:1 }];
const req = (id, lvl) => [{ type:'skill', id, lvl }];
const definitions = [
  ['determinacao_feroz','determinacao-feroz','foco_concentracao',root,'mm_3866195882'],
  ['devocao_inabalavel','devocao-inabalavel','determinacao_feroz',req('determinacao_feroz',5),'mm_3866196008'],
  ['aquietar_a_mente','aquietar-a-mente','foco_concentracao',root,'mm_3866197625'],
  ['tranquilidade_do_sabio','tranquilidade-do-sabio','aquietar_a_mente',req('aquietar_a_mente',5),'mm_3866206917'],
  ['estrategista_paciente','estrategista-paciente','foco_concentracao',root,'mm_3866200352'],
  ['estrategista_relampago','estrategista-relampago','estrategista_paciente',req('estrategista_paciente',5),'mm_3866207203'],
  ['investigacao_de_campo','investigacao-de-campo','reconhecimento_terreno',root,'mm_3866178587'],
  ['analitico','analitico','investigacao_de_campo',req('investigacao_de_campo',5),'mm_3906616740'],
  ['explorador_ardiloso','explorador-ardiloso','reconhecimento_terreno',root,'mm_3866180339'],
  ['leitura_cartografica','leitura-cartografica','explorador_ardiloso',req('explorador_ardiloso',5),'mm_3906616732'],
  ['cacador_amador','cacador-amador','reconhecimento_terreno',root,'mm_3906612389'],
  ['leitura_olfativa','leitura-olfativa','cacador_amador',[{type:'skill',id:'cacador_amador',lvl:3},{type:'skill',id:'olfato_agucado',lvl:1}],'mm_3906612774'],
  ['leitura_vestigios_naturais','leitura-vestigios-naturais','cacador_amador',req('cacador_amador',5),'mm_3906612418'],
  ['passos_de_cacador','passos-de-cacador','cacador_amador',req('cacador_amador',5),'mm_3906612926'],
  ['rastreador_avido','rastreador-avido','leitura_vestigios_naturais',[{type:'skill',id:'leitura_vestigios_naturais',lvl:5},{type:'skill',id:'leitura_olfativa',lvl:3}],'mm_3906612820'],
  ['preparacao_armadilhas','preparacao-armadilhas','criacao_armadilhas',root,null],
  ['fios_ativacao','fios-ativacao','preparacao_armadilhas',req('preparacao_armadilhas',1),'mm_3868273548'],
  ['fios_translucidos','fios-translucidos','fios_ativacao',req('fios_ativacao',5),'mm_3868274004'],
  ['armadilhas_terrestres_basicas','armadilhas-terrestres-basicas','preparacao_armadilhas',req('preparacao_armadilhas',2),'mm_3868274125'],
  ['armadilhas_terrestres_intermediarias','armadilhas-terrestres-intermediarias','armadilhas_terrestres_basicas',[{type:'skill',id:'armadilhas_terrestres_basicas',lvl:5},{type:'skill',id:'preparacao_armadilhas',lvl:5}],'mm_3868274288'],
  ['mecanismos_simples','mecanismos-simples','preparacao_armadilhas',req('preparacao_armadilhas',3),'mm_3868460701'],
  ['mecanismos_avancados','mecanismos-avancados','mecanismos_simples',req('mecanismos_simples',5),'mm_3868460851'],
  ['dispersores_fumaca','dispersores-fumaca','preparacao_armadilhas',req('preparacao_armadilhas',3),'mm_3868461064'],
  ['dispersores_direcionados','dispersores-direcionados','dispersores_fumaca',[{type:'skill',id:'dispersores_fumaca',lvl:5},{type:'skill',id:'mecanismos_simples',lvl:3}],'mm_3868461205'],
  ['desarme_tecnico','desarme-tecnico','preparacao_armadilhas',req('preparacao_armadilhas',3),null]
].map(([id,wikiId,parent,requires,legacy]) => ({id,wikiId,parent,requires,legacy}));

const context = { skillArticleMetadata:{} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.resolve('wiki-skills-mental.js'),'utf8') + ';globalThis.mentalExport=mentalSkillArticles;', context);
const articles = new Map(context.mentalExport.map(article => [article.id, article]));
function description(article) {
  const stages = article.sections.find(([title]) => title === 'Estágios')?.[1] ?? '';
  const matches = [...stages.matchAll(/Nível\s+(\d)(?:\s*[:—,.-])?\s+(.+?)(?=\s+Nível\s+\d(?:\s*[:—,.-])?\s+|$)/g)];
  if (matches.length !== 5) throw new Error(`A ficha ${article.id} não possui cinco estágios interpretáveis.`);
  const limits = article.sections.filter(([title]) => /Fraquezas|Limites|Ficha obrigatória|Resolução|Três etapas|Forma e quantidade/.test(title)).map(([title,text]) => `• ${title}: ${text}`);
  return [`Descrição: ${article.summary}`,...matches.map(match => `lvl ${match[1]} → ${match[2].trim()}`),'Regras fixas:',...limits].join('\n');
}

const catalog = await get(`${base}/game_data/skills_v1`);
const field = catalog.fields.Skills ? 'Skills' : 'skills';
const skills = js(catalog.fields[field]);
if (!Array.isArray(skills)) throw new Error('Catálogo de Skills não está em lista.');
const legacyMap = Object.fromEntries(definitions.filter(def => def.legacy).map(def => [def.legacy, def.id]));
const idsBefore = new Set(skills.map(skill => skill.id));
for (const def of definitions) {
  const article = articles.get(def.wikiId);
  if (!article) throw new Error(`Artigo ausente: ${def.wikiId}`);
  let skill = skills.find(item => item.id === def.id);
  const legacySkill = def.legacy ? skills.find(item => item.id === def.legacy) : undefined;
  if (skill && legacySkill) throw new Error(`Duplicidade antes da migração: ${def.id} e ${def.legacy}`);
  if (!skill && legacySkill) { skill = legacySkill; skill.id = def.id; }
  if (!skill) { skill = { id:def.id, icon:'mental', buy:1 }; skills.push(skill); }
  Object.assign(skill, { name:article.name, desc:description(article), parent:def.parent, max:5, requires:def.requires });
  if (skill.buy == null) skill.buy = 1;
}
for (const skill of skills) {
  if (legacyMap[skill.parent]) skill.parent = legacyMap[skill.parent];
  if (Array.isArray(skill.requires)) for (const requirement of skill.requires) if (legacyMap[requirement.id]) requirement.id = legacyMap[requirement.id];
}
const duplicateIds = skills.map(skill => skill.id).filter((id,index,list) => list.indexOf(id) !== index);
if (duplicateIds.length) throw new Error(`IDs duplicados: ${[...new Set(duplicateIds)].join(', ')}`);
for (const def of definitions) {
  const skill = skills.find(item => item.id === def.id);
  if (!skill || skill.max !== 5 || !skill.requires?.length || skill.parent !== def.parent) throw new Error(`Validação falhou: ${def.id}`);
}
if (verify) {
  const documents = definitions.map(def => `projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`);
  const response = await fetch(`${base}:batchGet`, { method:'POST', headers, body:JSON.stringify({documents}) });
  if (!response.ok) throw new Error(`Verificação das regras ${response.status}: ${await response.text()}`);
  const responseText = (await response.text()).trim();
  let lines;
  try {
    const parsed = JSON.parse(responseText);
    lines = Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    lines = responseText.split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
  }
  const found = new Map(lines.filter(line => line.found).map(line => [line.found.name.split('/').pop(), js({mapValue:{fields:line.found.fields}})]));
  for (const def of definitions) {
    const rule = found.get(def.id);
    if (!rule || rule.max !== 5 || JSON.stringify(rule.requires) !== JSON.stringify(def.requires)) throw new Error(`Regra de compra divergente: ${def.id}`);
  }
  console.log(`Regras de compra verificadas: ${found.size}/${definitions.length}.`);
}

const affectedFichas = [];
let pageToken = '';
do {
  const page = await get(`${base}/fichas?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`);
  for (const document of page.documents ?? []) {
    const owned = js(document.fields.skills);
    if (!owned || typeof owned !== 'object') continue;
    const legacyOwned = Object.keys(owned).filter(id => legacyMap[id]);
    if (!legacyOwned.length) continue;
    const migrated = {...owned};
    for (const oldId of legacyOwned) {
      const newId = legacyMap[oldId];
      migrated[newId] = Math.max(Number(migrated[newId]) || 0, Number(migrated[oldId]) || 0);
      delete migrated[oldId];
    }
    affectedFichas.push({ name:document.name, updateTime:document.updateTime, before:owned, after:migrated });
  }
  pageToken = page.nextPageToken ?? '';
} while (pageToken);

console.log(JSON.stringify({ catalogBefore:idsBefore.size, catalogAfter:skills.length, migratedLegacyDefinitions:definitions.filter(def => def.legacy && idsBefore.has(def.legacy)).length, createdDefinitions:definitions.filter(def => !idsBefore.has(def.id) && !(def.legacy && idsBefore.has(def.legacy))).length, affectedFichas:affectedFichas.length }, null, 2));
for (const def of definitions) console.log(`${def.id}: ${def.parent} | ${def.requires.map(item => item.type === 'skill' ? `${item.id} ${item.lvl}` : `nível ${item.level}`).join(' + ')}`);
if (!apply) { console.log('Prévia concluída: nada foi gravado.'); process.exit(0); }

const backupDir = path.join(os.homedir(),'shogun-backups');
fs.mkdirSync(backupDir,{recursive:true});
const backupPath = path.join(backupDir,`mental-skills-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(backupPath,JSON.stringify({catalog,affectedFichas},null,2));
const writes = [{
  update:{ name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`, fields:{ [field]:fv(skills) } },
  updateMask:{ fieldPaths:[field] }, currentDocument:{ updateTime:catalog.updateTime }
}];
for (const def of definitions) writes.push({ update:{ name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`, fields:{ max:fv(5), requires:fv(def.requires) } } });
for (const ficha of affectedFichas) writes.push({ update:{ name:ficha.name, fields:{ skills:fv(ficha.after) } }, updateMask:{fieldPaths:['skills']}, currentDocument:{updateTime:ficha.updateTime} });
const result = await fetch(`${base}:batchWrite`, { method:'POST', headers, body:JSON.stringify({writes}) });
if (!result.ok) throw new Error(`Gravação ${result.status}: ${await result.text()}`);
const resultData = await result.json();
for (const status of resultData.status ?? []) if (status.code) throw new Error(`Falha parcial: ${JSON.stringify(status)}`);
console.log(`Migração concluída. Backup: ${backupPath}`);
