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

const level = [{ type:'playerLevel', level:1 }];
const requirements = (...items) => items.map(([id,lvl]) => ({ type:'skill', id, lvl }));
const definitions = [
  ['fundamentos_oficina','fundamentos-de-oficina','artesanato_simples',level],
  ['projeto_marionete','projeto-de-marionete','fundamentos_oficina',requirements(['fundamentos_oficina',1])],
  ['estrutura_articulada','estrutura-articulada','projeto_marionete',requirements(['projeto_marionete',1])],
  ['compartimentos_internos','compartimentos-internos','projeto_marionete',requirements(['projeto_marionete',1])],
  ['manutencao_marionetes','manutencao-de-marionetes','projeto_marionete',requirements(['projeto_marionete',1])],
  ['mecanismos_combate','mecanismos-de-combate','projeto_marionete',requirements(['projeto_marionete',2],['mecanismos_simples',3])],
  ['interfaces_armamento','interfaces-de-armamento','compartimentos_internos',requirements(['compartimentos_internos',2],['mecanismos_combate',1])],
  ['pecas_precisao','pecas-de-precisao','mecanismos_combate',requirements(['fundamentos_oficina',3],['mecanismos_simples',3])],
  ['conducao_chakra_marionetes','conducao-de-chakra-para-marionetes','pecas_precisao',requirements(['projeto_marionete',3],['pecas_precisao',2],['fluxo_chakra',2])],
  ['corpo_modular','corpo-modular','estrutura_articulada',requirements(['estrutura_articulada',4],['compartimentos_internos',4],['interfaces_armamento',3])]
].map(([id,wikiId,parent,requires]) => ({ id,wikiId,parent,requires }));

const context = { skillArticleMetadata:{} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.resolve('wiki-skills-mental.js'),'utf8') + ';globalThis.mentalExport=mentalSkillArticles;', context);
const articles = new Map(context.mentalExport.map(article => [article.id, article]));
function description(article) {
  const stages = article.sections.find(([title]) => title === 'Estágios')?.[1] ?? '';
  const matches = [...stages.matchAll(/Nível\s+(\d)(?:\s*[:—,.-])?\s+(.+?)(?=\s+Nível\s+\d(?:\s*[:—,.-])?\s+|$)/g)];
  if (matches.length !== 5) throw new Error(`A ficha ${article.id} não possui cinco estágios interpretáveis.`);
  const extras = article.sections.filter(([title]) => title !== 'Estágios').map(([title,text]) => `• ${title}: ${text}`);
  return [`Descrição: ${article.summary}`,...matches.map(match => `lvl ${match[1]} → ${match[2].trim()}`),'Regras, exemplos e limites:',...extras].join('\n');
}

const catalog = await get(`${base}/game_data/skills_v1`);
const field = catalog.fields.Skills ? 'Skills' : 'skills';
const skills = js(catalog.fields[field]);
if (!Array.isArray(skills)) throw new Error('Catálogo de Skills não está em lista.');
for (const def of definitions) {
  const article = articles.get(def.wikiId);
  if (!article || article.status !== 'Aprovada') throw new Error(`Artigo aprovado ausente: ${def.wikiId}`);
  let skill = skills.find(item => item.id === def.id);
  if (!skill) { skill = { id:def.id, icon:'mental', buy:1 }; skills.push(skill); }
  Object.assign(skill, { name:article.name, desc:description(article), parent:def.parent, max:5, requires:def.requires });
  if (skill.buy == null) skill.buy = 1;
}
const duplicateIds = skills.map(skill => skill.id).filter((id,index,list) => list.indexOf(id) !== index);
if (duplicateIds.length) throw new Error(`IDs duplicados: ${[...new Set(duplicateIds)].join(', ')}`);
for (const def of definitions) {
  const skill = skills.find(item => item.id === def.id);
  if (!skill || skill.max !== 5 || skill.parent !== def.parent || JSON.stringify(skill.requires) !== JSON.stringify(def.requires)) throw new Error(`Validação local falhou: ${def.id}`);
}

if (verify) {
  const documents = definitions.map(def => `projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`);
  const response = await fetch(`${base}:batchGet`, { method:'POST', headers, body:JSON.stringify({documents}) });
  if (!response.ok) throw new Error(`Verificação das regras ${response.status}: ${await response.text()}`);
  const rows = await response.json();
  const found = new Map(rows.filter(row => row.found).map(row => [row.found.name.split('/').pop(), js({mapValue:{fields:row.found.fields}})]));
  for (const def of definitions) {
    const rule = found.get(def.id);
    if (!rule || rule.max !== 5 || JSON.stringify(rule.requires) !== JSON.stringify(def.requires)) throw new Error(`Regra de compra divergente: ${def.id}`);
  }
  console.log(`Marionetismo verificado: ${found.size}/${definitions.length}.`);
}

console.log(JSON.stringify({ catalog:skills.length, definitions:definitions.length, apply }, null, 2));
for (const def of definitions) console.log(`${def.id}: ${def.parent} | ${def.requires.map(item => item.type === 'skill' ? `${item.id} ${item.lvl}` : `nível ${item.level}`).join(' + ')}`);
if (!apply) { console.log('Prévia concluída: nada foi gravado.'); process.exit(0); }

const backupDir = path.join(os.homedir(),'shogun-backups');
fs.mkdirSync(backupDir,{recursive:true});
const backupPath = path.join(backupDir,`marionetismo-${new Date().toISOString().replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(backupPath,JSON.stringify({catalog},null,2));
const writes = [{
  update:{ name:`projects/${project}/databases/(default)/documents/game_data/skills_v1`, fields:{ [field]:fv(skills) } },
  updateMask:{ fieldPaths:[field] }, currentDocument:{ updateTime:catalog.updateTime }
}];
for (const def of definitions) writes.push({ update:{ name:`projects/${project}/databases/(default)/documents/skill_purchase_rules/${def.id}`, fields:{ max:fv(5), requires:fv(def.requires) } } });
const result = await fetch(`${base}:batchWrite`, { method:'POST', headers, body:JSON.stringify({writes}) });
if (!result.ok) throw new Error(`Gravação ${result.status}: ${await result.text()}`);
const resultData = await result.json();
for (const status of resultData.status ?? []) if (status.code) throw new Error(`Falha parcial: ${JSON.stringify(status)}`);
console.log(`Migração concluída. Backup: ${backupPath}`);
