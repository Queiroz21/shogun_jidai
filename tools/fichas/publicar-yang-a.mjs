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
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
};
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));



const vm = await import("node:vm");
const assert = (await import("node:assert/strict")).default;
const read = file => fs.readFileSync(file,"utf8");
const wiki = vm.createContext({});
for (const [,file] of read("wiki-acervo-loader.js").matchAll(/"(wiki-[\w-]+\.js)(?:\?[^"]*)?"/g)) vm.runInContext(read(file),wiki);
const pack = vm.runInContext("yangASkills",wiki);
const articles = vm.runInContext("articles",wiki);
for (const skill of pack) {
  const article = articles.find(a=>a.id===skill.slug);
  assert.equal(article.status,"Aprovada");
  assert.equal(skill.stages.length,5);
  for (const related of article.related) assert.ok(articles.some(a=>a.id===related), related);
}

function donate(donor, target, amount, stage) {
  const caps=[10,15,20,25,30], rate=[90,90,80,80,75];
  const delivered=Math.min(caps[stage-1],amount,target.max-target.total);
  const cost=Math.ceil(delivered*rate[stage-1]/100);
  if (delivered<=0 || donor.total-donor.marked<cost) return false;
  donor.total-=cost;
  target.total+=delivered;
  target.marked+=delivered;
  return true;
}
function nextScene(ficha) { return {...ficha}; }
function rest(ficha, completed, full, recovery=0) {
  ficha.total=Math.min(ficha.max,ficha.total+recovery);
  if (completed && full) ficha.marked=0;
}
function cast(ficha, cost) {
  assert.ok(ficha.total>=cost);
  ficha.total-=cost;
  ficha.marked=Math.max(0,ficha.marked-cost);
}
const doctor={total:60,marked:0,max:60};
let ally={total:0,marked:0,max:40};
assert.ok(donate(doctor,ally,30,5));
assert.equal(doctor.total,37);
for (let i=0;i<20;i++) {
  ally=nextScene(ally);
  assert.equal(donate(ally,doctor,30,5),false);
  assert.equal(ally.marked,30);
}
rest(ally,true,false,5);
rest(ally,false,true);
assert.equal(donate(ally,doctor,10,1),false);
cast(ally,12);
assert.deepEqual(ally,{total:23,marked:18,max:40});
rest(ally,true,true,17);
assert.deepEqual(ally,{total:40,marked:0,max:40});
assert.ok(donate(ally,doctor,10,1));
console.log("Marcação preservada em 20 mudanças de cena, descanso parcial e descanso completo interrompido.");

const catalog=await api(base + "/game_data/skills_v1");
const field=catalog.fields.Skills ? "Skills" : "skills";
const all=catalog.fields[field].arrayValue.values;
const byId=new Map(all.map(entry=>[entry.mapValue.fields.id.stringValue,entry.mapValue.fields]));
const rules=new Map(await Promise.all(pack.map(async ({id})=>[id,await api(base+"/skill_purchase_rules/"+id,{},true)])));
const before={catalog:structuredClone(catalog),rules:Object.fromEntries(rules)};
const writes=[];
const app=read("app.js");
const check=vm.runInNewContext(app.slice(app.indexOf("function checkRequirements("),app.indexOf("function requirementLabel("))+"\ncheckRequirements;",{skills:[...byId].map(([id,skill])=>({id,name:skill.name.stringValue}))});
for (const skill of pack) {
  const {id}=skill;
  const existing=byId.get(id);
  assert.equal(Number(existing?.max?.integerValue),5,id);
  const requirementsRaw=skill.requires.map(r=>r.id ? {type:"skill",id:r.id,lvl:r.level} : {type:"playerLevel",level:r.level});
  const owned=Object.fromEntries(requirementsRaw.filter(r=>r.id).map(r=>[r.id,r.lvl]));
  assert.ok(check({id,requires:requirementsRaw},owned,{nivel:1}).unlocked,id);
  for (const r of requirementsRaw) {
    const bad=r.id ? {...owned,[r.id]:r.lvl-1} : owned;
    assert.equal(check({id,requires:requirementsRaw},bad,{nivel:r.id?1:0}).unlocked,false,id);
  }
  const requires=requirements(...skill.requires.map(r=>r.id?skillLevel(r.id,r.level):playerLevel(r.level)));
  const desc=["Descrição: "+skill.summary,...skill.stages.map((text,i)=>"lvl "+(i+1)+" → "+text),"Regras fixas:","• "+skill.rules].join("\n");
  Object.assign(existing,{desc:str(desc),requires,reviewStatus:str("approved")});
  const rule=rules.get(id);
  writes.push({
    update:{name:rule?.name ?? catalog.name.replace(/game_data\/skills_v1$/,"skill_purchase_rules/"+id),fields:{requires,max:int(5)}},
    updateMask:{fieldPaths:["requires","max"]},
    currentDocument:rule ? {updateTime:rule.updateTime} : {exists:false}
  });
}
writes.unshift({update:{name:catalog.name,fields:{[field]:catalog.fields[field]}},updateMask:{fieldPaths:[field]},currentDocument:{updateTime:catalog.updateTime}});
console.log(pack.length+" perks com cinco estágios e requisitos verificados.");
if (apply) {
  const folder=path.resolve("backups","skill-publications");
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,"yang-a-"+Date.now()+".json"),JSON.stringify(before,null,2));
  await api(base+":commit",{method:"POST",body:JSON.stringify({writes})});
  const published=await api(base+"/game_data/skills_v1");
  const publishedById=new Map(published.fields[field].arrayValue.values.map(entry=>[entry.mapValue.fields.id.stringValue,entry.mapValue.fields]));
  for (const {id} of pack) {
    const rule=await api(base+"/skill_purchase_rules/"+id);
    const perk=publishedById.get(id);
    assert.ok(same(perk,byId.get(id)),id);
    assert.ok(same(rule.fields.requires,perk.requires),id);
    assert.ok(same(rule.fields.max,perk.max),id);
  }
  console.log("Yang A publicado e relido no Firestore.");
}
