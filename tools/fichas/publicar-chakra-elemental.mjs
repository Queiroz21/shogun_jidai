import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
const parityOnly = process.argv.includes('--paridade');
const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refreshToken = config.tokens?.refresh_token;
if (!refreshToken) throw new Error('Firebase CLI sem login.');

const auth = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
    client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi'
  })
});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };

async function api(url, options = {}, allowMissing = false) {
  const response = await fetch(url, { ...options, headers });
  if (allowMissing && response.status === 404) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(`Firestore ${response.status}: ${JSON.stringify(result).slice(0, 500)}`);
  return result;
}

const str = value => ({ stringValue: value });
const int = value => ({ integerValue: String(value) });
const map = fields => ({ mapValue: { fields } });
const arr = values => ({ arrayValue: { values } });
const playerLevel = level => ({ type: str('playerLevel'), level: int(level) });
const skillLevel = (id, level) => ({ type: str('skill'), id: str(id), lvl: int(level) });
const requirements = (...entries) => arr(entries.map(map));
const canonical = value => {
  if (Array.isArray(value)) return value.map(canonical);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
};
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));


const vm = await import("node:vm");
const assert = (await import("node:assert/strict")).default;
const read = file => fs.readFileSync(file, "utf8");
const wiki = vm.createContext({ skillArticleMetadata: {} });
vm.runInContext(read("wiki-skills-elemental.js"), wiki);
const article = id => vm.runInContext("elementalSkillArticles", wiki).find(entry => entry.id === id);
const changes = new Map();
const req = (id, level) => ({ type: "skill", id, lvl: level });
const level25 = { type: "playerLevel", level: 25 };
const set = (id, patch) => changes.set(id, { ...changes.get(id), ...patch });
const describe = (slug, stages) => {
  const entry = article(slug);
  return ["Descrição: " + entry.summary, ...stages.map((text, i) => "lvl " + (i + 1) + " → " + text),
    "Regras fixas:", ...entry.sections.filter(([label]) => label === "Limites").map(([, text]) => "• " + text)].join("\n");
};
const affinity = ["E", "D", "C", "B", "A"].map((rank, i) => "Autoriza aprender Rank " + rank + " junto com os requisitos de Molde." + (i === 4 ? " Concede a Chave elemental." : ""));
for (const id of ["raiton","suiton"]) set(id, {reviewStatus:"approved",desc:describe("afinidade-" + id, affinity)});
for (const [id, slug, unit] of [
  ["centelha_interna","centelha-interna","de calor"],
  ["pulso_eletrico","pulso-eletrico","de pulso"],
  ["conexao_solo","conexao-com-o-solo","de conexão"]
]) set(id, {reviewStatus:"approved",desc:describe(slug, Array.from({length:5}, (_,i) =>
  "Autoriza o nível " + (i+1) + " " + unit + " quando a ficha da técnica o prevê."))});

const elementalPaths = [
  ["katon","pressao_incandescente","propagacao_ignea"],
  ["fuuton","corte_aprimorado","propagacao_aerea"],
  ["raiton","penetracao_relampago","propagacao_eletrica"],
  ["doton","criador_muralhas","modelagem_mineral"],
  ["suiton","pressao_aquatica","liquido_pegajoso"]
];
for (const [element, a, b] of elementalPaths) {
  const id = "dominio_" + element;
  const entry = article("dominio-" + element);
  const stages = entry.sections.filter(([label]) => /^Nível [1-5]/.test(label)).map(([, text]) => text);
  assert.equal(stages.length, 5, id);
  const requiresByStage = Object.fromEntries([2,3,4,5,5].map((n,i) => [
    i+1, [level25, req(element,5), req(a,n), req(b,n)]
  ]));
  set(id, {requires:requiresByStage[1],requiresByStage,
    desc:describe(entry.id, stages), reviewStatus:"approved"});
}
for (const id of ["lamina_vento","pressao_ventos"]) set(id, {parent:"sensibilidade_aerea",requires:[req("sensibilidade_aerea",3)]});
for (const id of ["fluxo_aereo","aperto_vampirico"]) set(id, {max:0,requires:[],reviewStatus:"disabled",desc:"Em revisão."});
set("mm_3913687909", {
  parent:"criacao_de_agua",max:5,reviewStatus:"approved",requires:[req("suiton",2),req("criacao_de_agua",1)],
  desc:describe("lamina-aquatica",article("lamina-aquatica").sections[0][1].split(/\s+[2-5] — /).map(s=>s.replace(/^1 — /,""))) +
    "\n• Declare um Jutsu aprendido cuja ficha autorize corte. A perk não tem ativação própria. CH, UA, alcance, dano e reação vêm do Jutsu."
});

const parityRequirements = [
  ["fluxo_termico", "centelha_interna"],
  ["combustao_aprimorada", "centelha_interna"],
  ["pressao_incandescente", "fluxo_termico"],
  ["propagacao_ignea", "combustao_aprimorada"],
  ["pressao_aquatica", "manipulacao_correntes"],
  ["liquido_pegajoso", "alteracao_viscosidade"]
];
if (parityOnly) {
  const blade = changes.get("mm_3913687909");
  changes.clear();
  changes.set("mm_3913687909", blade);
}
for (const [id, prerequisite] of parityRequirements) set(id, {requires:[req(prerequisite,3)]});

