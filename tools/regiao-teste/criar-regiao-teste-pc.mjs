// Cria o "País de Hinode (região de teste)" no Firestore pelo PC, com o login do Firebase CLI.
// Porta a lógica do botão "Criar" de vila-exemplo.js. Por padrão só cria: se o local já existir, para sem gravar.
// Uso (na raiz do repo): node tools/regiao-teste/criar-regiao-teste-pc.mjs [--recriar]
//   --recriar  se o país já existir, sobrescreve o local (mantém o createdAt antigo), o desenho e os lotes
//              do JSON, e apaga os lotes do país que não estão no JSON.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJETO = "shogunjidai-11c32";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const nomeDoc = (col, id) => `projects/${PROJETO}/databases/(default)/documents/${col}/${id}`;
const idDe = d => d.name.split("/").pop();
const RECRIAR = process.argv.includes("--recriar");

async function token() {
  if (process.env.FIRESTORE_TOKEN) return process.env.FIRESTORE_TOKEN;
  const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  const refresh = cfg.tokens?.refresh_token;
  if (!refresh) throw new Error("Firebase CLI sem login (rode: firebase login)");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh,
      client_id: "563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com",
      client_secret: "j9iVZfS8kkCEFUPaAeJV0sAi" }) });
  const j = await r.json();
  if (!j.access_token) throw new Error("Não consegui o token: " + JSON.stringify(j));
  return j.access_token;
}
let TOKEN;
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" } });
  const j = await r.json();
  if (!r.ok) { const e = new Error(`${r.status} ${url}: ${JSON.stringify(j).slice(0, 400)}`); e.status = r.status; throw e; }
  return j;
}
async function listar(col) {
  const out = []; let pageToken = "";
  do {
    const j = await api(`${BASE}/${col}?pageSize=300${pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : ""}`);
    out.push(...(j.documents || [])); pageToken = j.nextPageToken || "";
  } while (pageToken);
  return out;
}

// ---- conversão JS <-> REST (como o SDK web: inteiro seguro vira integerValue) ----
const val = v => {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(val) } };
  return { mapValue: { fields: campos(v) } };
};
const campos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)]));
const js = x => {
  if (!x) return undefined;
  if ("stringValue" in x) return x.stringValue;
  if ("integerValue" in x) return Number(x.integerValue);
  if ("doubleValue" in x) return x.doubleValue;
  if ("booleanValue" in x) return x.booleanValue;
  if ("nullValue" in x) return null;
  if ("timestampValue" in x) return x.timestampValue;
  if ("arrayValue" in x) return (x.arrayValue.values || []).map(js);
  if ("mapValue" in x) return Object.fromEntries(Object.entries(x.mapValue.fields || {}).map(([k, v]) => [k, js(v)]));
};
const dados = d => js({ mapValue: { fields: d.fields || {} } });

// ---- mesma lógica de vila-exemplo.js ----
const MAX_MEMBERS = 60;
const CLAN_HALL = "casa-cha";
const HOUSES = ["casa-1", "casa-2", "casa-3"];
const hash = text => [...String(text)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);

function loadLegacy(fichas, players) {
  const byKey = new Map();
  for (const [name, docs] of [["fichas", fichas], ["players", players]]) {
    for (const item of docs) {
      const data = dados(item);
      if (data.progressionStatus !== "legacy_frozen") continue;
      const nick = String(data.nick || "").trim();
      if (!nick) continue;
      const key = nick.toLowerCase();
      const old = byKey.get(key);
      if (!old) byKey.set(key, { id: idDe(item), nick, cla: String(data.cla || "").trim() || "Sem Clã", fromFichas: name === "fichas" });
      else if (name === "fichas" && !old.fromFichas) Object.assign(old, { id: idDe(item), fromFichas: true, cla: String(data.cla || "").trim() || old.cla });
    }
  }
  return [...byKey.values()].sort((a, b) => a.cla.localeCompare(b.cla) || a.nick.localeCompare(b.nick));
}

