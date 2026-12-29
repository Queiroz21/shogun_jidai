import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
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
  if (Object.hasOwn(value, 'arrayValue')) {
    return { arrayValue: { values: (value.arrayValue.values ?? []).map(canonical) } };
  }
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
};
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));




const vm = await import("node:vm");
const assert = (await import("node:assert/strict")).default;
const wiki = vm.createContext({ articles: [], skillArticleMetadata: {} });
vm.runInContext(fs.readFileSync("wiki-skills-lote-revisado.js","utf8"),wiki);
const pack = vm.runInContext("lotePerksRevisado",wiki);
const refs = `
arredar-projeteis mm_3867623470 punhos_de_chakra_aparar:2
rebatimento-pesado mm_3867626799 mm_3867623470:3
rebatimento-de-ninjutsu mm_3867626938 mm_3867626799:4
precisao-heroica mm_3915428178 lamina_longa:3
divisor-de-chakra mm_3915436580 mm_3915428178:4 fluxo_chakra:3
aparo-veloz mm_3915344432 lamina_pequena:3
lamina-desonesta mm_3915428347 lamina_pequena:3
cortar-tendoes mm_3915437377 mm_3915428347:4
estocada-rapida mm_3866033741 estocada_perfucao:2
ignorar-armadura mm_3915372173 mm_3866033741:3
ponto-vital-patife mm_3866033745 mm_3915372173:3
fenix-assassino mm_3866033746 mm_3866033745:4
ponto-vital-monge mm_3866033744 mm_3915372173:3
espancamento-disciplinar mm_3915373589 mm_3866033744:4
esmaga-elmos mm_3915420505 cacetada:3
arremessando mm_3915453201 mm_3915420505:3
demolidor-de-montanhas mm_3915456856 mm_3915453201:4
rebatendo mm_3915453367 mm_3915420505:4
rompe-armaduras mm_3915420598 cacetada:3
cortar-e-talhar mm_3915453586 mm_3915420598:3
senhor-da-colina mm_3915465642 mm_3915453586:4
aparar-com-haste mm_3915404005 impulso_circular:2
destreza-rotacional mm_3915396865 impulso_circular:2
manobras-de-apoio mm_3915399491 mm_3915396865:3
discipulo-do-rei-macaco mm_3915472363 mm_3915399491:4
aparar-projeteis-com-armas mm_3915482548 aparar_com_armas:2
cortar-projeteis mm_3866033738 mm_3915482548:3
duelo-de-desarme mm_3915523742 aparar_com_armas:3
defensor mm_3915475325 guarda_basica:2
barreira-de-aco mm_3915480239 mm_3915475325:3 fluxo_chakra:2
defesa-basica defesa_basica reflexos_de_combate:1
mantendo-a-guarda mantendo_a_guarda defesa_basica:1
selamento-de-chakra selamento_chakra selamento_energias:3
selo-de-confinamento selamento_confinamento selamento_chakra:3
deteccao-de-perigo deteccao_perigo paladar_agucado:2
termocepcao termocepcao reflexos_tateis:2
paladar-universal paladar_universal deteccao_perigo:2
controle-de-retina controle_retina precisao_visual:2
audicao-discriminatoria audicao_discriminatoria reflexos_auditivos:2
faro-animal faro_animal deteccao_odor:2
deteccao-por-odor deteccao_odor olfato_agucado:2
precisao-visual precisao_visual visao_agucado:2
reflexos-auditivos reflexos_auditivos audicao_agucado:2
reflexos-tateis reflexos_tateis tato_agucado:2
infusao-de-chakra infusao_de_chakra transferencia_de_chakra:1
cirurgia-de-guerra cirurgia_de_guerra Mestre_da_Medicina:3 cirurgia_isolada:1 infusao_de_chakra:2
amputamento-incisivo amputamento_incisivo regeneracao_avancada:2 Mestre_da_Medicina:4
alteracao-parcial criacao_e_alteracao_parcial controle_de_energia_espiritual_basica:2
alteracao-combinada criacao_e_alteracao_combinada criacao_e_alteracao_parcial:3
alteracao-completa criacao_e_alteracao_completa criacao_e_alteracao_combinada:3 fluxo_chakra:4
fundamentos-de-senjutsu fundamentos_de_senjutsu treinamento_sabio_sapo:1
mestre-do-senjutsu mestre_do_senjutsu fundamentos_de_senjutsu:5 infusao_de_chakra:2 fluxo_chakra:5
mestre-do-chakra-biju mestre_do_chakra_bijuu mm_3906625259:1 infusao_de_chakra:2 fluxo_chakra:5
mestre-das-maldicoes mestre_das_maldicoes infusao_de_chakra:2 controle_de_energia_espiritual_basica:3
controle-de-energia-mental-basica controle_energia_mental_1 nivel:1
controle-de-chakra-parasitario controle_chakra_parasitario controle_energia_mental_1:2
molde-yin-intermediario molde_yin_2 controle_energia_mental_1:3
molde-yin-avancado molde_yin_3 molde_yin_2:5
genjutsu-visual genjutsu_visual controle_chakra_parasitario:2
genjutsu-sonoro genjutsu_sonoro controle_chakra_parasitario:2
genjutsu-olfativo genjutsu_olfativo controle_chakra_parasitario:2
genjutsu-gustativo genjutsu_gustativo controle_chakra_parasitario:2
visao-do-pesadelo visao_pesadelo genjutsu_visual:3
melodia-do-pesadelo melodia_pesadelo genjutsu_sonoro:3
perfume-demoniaco perfume_demoniaco genjutsu_olfativo:3
polen-imperceptivel polem_imperceptivel genjutsu_olfativo:2
lingua-da-besta lingua_da_besta genjutsu_gustativo:2
interrogatorio-parasitario interrogatorio_parasitario controle_chakra_parasitario:2
navegacao-mental navegacao_mental interrogatorio_parasitario:3
composicao-sonora mm_3866095816 genjutsu_sonoro:3
primeiros-socorros primeiros_socorros nivel:1
medicina-intermediaria medicina_intermediaria primeiros_socorros:3
cirurgiao-de-humanos cirurgiao_humanos medicina_intermediaria:3
anatomia-e-medicina-legista anatomia_medicina_legista primeiros_socorros:2
medicina-veterinaria medicina_veterinaria primeiros_socorros:2
corpo-compartilhado corpo_compartilhado clan:Sakon nivel:10 corpo_compartilhado:1
moldagem-ossea moldagem_ossea clan:Kaguya nivel:10 moldagem_ossea:1
`.trim().split("\n").map(line=>line.trim().split(/\s+/));
const parents = {
  fundamentos_de_senjutsu:"treinamento_sabio_sapo", mestre_do_senjutsu:"fundamentos_de_senjutsu",
  mestre_do_chakra_bijuu:"mm_3906625259", corpo_compartilhado:"mm_3923926399", moldagem_ossea:"mm_3923926426"
};
const aliases = new Set(["divisor-de-chakra","fenix-assassino","composicao-sonora"]);
const markers = [
  ["treinamento_sabio_sapo","Treinamento Sábio do Pacto do Sapo","compreensao_basica_espaco","A ADM registra o marco após confirmar o pacto e a formação em cena."],
  ["mm_3906625259","Jinchūriki Perfeito","jinchuriki","A ADM registra o marco após confirmar controle estável da própria Bijū."]
];

