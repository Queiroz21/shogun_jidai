// Cria os povoados fortificados dos clãs no Firestore pelo PC, com o login do Firebase CLI.
// Cada clã de mapa-clas.js vira map_locations/cla-<clã> (Povoado, dono = mesma conta ADM do País de Hinode)
// e map_region_designs/cla-<clã> (Residência do Líder + 3 prédios). O chão, as casas e a muralha vêm de mapa-clas.js.
// Não toca em clã que já tem povoado. Backup de map_locations, map_region_designs e map_village_lots em ~/shogun-backups/ antes de gravar.
//   node tools/clas/criar-povoados-clas.mjs            só confere e lista (não grava)
//   node tools/clas/criar-povoados-clas.mjs --aplicar  backup, grava e confere
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CLAS, clanVillage } from "../../mapa-clas.js";

const RAIZ = path.resolve(import.meta.dirname, "../..");
const DOCS = "projects/shogunjidai-11c32/databases/(default)/documents";
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;
const APLICAR = process.argv.includes("--aplicar");
const slug = t => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const ler = f => fs.readFileSync(path.join(RAIZ, f), "utf8");

// O token sai do login do Firebase CLI; o par público client_id/secret do CLI é lido do script de reset.
const reset = ler("tools/reset-mapa/resetar-vilas-pc.mjs");
async function token() {
  const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  const r = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" },
    body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token,
      client_id:reset.match(/client_id: "([^"]+)"/)[1], client_secret:reset.match(/client_secret: "([^"]+)"/)[1] }) });
  const j = await r.json(); if (!j.access_token) throw new Error("Sem token: rode firebase login"); return j.access_token;
}
let TOKEN;
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers:{ authorization:`Bearer ${TOKEN}`, "content-type":"application/json" } });
  const j = await r.json(); if (!r.ok) throw new Error(`${r.status}: ${JSON.stringify(j).slice(0, 400)}`); return j;
}
async function listar(col) {
  const out = []; let page = "";
  do { const j = await api(`${BASE}/${col}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`); out.push(...(j.documents || [])); page = j.nextPageToken || ""; } while (page);
  return out;
}
const val = v => Array.isArray(v) ? { arrayValue:{ values:v.map(val) } } : typeof v === "string" ? { stringValue:v } : typeof v === "boolean" ? { booleanValue:v }
  : Number.isInteger(v) ? { integerValue:String(v) } : typeof v === "number" ? { doubleValue:v } : { mapValue:{ fields:campos(v) } };
const campos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)]));

const sizes = { t:JSON.parse(ler("assets/map-tiles/manifest.json")).buildings };
for (const m of ler("mapa.js").matchAll(/\{ id:"([a-z0-9-]+)", nome:"[^"]+", fase:\d, w:(\d+), h:(\d+)/g)) sizes[m[1]] = { cols:Math.ceil(m[2] / 34), rows:Math.ceil(m[3] / 34) };
const pontos = JSON.parse(ler("data/zonas-mundo.json")).clas_pontos.filter(c => CLAS[c.cla] && !c.bloqueado);

TOKEN = await token();
const locais = await listar("map_locations"), desenhos = await listar("map_region_designs"), lotes = await listar("map_village_lots");
const existentes = new Set([...locais, ...desenhos].map(d => d.name.split("/").pop()));
const hinode = locais.find(d => d.name.endsWith("/pais-exemplo-hinode"));
if (!hinode) throw new Error("País de Hinode não encontrado: não sei qual conta ADM usar como dona.");
const dono = hinode.fields.creatorId.stringValue, nick = hinode.fields.creatorNick.stringValue;
const ficha = await api(`${BASE}/fichas/${dono}`);
if (ficha.fields.admin?.booleanValue !== true) throw new Error("O dono do Hinode não é ADM.");
const writes = [];
for (const c of pontos) {
  const id = `cla-${slug(c.cla)}`, m = clanVillage(c, sizes);
  if (m.presos || m.faltou.length || m.pieces.length !== 4) throw new Error(`${c.cla}: planta com problema`);
  if (existentes.has(id)) { console.log(`= ${id} já existe, não mexo`); continue; }
  const criar = (col, dados, tempo) => ({ update:{ name:`${DOCS}/${col}/${id}`, fields:campos(dados) }, currentDocument:{ exists:false }, updateTransforms:[{ fieldPath:tempo, setToServerValue:"REQUEST_TIME" }] });
  writes.push(criar("map_locations", { name:c.nome_local, type:"vila", scale:"povoado", scaleLocked:true, color:m.cor, x:c.x, y:c.y, cla:c.cla, area:c.area, categoria:c.categoria,
    description:c.descricao, occupants:["pessoas"], creatorId:dono, creatorNick:nick, publishedBy:dono, members:[], memberNicks:[] }, "createdAt"));
  writes.push(criar("map_region_designs", { locationId:id, ownerId:dono, pieces:m.pieces, updatedBy:dono }, "updatedAt"));
  console.log(`+ ${id} · ${c.nome_local} · ${m.forma} · ${m.cor} · ${m.pieces.map(p => p.type).join(", ")}`);
}
console.log(`${writes.length / 2} povoados a criar. Dona: ${nick}. No banco hoje: ${locais.length} locais, ${desenhos.length} desenhos, ${lotes.length} lotes.`);
if (!APLICAR || !writes.length) process.exit(0);
const pasta = path.join(os.homedir(), "shogun-backups"); fs.mkdirSync(pasta, { recursive:true });
const arq = path.join(pasta, `povoados-clas-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(arq, JSON.stringify({ map_locations:locais, map_region_designs:desenhos, map_village_lots:lotes }, null, 1));
console.log(`Backup gravado: ${arq}`);
await api(`${BASE}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
const depois = (await listar("map_locations")).filter(d => d.fields.cla).length, pecas = (await listar("map_region_designs")).filter(d => d.name.includes("/cla-")).length;
console.log(`Conferido no banco: ${depois} povoados e ${pecas} desenhos.`);
