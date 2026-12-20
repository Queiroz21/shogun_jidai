// Reset das vilas do mapa mundi pelo PC, com o login do Firebase CLI.
// Apaga TODAS as vilas (map_locations com type "vila"), menos o País de Hinode (pais-exemplo-hinode),
// junto com o que pertence a cada uma: lotes (map_village_lots), desenho (map_region_designs),
// legendas (map_place_labels) e estoque da vila (guild_stock/{id}/items e /history).
// Sempre grava um backup JSON completo em ~/shogun-backups/ ANTES de apagar.
// Uso (na raiz do repo):
//   node tools/reset-mapa/resetar-vilas-pc.mjs            só lista o que seria apagado (não grava nada)
//   node tools/reset-mapa/resetar-vilas-pc.mjs --apagar   faz o backup e apaga
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJETO = "shogunjidai-11c32";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const MANTER = new Set(["pais-exemplo-hinode"]);
const APAGAR = process.argv.includes("--apagar");
const idDe = d => d.name.split("/").pop();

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

async function main() {
  TOKEN = await token();
  const locais = await listar("map_locations");
  const vilas = locais.filter(d => dados(d).type === "vila" && !MANTER.has(idDe(d)));
  const outros = locais.filter(d => dados(d).type !== "vila");
  if (!locais.some(d => MANTER.has(idDe(d)))) console.log("⚠ O País de Hinode não está no banco (nada muda nele).");
  const ids = new Set(vilas.map(idDe));
  const lotes = (await listar("map_village_lots")).filter(d => ids.has(dados(d).locationId));
  const desenhos = (await listar("map_region_designs")).filter(d => ids.has(idDe(d)));
  const legendas = (await listar("map_place_labels")).filter(d => ids.has(idDe(d)));
  const estoque = [];
  for (const id of ids) for (const sub of ["items", "history"]) estoque.push(...await listar(`guild_stock/${encodeURIComponent(id)}/${sub}`).catch(() => []));

  console.log(`Vilas que serão apagadas (${vilas.length}):`);
  for (const d of vilas) { const v = dados(d); console.log(`  - ${idDe(d)} · ${v.name} · escala ${v.scale || "?"} · criador ${v.creatorNick || v.creatorId || "?"} · ${(v.members || []).length} membros`); }
  console.log(`Junto: ${lotes.length} lotes, ${desenhos.length} desenhos, ${legendas.length} legendas, ${estoque.length} registros de estoque.`);
  console.log(`Mantidos: ${[...MANTER].join(", ")} e ${outros.length} locais que não são vila (dojos, pontos, covis...).`);
  if (!APAGAR) { console.log("\nNada foi apagado. Para apagar de verdade: node tools/reset-mapa/resetar-vilas-pc.mjs --apagar"); return; }

  const pasta = path.join(os.homedir(), "shogun-backups"); fs.mkdirSync(pasta, { recursive: true });
  const arq = path.join(pasta, `reset-vilas-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  const bruto = list => list.map(d => ({ name: d.name, fields: d.fields }));
  fs.writeFileSync(arq, JSON.stringify({ quando: new Date().toISOString(), map_locations: bruto(locais), map_village_lots: bruto(lotes),
    map_region_designs: bruto(desenhos), map_place_labels: bruto(legendas), guild_stock: bruto(estoque) }, null, 1));
  console.log(`Backup gravado: ${arq}`);

  const nomes = [...estoque, ...legendas, ...desenhos, ...lotes, ...vilas].map(d => d.name);
  for (let i = 0; i < nomes.length; i += 400) {
    await api(`${BASE}:commit`, { method: "POST", body: JSON.stringify({ writes: nomes.slice(i, i + 400).map(n => ({ delete: n })) }) });
  }
  console.log(`Pronto: ${nomes.length} documentos apagados. Hinode ficou.`);
}
main().catch(e => { console.error(e.message || e); process.exit(1); });
