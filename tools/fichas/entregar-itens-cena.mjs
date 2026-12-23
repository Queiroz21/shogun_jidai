// Entrega itens que faltaram em uma cena já avaliada. Não muda XP, nível nem ryous.
// Uso: node tools/fichas/entregar-itens-cena.mjs --cena ID --ficha ID --itens "musgo-espesso-de-caverna:3" [--aplicar]
// Sem --aplicar: só mostra o que faria. O registro tem ID fixo por cena e ficha: a segunda entrega é recusada pelo banco.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const arg = key => { const i = args.indexOf(`--${key}`); return i < 0 ? "" : (args[i + 1] || "").trim(); };
const cena = arg("cena"), fichaId = arg("ficha"), aplicar = args.includes("--aplicar");
const pedidos = arg("itens").split(",").filter(Boolean).map(entry => { const [id, qtd] = entry.trim().split(":"); return { id, quantidade:Number(qtd) }; });
if (!/^[A-Za-z0-9]{20}$/.test(cena) || !/^[A-Za-z0-9]{20,40}$/.test(fichaId) || !pedidos.length
  || new Set(pedidos.map(item => item.id)).size !== pedidos.length
  || pedidos.some(item => !item.id || !Number.isInteger(item.quantidade) || item.quantidade < 1 || item.quantidade > 999)) {
  throw new Error('Informe --cena, --ficha e --itens "id:quantidade,id:quantidade" (sem repetir item, de 1 a 999).');
}

const raiz = path.resolve(import.meta.dirname, "../..");
const ler = arquivo => JSON.parse(fs.readFileSync(path.join(raiz, "data", `${arquivo}.json`), "utf8"));
const craft = ler("craft"), coleta = ler("coleta-mundo"), oficios = ler("oficios");
const catalogo = new Map([craft.itens, coleta.minerios, oficios.animais, oficios.peixes, oficios.materiais,
  oficios.materiais_oficio, oficios.barras, oficios.armas].flat().map(item => [item.id, item]));
const itens = pedidos.map(({ id, quantidade }) => {
  const item = catalogo.get(id);
  if (!item) throw new Error(`Item fora do catálogo de materiais: ${id}`);
  // Mesmos campos que o Admin grava (xpInventoryItem em admin.js).
  return { nome:item.nome, descricao:item.descricao || item.funcao || item.uso || "",
    icone:item.icone || item.loja?.icone || (item.sprite ? `assets/itens/${item.sprite}.png` : ""),
    preco:Number(item.preco ?? item.loja?.preco ?? 0) || 0, ranking:item.ranking || item.rank || "E",
    type:item.type || (item.atk != null ? "Armas" : item.tipo || "Material"),
    catalogId:id, ...(item.regiao ? { regiao:item.regiao } : {}), ...(item.atk != null ? { atk:item.atk } : {}),
    ...(item.propriedade ? { propriedade:item.propriedade } : {}), quantidade };
});

const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const refresh = cfg.tokens?.refresh_token;
if (!refresh) throw new Error("Faça firebase login antes de executar.");
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({
  grant_type:"refresh_token", refresh_token:refresh, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi"
}) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const resource = "projects/shogunjidai-11c32/databases/(default)/documents";
const base = `https://firestore.googleapis.com/v1/${resource}`;
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  if (response.status === 404 && !options.method) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(`Firestore ${response.status}: ${JSON.stringify(result).slice(0, 300)}`);
  return result;
}
const texto = (doc, key) => doc.fields?.[key]?.stringValue || "";
const valor = value => typeof value === "string" ? { stringValue:value } : typeof value === "boolean" ? { booleanValue:value }
  : typeof value === "number" ? { integerValue:String(value) } : value instanceof Date ? { timestampValue:value.toISOString() }
  : Array.isArray(value) ? { arrayValue:{ values:value.map(valor) } } : { mapValue:{ fields:campos(value) } };
const campos = object => Object.fromEntries(Object.entries(object).map(([key, value]) => [key, valor(value)]));

const evento = `entrega-itens-${cena}-${fichaId}`;
const inventario = async () => {
  const docs = [];
  let page = "";
  do {
    const result = await api(`${base}/player_inventory/${fichaId}/items?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
    docs.push(...(result?.documents || []));
    page = result?.nextPageToken || "";
  } while (page);
  return docs;
};
const [ficha, request, jaEntregue, bolsa] = await Promise.all([api(`${base}/fichas/${fichaId}`),
  api(`${base}/xp_requests/${cena}`), api(`${base}/xp_logs/${evento}`), inventario()]);
if (!ficha?.fields?.atributosBase || texto(ficha, "progressionStatus") === "legacy_frozen") throw new Error("Ficha inexistente, legada ou inativa.");
if (jaEntregue) throw new Error("Os itens desta cena já foram entregues a esta ficha por este script.");
const participante = (request?.fields?.participants?.arrayValue?.values || []).map(value => value.mapValue.fields).find(entry => entry.id?.stringValue === fichaId);
if (participante?.status?.stringValue !== "evaluated") throw new Error("A ficha não tem avaliação concluída nesta cena.");
const logs = (await api(`${base}:runQuery`, { method:"POST", body:JSON.stringify({ structuredQuery:{ from:[{ collectionId:"xp_logs" }],
  where:{ fieldFilter:{ field:{ fieldPath:"requestId" }, op:"EQUAL", value:{ stringValue:cena } } } } }) }))
  .map(row => row.document).filter(doc => doc && texto(doc, "playerId") === fichaId);
if (logs.some(doc => doc.fields.itemsAdded?.arrayValue?.values?.length)) throw new Error("O histórico desta cena já registra itens entregues a esta ficha.");

const nick = texto(ficha, "nick");
console.log(JSON.stringify({ jogador:nick, ficha:fichaId, cena, itens:itens.map(item => `${item.quantidade}x ${item.nome} [${item.ranking}]`),
  jaNaBolsa:bolsa.filter(doc => pedidos.some(item => item.id === texto(doc, "catalogId"))).length, aplicar }, null, 2));
if (!aplicar) { console.log("Simulação: nada foi gravado."); process.exit(0); }

const backupDir = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(backupDir, { recursive:true });
const backup = path.join(backupDir, `${evento}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(backup, JSON.stringify({ ficha, inventario:bolsa }, null, 2));
const agora = new Date();
const entregues = itens.map(item => ({ itemId:item.catalogId, name:item.nome, quantidade:item.quantidade }));
const criar = (caminho, dados) => ({ update:{ name:`${resource}/${caminho}`, fields:campos(dados) }, currentDocument:{ exists:false } });
await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes:[
  ...itens.map(item => criar(`player_inventory/${fichaId}/items/${evento}-${item.catalogId}`, { ...item, adquiridoEm:agora })),
  criar(`xp_logs/${evento}`, { playerId:fichaId, playerNick:nick, playerClan:texto(ficha, "cla") || "Nenhum", xpAmount:0, ryous:0,
    adminId:"staff-cli", adminNick:"Staff Shogun Jidai", xpComment:"Entrega dos itens que faltaram na avaliação desta cena.",
    itemsAdded:entregues, itemsRemoved:[], requestId:cena, source:"fichas", dateAdded:agora, date:agora }),
  criar(`notifications/${evento}`, { receiverId:fichaId, requestId:cena, type:"character_updated", title:"Itens entregues",
    message:"Os itens que faltaram na avaliação da sua cena já estão na sua bolsa.",
    details:{ xpAmount:0, ryous:0, itemsAdded:entregues, itemsRemoved:[] }, read:false, createdAt:agora })
] }) });
console.log(`Itens entregues. Backup: ${backup}`);