const decode = value => value?.mapValue ? Object.fromEntries(Object.entries(value.mapValue.fields ?? {}).map(([k,v])=>[k,decode(v)]))
  : value?.arrayValue ? (value.arrayValue.values ?? []).map(decode)
  : value?.integerValue != null ? Number(value.integerValue)
  : value?.stringValue ?? value?.booleanValue ?? value?.doubleValue;
const encode = value => typeof value === "number" ? int(value) : typeof value === "string" ? str(value)
  : Array.isArray(value) ? arr(value.map(encode)) : map(Object.fromEntries(Object.entries(value).map(([k,v])=>[k,encode(v)])));

const catalog = await api(base + "/game_data/skills_v1");
const field = catalog.fields.Skills ? "Skills" : "skills";
const entries = catalog.fields[field].arrayValue.values;
const oldById = new Map(entries.map(entry => [decode(entry.mapValue.fields.id), entry]));
const rules = new Map(await Promise.all([...changes.keys()].map(async id => [id, await api(base + "/skill_purchase_rules/" + id, {}, true)])));
const before = {catalog:structuredClone(catalog),rules:Object.fromEntries(rules)};
for (const id of changes.keys()) assert.ok(oldById.has(id), id);
const rows = new Map([...oldById].map(([id, entry]) => [id, { ...decode(entry), ...changes.get(id) }]));
const app = read("app.js");
const checks = vm.runInNewContext(app.slice(app.indexOf("function checkRequirements("), app.indexOf("function requirementLabel(")) + "\ncheckRequirements;", {skills:[...rows.values()]});
function route(id, target, playerLevel, owned = {}) {
  const s = rows.get(id);
  assert.ok(s?.max >= target, id);
  for (let stage = (owned[id] ?? 0) + 1; stage <= target; stage++) {
    const requirements = s.requiresByStage?.[stage] ?? s.requires;
    for (const r of requirements[0]?.all ?? requirements) {
      if ((r.type ?? "skill") === "skill") route(r.id ?? r.skillId, r.lvl ?? r.level, playerLevel, owned);
    }
    assert.ok(checks(s, owned, {nivel:playerLevel}).unlocked, id + " " + stage);
    owned[id] = stage;
  }
  return owned;
}
for (const [element,a,b] of elementalPaths) {
  const id = "dominio_" + element;
  const s = rows.get(id);
  const entry = route(id,1,25);
  const full = route(id,5,25,{...entry});
  const cost = owned => Object.values(owned).reduce((sum, n) => sum+n,0);
  assert.ok(cost(full)<=48);
  if (element === "katon" || element === "suiton") {
    assert.equal(cost(full),30,id);
    for (const [perk, prerequisite] of parityRequirements.filter(([perk]) => full[perk])) {
      assert.ok(checks(rows.get(perk),full,{nivel:25}).unlocked);
      assert.equal(checks(rows.get(perk),{...full,[prerequisite]:2},{nivel:25}).unlocked,false);
    }
  }
  assert.equal(checks(s,{...entry,[id]:0},{nivel:24}).unlocked,false);
  for (let stage=1; stage<=5; stage++) {
    const minimum=[2,3,4,5,5][stage-1];
    const owned={ [id]:stage-1, [element]:5, [a]:minimum,[b]:minimum };
    assert.ok(checks(s,owned,{nivel:25}).unlocked);
    for (const skill of [element,a,b]) assert.equal(checks(s,{...owned,[skill]:owned[skill]-1},{nivel:25}).unlocked,false);
  }
  console.log(id + ": entrada " + cost(entry) + " Perks; completo " + cost(full) + " Perks");
}
route("mm_3913687909",5,25);
for (const id of ["fluxo_aereo","aperto_vampirico"]) assert.equal(rows.get(id).max,0);
const writes = [...changes].map(([id, patch]) => {
  const final = rows.get(id);
  Object.assign(oldById.get(id).mapValue.fields, encode(patch).mapValue.fields);
  const fields = {max: int(final.max), requires:encode(final.requires)};
  if (patch.requiresByStage) fields.requiresByStage = encode(patch.requiresByStage);
  const rule = rules.get(id);
  return {update:{name:rule?.name ?? catalog.name.replace(/game_data\/skills_v1$/, "skill_purchase_rules/" + id),fields},
    updateMask:{fieldPaths:Object.keys(fields)},currentDocument:rule ? {updateTime:rule.updateTime} : {exists:false}};
});
writes.unshift({update:{name:catalog.name,fields:{[field]:catalog.fields[field]}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}});
if (!apply) {
  console.log("Validação concluída. Sem gravação.");
} else {
  const dir = path.resolve("backups", "skill-publications");
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"elemental-" + Date.now() + ".json"),JSON.stringify(before,null,2));
  await api(base + ":commit",{method:"POST",body:JSON.stringify({writes})});
  const published = await api(base + "/game_data/skills_v1");
  const publishedById = new Map(published.fields[field].arrayValue.values.map(entry=>[decode(entry.mapValue.fields.id),decode(entry)]));
  for (const [id,patch] of changes) {
    const actual = publishedById.get(id);
    for (const [key,value] of Object.entries(patch)) assert.ok(same(actual[key],value),id + ": " + key);
    const rule = await api(base + "/skill_purchase_rules/" + id);
    assert.ok(same(decode(rule.fields.requires),actual.requires));
    assert.equal(decode(rule.fields.max),actual.max);
    assert.ok(same(decode(rule.fields.requiresByStage),actual.requiresByStage));
  }
  console.log(changes.size + " perks publicadas e verificadas.");
}