function assignHouses(lots, people) {
  const clans = new Map();
  people.forEach(person => { if (!clans.has(person.cla)) clans.set(person.cla, []); clans.get(person.cla).push(person); });
  const clanOrder = [...clans.keys()].sort((a, b) => clans.get(b).length - clans.get(a).length || a.localeCompare(b));
  const prefer = ["-2,-5", "-2,-4", "-1,-5", "1,-5", "-2,-3", "0,-3", "1,-3", "-1,-2", "1,-2"]; // igual a vila-exemplo.js
  const rank = lot => { const i = prefer.indexOf(`${lot.dx},${lot.dy}`); return i < 0 ? 9 : i; };
  const all = lots.flatMap(lot => (lot.slots || []).map(slot => ({ lot, slot })))
    .sort((a, b) => rank(a.lot) - rank(b.lot) || a.slot.y - b.slot.y || a.slot.x - b.slot.x);
  const hallSlots = all.filter(item => item.slot.kind === "cla");
  const houseSlots = all.filter(item => item.slot.kind === "casa");
  const out = new Map(lots.map(lot => [lot, { pieces: [], labels: [] }]));
  const build = ({ lot, slot }, tile, name) => {
    const target = out.get(lot);
    const info = { "casa-cha": [4, 3], "casa-1": [3, 3], "casa-2": [3, 3], "casa-3": [3, 3] }[tile];
    for (let r = 0; r < info[1]; r++) for (let c = 0; c < info[0]; c++) target.pieces.push({ x: slot.x + c, y: slot.y + r, type: `t:${tile}-${r}-${c}` });
    if (name) target.labels.push({ x: slot.x, y: slot.y, w: slot.w, h: slot.h, name });
  };
  const halls = clanOrder.filter(cla => cla !== "Sem Clã");
  hallSlots.forEach((item, index) => build(item, CLAN_HALL, halls[index] ? `${/^cl[ãa]\s/i.test(halls[index]) ? "Casa do" : "Casa do clã"} ${halls[index]} (${clans.get(halls[index]).length} morador${clans.get(halls[index]).length > 1 ? "es" : ""})` : "Casa de clã livre"));
  const queue = clanOrder.flatMap(cla => clans.get(cla));
  houseSlots.forEach((item, index) => {
    const person = queue[index];
    build(item, HOUSES[hash(person?.nick || index) % 3], person ? `Casa de ${person.nick} · ${person.cla}` : "Casa livre (novo morador)");
  });
  return { out, homeless: queue.slice(houseSlots.length), hallsUsed: Math.min(halls.length, hallSlots.length), clansWithoutHall: halls.slice(hallSlots.length), houseCount: houseSlots.length };
}

