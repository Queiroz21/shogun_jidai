// Tira do banco as vilas dos 7 clãs errantes e guarda cada uma como ruína secreta (map_secret_locations), em ponto sorteado.
// Vila com doação de jogador no estoque, membro, convidado ou lote construído não é tocada: o script só avisa.
//   node tools/clas/errantes-em-ruinas.mjs             só confere e lista (não grava, não mostra as posições)
//   node tools/clas/errantes-em-ruinas.mjs --aplicar   backup em ~/shogun-backups/, grava e confere
// O ponto sorteado fica só no banco e no backup: o repositório é público.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RAIZ = path.resolve(import.meta.dirname, "../..");
const ler = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const json = f => JSON.parse(ler(f));
const teste = process.env.FIRESTORE_EMULATOR_HOST;
const DOCS = `projects/${teste ? "demo-shogun" : "shogunjidai-11c32"}/databases/(default)/documents`;
const BASE = `${teste ? `http://${teste}` : "https://firestore.googleapis.com"}/v1/${DOCS}`;
async function entrar() {
  if (teste) return "owner";
  const reset = ler("tools/reset-mapa/resetar-vilas-pc.mjs");
  const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  const login = await (await fetch("https://oauth2.googleapis.com/token", { method:"POST", body:new URLSearchParams({
    grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token,
    client_id:reset.match(/client_id: "([^"]+)"/)[1], client_secret:reset.match(/client_secret: "([^"]+)"/)[1] }) })).json();
  if (!login.access_token) throw new Error("Sem token: rode firebase login");
  return login.access_token;
}
const token = await entrar();
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  if (r.status === 404 && !opts.method) return null;
  const j = await r.json();
  if (!r.ok) throw new Error(`${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}
async function listar(colecao) {
  const docs = [];
  for (let page = "", mais = true; mais;) {
    const j = await api(`${BASE}/${colecao}?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
    docs.push(...(j?.documents ?? [])); page = j?.nextPageToken ?? ""; mais = Boolean(page);
  }
  return docs;
}
const id = doc => doc.name.split("/").pop();
const numero = v => Number(v?.doubleValue ?? v?.integerValue);
const slug = s => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const zonas = json("data/zonas-mundo.json");
const nomes = new Map([...json("data/craft.json").itens, ...json("data/coleta-mundo.json").minerios].map(item => [item.id, item.nome]));
const vilas = await listar("map_locations");
const ocupados = [...json("data/assentamentos-errantes.json"), ...json("data/paradas.json"), ...json("data/territorios.json"), ...vilas.map(v => ({ x:numero(v.fields.x), y:numero(v.fields.y) }))]
  .filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
const noAnel = (x, y, anel) => { let dentro = false; for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
  const [xi, yi] = anel[i], [xj, yj] = anel[j];
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro; } return dentro; };
const naArea = (x, y, area) => area.poligonos.filter(anel => noAnel(x, y, anel)).length % 2 === 1;
// Ponto dentro da região, com folga da borda e longe de tudo que já aparece no mapa.
function sortearPonto(area) {
  const pontos = area.poligonos.flat(), [x0, x1, y0, y1] = [0, 1].flatMap(n => [Math.min(...pontos.map(p => p[n])), Math.max(...pontos.map(p => p[n]))]);
  for (let folga = 2.5; folga >= 1; folga -= .5) for (let n = 0; n < 5000; n++) {
    const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0);
    if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => naArea(x + i, y + j, area)) && ocupados.every(p => Math.hypot(p.x - x, p.y - y) >= folga)) {
      const ponto = { x:Math.round(x * 100) / 100, y:Math.round(y * 100) / 100 };
      ocupados.push(ponto); return ponto;
    }
  }
  throw new Error(`Sem espaço em ${area.nome}`);
}

