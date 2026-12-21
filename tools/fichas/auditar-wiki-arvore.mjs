import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', { method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'}, body:new URLSearchParams({ grant_type:'refresh_token', refresh_token:refresh, client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const response = await fetch(`${base}/game_data/skills_v1`, { headers:{authorization:`Bearer ${token}`} });
if (!response.ok) throw new Error(`Firestore ${response.status}: ${await response.text()}`);
const document = await response.json();
const js = value => !value ? undefined
  : 'stringValue' in value ? value.stringValue
  : 'integerValue' in value ? Number(value.integerValue)
  : 'doubleValue' in value ? value.doubleValue
  : 'booleanValue' in value ? value.booleanValue
  : 'arrayValue' in value ? (value.arrayValue.values ?? []).map(js)
  : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([key, child]) => [key, js(child)]))
  : undefined;
const skills = js(document.fields.Skills ?? document.fields.skills);
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const byId = new Map(skills.map(skill => [skill.id, skill]));
const byName = new Map();
for (const skill of skills) {
  const key = normalize(skill.name);
  if (!byName.has(key)) byName.set(key, []);
  byName.get(key).push(skill);
}
const files = fs.readdirSync('.').filter(file => /^wiki-skills-.*\.js$/.test(file));
const canonicalAliases = {
  'visao-por-debaixo-da-roupa':'visao_por_de_baixo_da_roupa',
  'visao-chakra-avancada-byakugan':'visao_de_chakra_avancado',
  'deteccao-microlesoes':'deteccao_de_micro_lesoes',
  'sequencia-impulsos-palmadas':'sequencia_de_impulso_palmadas',
  'liberacao-tenketsu-extrema':'liberacao_de_chakra_por_tenketsu_extremo',
  'afinidade-katon':'katon',
  'afinidade-fuuton':'fuuton',
  'afinidade-doton':'doton',
  'atribuicao-de-caracteristica':'atibuicao_caracteristica',
  'ambidestria':'ambidestresia',
  'treinamento-de-mensageiro':'treinamento_de_menssageiro'
};
const guideArticles = new Set(['kekkei-genkai-em-manutencao']);
const articles = [];
const pattern = /\{\s*id:\s*"([^"]+)"\s*,\s*name:\s*"([^"]+)"[\s\S]*?status:\s*"Aprovada"/g;
for (const file of files) {
  const source = fs.readFileSync(file,'utf8');
  for (const match of source.matchAll(pattern)) articles.push({ file, wikiId:match[1], name:match[2] });
}
const unique = [...new Map(articles.map(article => [`${article.file}:${article.wikiId}`,article])).values()];
const results = unique.map(article => {
  if (guideArticles.has(article.wikiId)) return { ...article, skillId:null, max:0, parent:null, duplicateNameIds:'', issue:null, guide:true };
  const candidateIds = [canonicalAliases[article.wikiId], article.wikiId, article.wikiId.replaceAll('-','_')].filter(Boolean);
  const exactId = candidateIds.map(id => byId.get(id)).find(Boolean);
  const sameName = byName.get(normalize(article.name)) ?? [];
  const skill = exactId ?? sameName.find(item => Number(item.max) > 0) ?? sameName[0];
  return { ...article, skillId:skill?.id ?? null, max:skill?.max ?? null, parent:skill?.parent ?? null, duplicateNameIds:sameName.map(item => `${item.id}:${item.max}`).join(','), issue:!skill ? 'SEM_NO_NA_ARVORE' : Number(skill.max) <= 0 ? 'APROVADA_MAS_BLOQUEADA' : null };
});
const issues = results.filter(result => result.issue);
const summary = {
  catalogSkills:skills.length,
  approvedWikiArticles:results.length,
  matched:results.filter(result => result.skillId).length,
  approvedButBlocked:issues.filter(result => result.issue === 'APROVADA_MAS_BLOQUEADA').length,
  approvedWithoutTreeNode:issues.filter(result => result.issue === 'SEM_NO_NA_ARVORE').length
};
console.log(JSON.stringify(summary,null,2));
for (const issue of issues) console.log(`${issue.issue}\t${issue.file}\t${issue.wikiId}\t${issue.name}\t${issue.skillId ?? '-'}\t${issue.duplicateNameIds || '-'}`);
const search = process.argv.find(argument => argument.startsWith('--buscar='))?.slice(9);
if (search) {
  const terms = normalize(search).split('_').filter(Boolean);
  console.log('\nCANDIDATOS');
  for (const skill of skills.filter(item => terms.some(term => normalize(`${item.id} ${item.name}`).includes(term)))) {
    console.log(`${skill.id}\t${skill.name}\tmax=${skill.max}\tparent=${skill.parent}\trequires=${JSON.stringify(skill.requires ?? [])}`);
    if (process.argv.includes('--descricoes')) console.log(String(skill.desc ?? '').replace(/\s+/g,' ').slice(0,900));
  }
}