const catalog=await api(base+"/game_data/skills_v1");
const catalogField=catalog.fields.Skills?"Skills":"skills";
const entries=catalog.fields[catalogField].arrayValue.values;
const byId=new Map(entries.map(r=>[r.mapValue.fields.id.stringValue,r.mapValue.fields]));
const before=structuredClone(catalog);
assert.equal(refs.length,77);
assert.equal(pack.length,77);
assert.equal(new Set(refs.map(([,id])=>id)).size,77);
const docs=await Promise.all([...refs.map(([,id])=>id),...markers.map(([id])=>id)].map(async id=>[id,await api(base+"/skill_purchase_rules/"+id,{},true)]));
const priorRules=new Map(docs);
const writes=[];
const requirementsFor=values=>requirements(...values.map(spec=>{
 const [id,raw]=spec.split(":");
 if(id==="clan")return {type:str("clan"),value:str(raw)};
 if(id==="nivel")return playerLevel(Number(raw));
 return skillLevel(id==="Mestre_da_Medicina"?"Mestre da Medicina":id,Number(raw));
}));
const makeRule=(id,max,reqs)=>{
 const old=priorRules.get(id);
 const name=old?.name??catalog.name.replace(/game_data\/skills_v1$/,"skill_purchase_rules/"+id);
 return {update:{name,fields:{max:int(max),requires:reqs}},updateMask:{fieldPaths:["max","requires","requiresByStage"]},
   currentDocument:old?{updateTime:old.updateTime}:{exists:false}};
};
function getOrCreate(id) {
 if(byId.has(id))return byId.get(id);
 assert.ok(Object.hasOwn(parents,id)||markers.some(([key])=>key===id),id);
 const fields={id:str(id),icon:str("chakra")};
 byId.set(id,fields); entries.push(map(fields)); return fields;
}
for(const [id,name,parent,desc] of markers){
 const s=getOrCreate(id);
 Object.assign(s,{name:str(name),parent:str(parent),desc:str(desc),max:int(0),requires:requirements()});
 writes.push(makeRule(id,0,requirements()));
}
for (const id of ["mm_3923926399", "mm_3923926426"]) {
  const guide = byId.get(id);
  assert.equal(Number(guide?.max?.integerValue), 0, id);
  guide.parent = str("KKG");
}
for(const [slug,id,...specs] of refs){
 const a=pack.find(entry=>entry.id===slug);
 assert.ok(a,slug);
 const s=getOrCreate(id);
 if(!s.name||aliases.has(slug))s.name=str(a.name);
 if(parents[id])s.parent=str(parents[id]);
 const requires=requirementsFor(specs);
 const desc=["Descrição: "+a.branch,...a.effects.map((effect,i)=>"lvl "+(i+1)+" → "+effect),"Regras fixas:","• "+a.rules,
   "• Exemplo 1: "+a.tests[0],"• Exemplo 2: "+a.tests[1]].join("\n");
 Object.assign(s,{desc:str(desc),requires,max:int(5),reviewStatus:str("approved"),wikiArticleId:str(slug)});
 delete s.requiresByStage;
 writes.push(makeRule(id,5,requires));
}
for(const [slug,id,...specs] of refs){
 const s=byId.get(id);
 assert.ok(byId.has(s.parent.stringValue),id+" sem pai");
 assert.equal(s.wikiArticleId.stringValue,slug);
 for(const spec of specs){
  const [key,level]=spec.split(":");
  if(["clan","nivel"].includes(key))continue;
  const needed=key==="Mestre_da_Medicina"?"Mestre da Medicina":key;
  assert.ok(byId.has(needed),id+" → "+needed);
  assert.ok(Number(byId.get(needed).max?.integerValue)>=Number(level)||markers.some(([marker])=>marker===needed),id+" → "+needed);
 }
 const seen=new Set([id]);
 let parent=s.parent.stringValue;
 while(parent){
  assert.ok(!seen.has(parent),id+" ciclo");
  seen.add(parent);
  parent=byId.get(parent)?.parent?.stringValue;
 }
}
writes.unshift({update:{name:catalog.name,fields:{[catalogField]:catalog.fields[catalogField]}},
 updateMask:{fieldPaths:[catalogField]},currentDocument:{updateTime:catalog.updateTime}});
console.log("77 perks e 2 marcos validados. "+writes.length+" escritas previstas no commit atômico.");
if(apply || process.argv.includes("--verificar")){
 if(apply){
 const folder=path.resolve("backups","skill-publications");
 fs.mkdirSync(folder,{recursive:true});
 fs.writeFileSync(path.join(folder,"lote-77-"+Date.now()+".json"),JSON.stringify({catalog:before,rules:Object.fromEntries(priorRules)},null,2));
 await api(base+":commit",{method:"POST",body:JSON.stringify({writes})});
 }
 const after=await api(base+"/game_data/skills_v1");
 const afterById=new Map(after.fields[catalogField].arrayValue.values.map(r=>[r.mapValue.fields.id.stringValue,r.mapValue.fields]));
 await Promise.all([...refs.map(([,id])=>id),...markers.map(([id])=>id)].map(async id=>{
   const rule=await api(base+"/skill_purchase_rules/"+id);
   const entry=afterById.get(id);
   assert.ok(same(entry,byId.get(id)),id);
   assert.ok(same(entry.requires,rule.fields.requires),id);
   assert.ok(same(entry.max,rule.fields.max),id);
 }));
 console.log("77 perks e 2 marcos publicados e relidos, com requisitos e links conferidos.");
}