(async () => {
  TOKEN = await token();
  const { location, lots, origin } = JSON.parse(fs.readFileSync("assets/vila-exemplo/pais-exemplo.json", "utf8"));

  let existente = null;
  try { existente = await api(`${BASE}/map_locations/${location.id}`); }
  catch (e) { if (e.status !== 404) throw e; }
  if (existente && !RECRIAR) { console.log(`PARADO: map_locations/${location.id} já existe. Nada foi gravado. Para sobrescrever, rode com --recriar.`); return; }
  const criadoEm = existente?.fields?.createdAt?.timestampValue;
  let lotesAntigos = [];
  if (existente) {
    const q = await api(`${BASE}:runQuery`, { method: "POST", body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: "map_village_lots" }],
      where: { fieldFilter: { field: { fieldPath: "locationId" }, op: "EQUAL", value: { stringValue: location.id } } } } }) });
    lotesAntigos = q.filter(r => r.document).map(r => idDe(r.document));
    console.log(`RECRIANDO: o país já existe (${lotesAntigos.length} lotes no banco).`);
  }
  const semPrecondicao = existente ? {} : { currentDocument: { exists: false } };

  const [fichas, players, locais] = await Promise.all([listar("fichas"), listar("players"), listar("map_locations")]);
  const admins = fichas.filter(d => dados(d).admin === true);
  if (!admins.length) throw new Error("Nenhuma ficha com admin == true.");
  const criados = id => locais.filter(l => dados(l).creatorId === id).length;
  admins.sort((a, b) => criados(idDe(b)) - criados(idDe(a)));
  const adminId = idDe(admins[0]), adminNick = dados(admins[0]).nick || "Administração";
  console.log(`ADM: ${adminNick} (${adminId}) — ${admins.length} ficha(s) admin; criou ${criados(adminId)} locais.`);

  const people = loadLegacy(fichas, players);
  const houses = assignHouses(lots, people);
  const members = people.filter(p => p.fromFichas && p.id !== adminId).slice(0, MAX_MEMBERS);
  const agora = new Date();

  const writes = [{
    update: { name: nomeDoc("map_locations", location.id), fields: campos({
      name: location.name, type: location.type, scale: location.scale, color: location.color, x: location.x, y: location.y,
      description: location.description, occupants: location.occupants, centerLot: location.centerLot, scaleLocked: true,
      creatorId: adminId, creatorNick: adminNick, publishedBy: adminId, members: members.map(p => p.id), memberNicks: members.map(p => p.nick), createdAt: criadoEm ? new Date(criadoEm) : agora }) },
    ...semPrecondicao
  }, {
    update: { name: nomeDoc("map_region_designs", location.id), fields: campos({
      locationId: location.id, ownerId: adminId, pieces: origin.pieces, updatedBy: adminId, updatedAt: agora }) },
    ...semPrecondicao
  }, ...lots.map(lot => ({
    update: { name: nomeDoc("map_village_lots", `${location.id}_${lot.dx}_${lot.dy}`), fields: campos({
      locationId: location.id, ownerId: adminId, dx: lot.dx, dy: lot.dy, zone: lot.zone, pathRow: lot.pathRow,
      terrain: lot.terrain, objects: lot.objects, spawns: lot.spawns, mine: lot.mine || null,
      pieces: [...lot.pieces, ...houses.out.get(lot).pieces].slice(0, 500), labels: houses.out.get(lot).labels,
      createdBy: adminId, createdAt: agora }) },
    ...semPrecondicao
  }))];
  const idsDoJson = new Set(lots.map(lot => `${location.id}_${lot.dx}_${lot.dy}`));
  const sobrando = lotesAntigos.filter(id => !idsDoJson.has(id));
  writes.push(...sobrando.map(id => ({ delete: nomeDoc("map_village_lots", id) })));
  if (sobrando.length) console.log(`Apagando ${sobrando.length} lote(s) que não estão no JSON: ${sobrando.join(", ")}`);
  await api(`${BASE}:commit`, { method: "POST", body: JSON.stringify({ writes }) });

  // ---- conferir lendo de volta ----
  const loc = dados(await api(`${BASE}/map_locations/${location.id}`));
  await api(`${BASE}/map_region_designs/${location.id}`);
  let lidos = 0, exemplo = null, cortados = 0;
  for (const lot of lots) {
    const d = dados(await api(`${BASE}/map_village_lots/${location.id}_${lot.dx}_${lot.dy}`));
    lidos++;
    if (lot.pieces.length + houses.out.get(lot).pieces.length > 500) cortados++;
    if (!exemplo && d.labels?.length) exemplo = `lote ${d.dx},${d.dy}: "${d.labels[0].name}"`;
  }
  const comDono = Math.min(people.length, houses.houseCount);
  console.log(JSON.stringify({
    legados: people.length, legadosDeFichas: people.filter(p => p.fromFichas).length,
    clas: new Set(people.map(p => p.cla)).size,
    casasComDono: comDono, casasLivres: houses.houseCount - comDono,
    casasDeCla: houses.hallsUsed, clasSemCasaDeCla: houses.clansWithoutHall,
    semCasa: houses.homeless.map(p => p.nick),
    lotesLidos: lidos, lotesNoJson: lots.length, lotesApagados: sobrando.length, lotesComPecasCortadasEm500: cortados,
    members: loc.members.length, memberNicks: loc.memberNicks.length,
    scaleLocked: loc.scaleLocked, x: loc.x, y: loc.y, legendaExemplo: exemplo
  }, null, 1));
})().catch(e => { console.error("ERRO:", e.message); process.exit(1); });