const writes = [], backup = [], trocadas = [];
for (const clan of zonas.clas_errantes.filter(item => !item.bloqueado)) {
  const vilaId = `cla-${slug(clan.cla)}`, vila = vilas.find(v => id(v) === vilaId), ruinaId = `ruina-${slug(clan.cla)}`;
  if (!vila) { console.log(`= ${clan.lugar}: já não está no mapa`); continue; }
  const [itens, historico, lista, desenho, ...outros] = await Promise.all([
    listar(`guild_stock/${vilaId}/items`), listar(`guild_stock/${vilaId}/history`), api(`${BASE}/vila_listas/${vilaId}`), api(`${BASE}/map_region_designs/${vilaId}`),
    api(`${BASE}/vila_indice/${vilaId}`), api(`${BASE}/vila_defesas/${vilaId}`)]);
  const lotes = await api(`${BASE}:runQuery`, { method:"POST", body:JSON.stringify({ structuredQuery:{ from:[{ collectionId:"map_village_lots" }],
    where:{ fieldFilter:{ field:{ fieldPath:"locationId" }, op:"EQUAL", value:{ stringValue:vilaId } } } } }) });
  const gente = ["members", "convidados"].reduce((n, campo) => n + (lista?.fields?.[campo]?.arrayValue?.values?.length ?? 0), 0);
  const deJogador = historico.filter(mov => !id(mov).startsWith("moradores"));
  const comLote = lotes.filter(linha => linha.document);
  const motivos = [deJogador.length && `${deJogador.length} movimento(s) de jogador no estoque`, gente && `${gente} pessoa(s) na lista`, comLote.length && `${comLote.length} lote(s)`].filter(Boolean);
  if (motivos.length) { console.log(`! ${clan.lugar}: ${motivos.join(", ")}. Não mexo, resolver antes.`); continue; }
  const restos = itens.map(item => [nomes.get(id(item)) ?? id(item), numero(item.fields.quantity)]).filter(([, n]) => n > 0).map(([nome, n]) => `${n} ${nome}`).join(", ");
  const ponto = sortearPonto(zonas.areas.find(area => area.id === clan.area));
  const apagar = [vila, desenho, lista, ...outros, ...itens, ...historico].filter(Boolean);
  backup.push(...apagar);
  apagar.forEach(doc => writes.push({ delete:doc.name, currentDocument:{ updateTime:doc.updateTime } }));
  const str = stringValue => ({ stringValue });
  writes.push({ update:{ name:`${DOCS}/map_secret_locations/${ruinaId}`, fields:{
    name:str(`Ruínas: ${clan.lugar}`), description:str(clan.ruina + (restos ? ` Entre os destroços dá para aproveitar: ${restos}.` : "")),
    type:str("adm"), placeType:str("vila"), ruinaDoCla:str(clan.cla), area:str(clan.area), x:{ doubleValue:ponto.x }, y:{ doubleValue:ponto.y },
    visible:{ booleanValue:false }, createdBy:vila.fields.creatorId, creatorNick:str("Administração") } },
    currentDocument:{ exists:false }, updateTransforms:[{ fieldPath:"createdAt", setToServerValue:"REQUEST_TIME" }] });
  trocadas.push([vilaId, ruinaId]);
  console.log(`+ ${clan.lugar} (${clan.cla}): ${apagar.length} documentos saem, ruína secreta entra${restos ? `, restos: ${restos}` : ""}`);
}
console.log(`${trocadas.length} de 7 vilas prontas para virar ruína, ${writes.length} gravações.`);
if (!process.argv.includes("--aplicar") || !writes.length) process.exit(0);

const pasta = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(pasta, { recursive:true });
const arquivo = path.join(pasta, `errantes-em-ruinas-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(arquivo, JSON.stringify({ apagados:backup, trocadas, writes }, null, 1));
console.log(`Backup gravado: ${arquivo}`);
await api(`${BASE}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
let certas = 0;
for (const [vilaId, ruinaId] of trocadas)
  if (!await api(`${BASE}/map_locations/${vilaId}`) && await api(`${BASE}/map_secret_locations/${ruinaId}`)) certas++;
console.log(`Conferido no banco: ${certas} de ${trocadas.length} trocas certas.`);
if (certas !== trocadas.length) process.exitCode = 1;
